// Comparador A/B por lesión: el mismo ejercicio en su forma estándar (A) y adaptado a una
// patología (B), cuantificado con el modelo biomecánico y validado por el motor de reglas.
// B se construye solo con datos de la app, en este orden:
//   1. la variante que el motor propone para esa patología;
//   2. si no hay, la variante del propio ejercicio que elimina un tag de riesgo;
//   3. los límites de la patología y ajustes de parámetros y muelles del simulador.
import { COLORES, TAGS } from '../data';
import { Counts, G, Resultado, Seg, fuerzaMuelles, muellesCuentan, paramsDe, paramsIniciales, segmentos, simular } from './biomech';
import { Ctx, Precaucion, efectivo, infracciones, precauciones, resolver } from './rules';

export interface ConfigAB { params: Record<string, any>; muelles: Counts; tags: string[] }
export interface Cambio { variable: string; de: string; a: string; k?: string }
export interface Veredicto { excl: string[]; prec: Precaucion[] }
export interface Adaptacion {
  a: ConfigAB; b: ConfigAB;
  razones: string[];        // por qué cambia cada cosa
  variante?: string;        // descripción de la variante usada
  varId?: string;
  vA: Veredicto; vB: Veredicto;
  sustituto?: string;       // lo que propone el motor si B sigue excluido
}

/** Parámetros del simulador equivalentes a cada variante del catálogo */
export const SIM_VARIANTE: Record<string, Record<string, any>> = {
  hundred_mesa_cabeza_apoyada: { cad: 90, rod: 90 },
  roll_down_asistido: { tronco: 45 },
  half_roll_back: { tronco: 30 },
  footwork_rango_corto: { flex: 60 },
  side_footwork_rango_corto: { flex: 60 },
  bridging_rango_corto: { flex: 60 },
  long_stretch_rodillas: { apoyo: 'rodillas' },
  going_up_asiento_bajo: { flex: 60 },
  dls_vertical: { cad: 90 },
  corkscrew_pendulo: {},            // el beneficio es el rango: las piernas no bajan (no cambia la posición de partida)
  sc_leg_rodillas: { cad: 90, rod: 90 },
  ssl_cabeza_apoyada: { n: 1 },
  dsl_rango_corto: { cad: 60, rod: 20 },
  teaser_rodillas: { rod: 90, n: 0 },
  hip_twist_rodillas: { cad: 90, rod: 90 },
  dead_bug_talon: { n: 1, cad: 90, rod: 90 },
  circle_rodilla_flex: { cad: 90, rod: 90 },
  push_up_rodillas: { apoyo: 'rodillas' },
  leg_pull_rodillas: { apoyo: 'rodillas' },
  stomach_flat: {},                 // misma posición de piernas: cambia la espalda (plana)
};

const REF = segmentos(165, 62);
/** Momento de las piernas por gravedad (sin muelles) para elegir la regresión de menos palanca */
const palanca = (ex: any, q: Record<string, any>) => simular(ex, REF, 0, q)?.principal.valor ?? 0;

const FUERZA = ['verde', 'rojo', 'azul', 'amarillo']; // de más fuerte a más suave
export const muellesDe = (ex: any): Counts => {
  const c: Counts = {};
  for (const m of ex.muelles || []) c[m.color] = (c[m.color] || 0) + m.n;
  return c;
};
export const txtMuelles = (c: Counts) => FUERZA.filter((k) => c[k]).map((k) => `${c[k]} ${COLORES.find((x) => x.id === k)!.nombre.toLowerCase()}`).join(' + ') || 'sin muelles';

/** Parámetros del motor (biomecánica) que se derivan de la configuración del simulador */
export function bioDe(ex: any, cfg: ConfigAB, varId?: string) {
  const b = { ...(ex.biomecanica || {}), ...(varId ? (ex.variantes || []).find((v: any) => v.id === varId)?.parametros : {}) };
  if (b.simulador === 'rodilla_reformer') b.flexion_rodilla_inicial_deg = cfg.params.flex;
  if (b.simulador === 'rodilla_sentadilla') b.flexion_rodilla_deg = cfg.params.flex;
  return b;
}

function riesgo(pat: any, ctx: Ctx) {
  const r = new Set<string>(pat.excluir.tags);
  for (const c of pat.precaucion) if (!(c.condicion === 'trimestre >= 2' && ctx.trimestre < 2)) c.tags.forEach((t: string) => r.add(t));
  return r;
}

/** Configuración estándar: la del catálogo, en el punto más exigente cuando el modelo lo permite */
export function configA(ex: any, pat: any, ctx: Ctx): ConfigAB {
  const params = { ...paramsIniciales(ex) };
  const sim = ex.biomecanica?.simulador;
  if (sim === 'flexion_tronco') params.tronco = ['ref_short_box_round', 'bar_short_box'].includes(ex.id) ? 45 : 0;
  if (sim === 'rodilla_reformer' && ex.tags.includes('carga_tobillo') && riesgo(pat, ctx).has('carga_tobillo')) params.pie = 'dedos';
  return { params, muelles: muellesDe(ex), tags: [...ex.tags] };
}

function menosMuelle(c: Counts): Counts {
  const r = { ...c };
  if ((r.rojo || 0) >= 2) { r.rojo--; return r; }
  for (let i = 0; i < FUERZA.length - 1; i++) {
    const k = FUERZA[i];
    if (r[k]) { r[k]--; r[FUERZA[i + 1]] = (r[FUERZA[i + 1]] || 0) + 1; return r; }
  }
  return r;
}
const masMuelle = (c: Counts, color = 'azul'): Counts => ({ ...c, [color]: (c[color] || 0) + 1 });

export function adaptar(ex: any, pat: any, ctx: Ctx): Adaptacion {
  const a = configA(ex, pat, ctx);
  const b: ConfigAB = { params: { ...a.params }, muelles: { ...a.muelles }, tags: [...a.tags] };
  const razones: string[] = [];
  const r = riesgo(pat, ctx);
  const hit = (t: string) => b.tags.includes(t) && r.has(t);
  const quitar = (...ts: string[]) => { b.tags = b.tags.filter((t) => !ts.includes(t)); };
  const p = b.params, sim = ex.biomecanica?.simulador;
  const muelle = (nuevo: Counts, porque: string) => { if (txtMuelles(nuevo) !== txtMuelles(b.muelles)) { b.muelles = nuevo; razones.push(porque); } };
  let varId: string | undefined, variante: string | undefined;

  // 1 y 2. Variantes del catálogo
  const res = resolver(ex, [pat], ctx);
  if (res.ok?.variante && res.ok.base.id === ex.id) varId = res.ok.variante;
  else {
    const cand = (ex.variantes || []).map((v: any) => ({ v, n: (v.elimina_tags || []).filter((t: string) => hit(t)).length }))
      .filter((x: any) => x.n > 0 && SIM_VARIANTE[x.v.id]).sort((x: any, y: any) => y.n - x.n);
    if (cand.length) varId = cand[0].v.id;
  }
  if (varId) {
    const v = ex.variantes.find((x: any) => x.id === varId);
    b.tags = efectivo(ex, varId).tags;
    Object.assign(p, SIM_VARIANTE[varId] || {});
    variante = v.descripcion;
    if (varId === 'corkscrew_pendulo') razones.push('El beneficio está en el rango: con el péndulo pequeño las piernas no bajan, que es donde crece la palanca.');
    razones.push(res.ok?.variante === varId ? `Es la variante que el motor propone para ${pat.nombre}: ${v.descripcion.toLowerCase()}.` : `Variante del catálogo que quita lo que ${pat.nombre} pide evitar: ${v.descripcion.toLowerCase()}.`);
  }

  // 3. Parámetros, límites y muelles
  if (sim === 'palanca_piernas') {
    if (hit('palanca_larga_piernas') && p.n !== 0) {
      const correas = ['correas', 'muelles_colgados'].includes(ex.fisica) && muellesCuentan(ex);
      const mesa = { ...p, cad: 90, rod: 90 }, alto = { ...p, cad: Math.min(90, p.cad + 30) };
      const m0 = palanca(ex, p), mMesa = palanca(ex, mesa), mAlto = palanca(ex, alto);
      if (Math.min(mMesa, mAlto) < m0 * 0.95) {
        if (mMesa <= mAlto) { Object.assign(p, mesa); razones.push(correas ? 'Rodillas flexionadas (rana): el peso de las piernas queda junto a la cadera y el psoas apenas tira de la lumbar.' : 'Piernas en mesa (90°/90°): el peso de las piernas queda junto a la cadera y el abdomen ya no tiene que frenar la anteversión de la pelvis.'); }
        else { Object.assign(p, alto); razones.push(`Piernas más altas (${alto.cad}°): cuanto más cerca de la vertical, menos palanca y menos tirón del psoas sobre la lumbar.`); }
        if (correas) razones.push('En correas, al acercar las piernas el muelle gana: el trabajo pasa del psoas (que tira de la lumbar) a glúteo e isquios (que la protegen). Por eso puede subir el momento neto.');
      } else razones.push('Mantener las piernas cerca de la vertical durante todo el movimiento: la palanca crece al bajarlas.');
      quitar('palanca_larga_piernas'); if (b.tags.includes('supino')) quitar('flexion_cadera_profunda');
    }
    if (hit('flexion_cadera_profunda') && b.tags.includes('supino')) { quitar('flexion_cadera_profunda'); razones.push('Sin llevar la rodilla al pecho: la cadera no pasa de 90° de flexión.'); }
  }
  if (sim === 'flexion_tronco') {
    if (hit('flexion_espinal_cargada')) {
      const de = p.tronco; p.tronco = Math.min(75, de + 30);
      razones.push(`Empezar con el tronco ya elevado (cuña, Spine Corrector o pelota) a ${p.tronco}°: desaparece el tramo de despegue, que es el de más carga sobre L5-S1. Sigue siendo flexión con carga.`);
    }
    if (hit('palanca_larga_piernas')) { quitar('palanca_larga_piernas'); razones.push('Rodillas flexionadas y pies apoyados: las piernas dejan de ser una palanca que el abdomen tiene que sostener.'); }
  }
  if (sim === 'rodilla_reformer') {
    const L = pat.limites?.flexion_rodilla_max_cadena_cerrada_deg;
    if (L && p.flex > L) { p.flex = L; razones.push(`Tope del carro más alto: ${pat.nombre} limita la flexión de rodilla en carga a ${L}°. Con menos flexión la línea de fuerza pasa más cerca de la rodilla.`); }
    if (hit('cadena_cerrada_mmii') || hit('flexion_rodilla_profunda_carga')) muelle(menosMuelle(b.muelles), 'Un muelle menos: el carro empuja con menos fuerza y baja la compresión en la rodilla.');
    if (hit('carga_tobillo') && p.pie === 'dedos') { p.pie = 'talones'; razones.push('Apoyo en talones: el tríceps sural y el tendón de Aquiles dejan de sostener la fuerza del muelle.'); }
  }
  if (sim === 'rodilla_sentadilla') {
    const L = pat.limites?.flexion_rodilla_max_cadena_cerrada_deg;
    if (L && p.flex > L) { p.flex = L; razones.push(`Escalón o pedal más alto: ${pat.nombre} limita la flexión de rodilla en carga a ${L}°.`); }
    if (hit('flexion_rodilla_profunda_carga')) { p.flex = Math.min(p.flex, 60); razones.push('Flexión de rodilla limitada a 60°: fuera del rango de más compresión.'); }
    if (p.flex <= 60) quitar('flexion_rodilla_profunda_carga');
    if (ex.fisica === 'pedal_asiste' && (hit('cadena_cerrada_mmii') || hit('monopodal_carga') || p.flex < a.params.flex)) muelle(masMuelle(b.muelles), 'Un muelle más: el pedal empuja el pie de atrás y descarga la pierna de apoyo.');
  }
  if (sim === 'pedal_silla') {
    if (ex.id === 'chair_swan_front' && (hit('extension_espinal') || hit('prono') || hit('apoyo_manos_carga_parcial'))) {
      muelle(masMuelle(b.muelles), 'Un muelle más: el pedal ayuda a subir el tronco, baja el trabajo extensor y la carga en las manos. Reduce el rango: solo hasta el esternón.');
    } else if (ex.biomecanica?.pedal_con === 'manos') {
      if ((hit('apoyo_manos_carga_parcial') || pat.region === 'Hombro') && p.anc > 0.12) { p.anc = 0.12; razones.push('Muelle en el anclaje bajo: menos resistencia para el tríceps y menos carga en el hombro.'); }
    } else if (ex.id !== 'chair_swan_front' && (hit('cadena_cerrada_mmii') || hit('carga_tobillo') || hit('monopodal_carga')) && p.anc > 0.12) {
      p.anc = 0.12; razones.push('Muelle en el anclaje bajo: menos resistencia en el pie con el mismo muelle.');
    }
  }
  if (sim === 'hombro_straps') {
    const L = pat.limites?.elevacion_hombro_max_deg;
    if (L && p.hom > L) { p.hom = L; razones.push(`Elevación del hombro hasta ${L}°: por encima se estrecha el espacio subacromial.`); }
    if (hit('overhead')) { p.hom = Math.min(p.hom, 90); quitar('overhead'); razones.push('Brazos sin pasar por encima de la cabeza (máximo 90°).'); }
    if (pat.region === 'Hombro') muelle(menosMuelle(b.muelles), 'Muelle más suave: menos carga para el manguito y más control escapular.');
  }
  if (sim === 'hombro_cadena_cerrada' && !ex.muelles?.length && hit('apoyo_manos_carga_alta') && p.apoyo !== 'rodillas') {
    p.apoyo = 'rodillas'; quitar('apoyo_manos_carga_alta'); for (const t of ['apoyo_manos_carga_parcial', 'rodillas_apoyo']) if (!b.tags.includes(t)) b.tags.push(t);
    razones.push('Rodillas apoyadas: las manos pasan de soportar el 64 % al 49 % del peso corporal (Suprak 2011).');
  }
  if (sim === 'hombro_cadena_cerrada' && ex.muelles?.length && (hit('apoyo_manos_carga_alta') || hit('apoyo_manos_carga_parcial'))) {
    p.desp = Math.min(p.desp, 10);
    muelle(masMuelle(b.muelles), 'Un muelle más y recorrido corto: el carro se escapa menos y el hombro estabiliza menos.');
  }
  // Comunes (sin traducción numérica en el modelo)
  if (hit('overhead')) { quitar('overhead'); razones.push('Brazos abajo, sin pasar por encima de la cabeza.'); }
  if ((hit('cabeza_elevada') || hit('flexion_espinal_cargada')) && b.tags.includes('supino') && sim !== 'flexion_tronco') {
    quitar('cabeza_elevada', 'flexion_espinal_cargada'); razones.push('Cabeza y escápulas apoyadas: sin flexión cargada del tronco ni esfuerzo del cuello.');
  }
  if (hit('presion_intraabdominal_alta')) razones.push('Exhalar en el esfuerzo, sin apnea ni empujar el abdomen hacia fuera.');
  if (hit('monopodal_carga')) razones.push('Una mano en la barra o en la pared para el equilibrio.');
  if (hit('supino') && pat.id === 'embarazo') razones.push('Desde el 2.º trimestre, poco tiempo boca arriba: series cortas o tronco elevado con cuña.');

  const veredicto = (cfg: ConfigAB, v?: string): Veredicto => ({ excl: infracciones(cfg.tags, bioDe(ex, cfg, v), [pat]), prec: precauciones(cfg.tags, [pat], ctx) });
  const vB = veredicto(b, varId);
  let sustituto: string | undefined;
  if (vB.excl.length) sustituto = res.ok && res.ok.base.id !== ex.id ? res.ok.nombre : res.excl?.sugerencia;
  return { a, b, razones: [...new Set(razones)], variante, varId, vA: veredicto(a), vB, sustituto };
}

/** Diferencias legibles entre A y B (parámetros, muelles y elementos de riesgo) */
export function cambios(ex: any, ad: Adaptacion): Cambio[] {
  const out: Cambio[] = [];
  for (const q of paramsDe(ex)) {
    const va = ad.a.params[q.k], vb = ad.b.params[q.k];
    if (va === vb || vb === undefined) continue;
    const t = (v: any) => q.opciones ? q.opciones.find((o) => o.v === v)?.l ?? String(v) : `${v}${q.unidad ?? ''}`;
    out.push({ variable: q.label, de: t(va), a: t(vb), k: q.k });
  }
  const ma = txtMuelles(ad.a.muelles), mb = txtMuelles(ad.b.muelles);
  if (ma !== mb) out.push({ variable: 'Muelles', de: ma, a: mb, k: 'muelles' });
  const fuera = ad.a.tags.filter((t) => !ad.b.tags.includes(t)), dentro = ad.b.tags.filter((t) => !ad.a.tags.includes(t));
  for (const t of fuera) out.push({ variable: 'Elimina', de: TAGS[t] || t, a: '—' });
  for (const t of dentro) out.push({ variable: 'Añade', de: '—', a: TAGS[t] || t });
  return out;
}

export interface GrupoAB { nombre: string; rol: string; a: number; b: number; pct: number | null }
export interface CargaAB { rA: Resultado; rB: Resultado; delta: number; grupos: GrupoAB[] }

/** Simula A y B con el mismo alumno y alinea los grupos musculares por nombre */
export function cargaAB(ex: any, ad: Adaptacion, s: Seg, fref: number): CargaAB | null {
  const F = (c: Counts) => (muellesCuentan(ex) ? fuerzaMuelles(c, fref).N : 0);
  const rA = simular({ ...ex, tags: ad.a.tags }, s, F(ad.a.muelles), ad.a.params);
  const rB = simular({ ...ex, tags: ad.b.tags }, s, F(ad.b.muelles), ad.b.params);
  if (!rA || !rB) return null;
  const nombres = [...new Set([...rA.grupos.map((g) => g.nombre), ...rB.grupos.map((g) => g.nombre)])];
  const grupos = nombres.map((n) => {
    const ga = rA.grupos.find((g) => g.nombre === n), gb = rB.grupos.find((g) => g.nombre === n);
    const va = ga?.valor ?? 0, vb = gb?.valor ?? 0;
    return { nombre: n, rol: (ga || gb)!.rol, a: va / G, b: vb / G, pct: va > 0 ? Math.round((100 * (vb - va)) / va) : vb > 0 ? null : 0 };
  });
  const pa = rA.principal.valor, pb = rB.principal.valor;
  return { rA, rB, delta: pa > 0 ? Math.round((100 * (pb - pa)) / pa) : 0, grupos };
}

/** El ejercicio del simulador que mejor ilustra la adaptación para una patología */
export function mejorEjemplo(sims: any[], pat: any, ctx: Ctx) {
  let mejor: { ex: any; delta: number; rescata: boolean; puntos: number } | null = null;
  for (const ex of sims) {
    const ad = adaptar(ex, pat, ctx);
    if (!cambios(ex, ad).length) continue;
    const c = cargaAB(ex, ad, REF, 7);
    if (!c) continue;
    const rescata = !!ad.vA.excl.length && !ad.vB.excl.length;
    const puntos = (rescata ? 1000 : 0) + (pat.sustituciones?.[ex.id] ? 200 : 0) + (ad.vA.excl.length || ad.vA.prec.length ? 100 : 0) + Math.min(60, -c.delta);
    if (!mejor || puntos > mejor.puntos) mejor = { ex, delta: c.delta, rescata, puntos };
  }
  return mejor;
}

/** Zona corporal a la que se refiere la carga principal de cada modelo */
export function zonaDe(label: string) {
  const l = label.toLowerCase();
  if (l.includes('rodilla')) return 'la rodilla';
  if (l.includes('cadera')) return 'la cadera';
  if (l.includes('l5-s1')) return 'la lumbar (L5-S1)';
  if (l.includes('manos')) return 'las manos';
  if (l.includes('hombro')) return 'el hombro';
  if (l.includes('tronco')) return 'la espalda';
  return 'el pedal';
}

export interface AjusteClase { pat: string; patNombre: string; delta: number; zona: string; texto: string; partes: string[]; finales: string[]; muelles?: Counts }

/** Ajuste concreto para dar un ejercicio en clase a alumnos con estas patologías.
 *  Solo se propone si baja la carga del modelo y si la versión adaptada es válida para TODAS las patologías. */
export function ajusteClase(ex: any, pats: any[], ctx: Ctx): AjusteClase | null {
  if (!ex?.biomecanica?.simulador || !pats.length) return null;
  let mejor: (AjusteClase & { peso: number }) | null = null;
  for (const p of pats) {
    const ad = adaptar(ex, p, ctx);
    if (infracciones(ad.b.tags, bioDe(ex, ad.b, ad.varId), pats).length) continue;
    const cubiertos = new Set(Object.keys((ad.varId && SIM_VARIANTE[ad.varId]) || {}));
    const cs = cambios(ex, ad).filter((c) => c.k && !cubiertos.has(c.k));
    if (!cs.length && !ad.variante) continue;
    const c = cargaAB(ex, ad, REF, 7);
    if (!c || c.delta > -5) continue;
    const partes = [ad.variante, ...cs.map((x) => `${x.variable.toLowerCase()} ${x.de} → ${x.a}`)].filter(Boolean) as string[];
    const texto = partes.join(' · ');
    const finales = [ad.variante, ...cs.filter((x) => x.k !== 'muelles').map((x) => `${x.variable}: ${x.a.toLowerCase()}`)].filter(Boolean) as string[];
    const peso = (ad.vA.excl.length ? 1000 : 0) - c.delta;
    const muelles = txtMuelles(ad.a.muelles) !== txtMuelles(ad.b.muelles) ? ad.b.muelles : undefined;
    if (!mejor || peso > mejor.peso) mejor = { pat: p.id, patNombre: p.nombre, delta: c.delta, zona: zonaDe(c.rA.principal.label), texto, partes, finales, muelles, peso };
  }
  if (!mejor) return null;
  const { peso, ...aj } = mejor;
  return aj;
}
