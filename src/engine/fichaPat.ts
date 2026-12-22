// Fichas de sala: una hoja A4 por patología para imprimir (qué evitar, qué hacer en su lugar, escalera y semáforo de
// dolor). Todo sale de los datos y del motor de reglas; aquí solo se ordena y se escribe corto. HTML autónomo: se ve en
// la app y se imprime en una ventana aparte.
import { PATS, TAGS, exById } from '../data';
import { CASOS_RESUELTOS } from '../data/casosResueltos';
import { EVIDENCIA_PAT, refsDe } from '../data/evidencia';
import { limiteDolor, TECHO } from './dolor';
import { resolver } from './rules';
import { esc, imprimirVentana } from './imprimir';

/** Los ejercicios que más se dan, en el orden en que salen en la ficha. Ninguno puede quedarse sin alternativa en ninguna patología (tests/fichaPat.test.ts). */
export const CONOCIDOS = `mat_hundred mat_roll_up mat_single_leg_stretch mat_double_leg_stretch mat_rolling_ball mat_criss_cross mat_teaser mat_swan_neck_roll mat_swimming
mat_leg_pull_front mat_push_up mat_saw mat_spine_stretch mat_side_kick mat_shoulder_bridge mat_mermaid mat_spine_twist mat_side_bend
ref_footwork ref_hundred ref_feet_in_straps ref_elephant ref_long_stretch ref_knee_stretch ref_short_box_round ref_pulling_straps ref_lunge ref_scooter
ref_jump_parallel ref_short_spine ref_stomach_massage ref_swan ref_short_box_twist ref_side_splits ref_mermaid
cad_roll_up_bar cad_teaser cad_swan cad_tower cad_monkey cad_leg_springs cad_squat_push cad_thigh_stretch
chair_pull_up chair_going_up_front chair_swan_front chair_standing_pump chair_seated_pumping
sc_hundred sc_roll_up sc_swan sc_side_kick bar_short_box bar_swan_dive`.split(/\s+/);

/** Etiquetas del vocabulario dichas en corto, con dos ejemplos que todo monitor conoce (el test exige que lleven el tag) */
export const TAG_CORTO: Record<string, { t: string; ej?: string[] }> = {
  flexion_espinal_cargada: { t: 'Flexión con carga', ej: ['mat_roll_up', 'mat_chest_lift'] },
  flexion_rotacion: { t: 'Flexión con rotación', ej: ['mat_criss_cross', 'mat_saw'] },
  flexion_espinal: { t: 'Flexión de columna, aunque sea sin carga', ej: ['mat_spine_stretch', 'mat_rest_position'] },
  extension_espinal: { t: 'Extensión de columna', ej: ['mat_swan_neck_roll', 'mat_swimming'] },
  rotacion_espinal: { t: 'Rotación de columna', ej: ['mat_spine_twist'] },
  inclinacion_lateral: { t: 'Inclinación lateral', ej: ['mat_mermaid'] },
  cabeza_elevada: { t: 'Cabeza levantada', ej: ['mat_hundred', 'mat_single_leg_stretch'] },
  inversion: { t: 'Inversiones', ej: ['mat_rollover', 'ref_short_spine'] },
  rodar_columna: { t: 'Rodar sobre la espalda', ej: ['mat_rolling_ball', 'mat_seal'] },
  presion_intraabdominal_alta: { t: 'Presión abdominal alta', ej: ['mat_double_leg_stretch', 'mat_teaser'] },
  palanca_larga_piernas: { t: 'Piernas largas en el aire' },
  prono: { t: 'Boca abajo' },
  supino: { t: 'Boca arriba' },
  decubito_lateral: { t: 'Tumbado de lado' },
  cuadrupedia: { t: 'Cuadrupedia' },
  rodillas_apoyo: { t: 'De rodillas' },
  apoyo_manos_carga_alta: { t: 'Todo el peso en las manos', ej: ['mat_leg_pull_front', 'mat_push_up'] },
  apoyo_manos_carga_parcial: { t: 'Apoyo parcial en las manos' },
  overhead: { t: 'Brazos por encima de la cabeza' },
  escapula_estabilidad: { t: 'Estabilidad escapular' },
  flexion_rodilla_profunda_carga: { t: 'Flexión profunda de rodilla con carga', ej: ['chair_going_up_front', 'chair_mountain_climb'] },
  flexion_cadera_profunda: { t: 'Cadera a más de 90°', ej: ['mat_roll_up', 'ref_elephant'] },
  extension_cadera_final: { t: 'Pierna por detrás del cuerpo', ej: ['ref_lunge', 'ref_scooter'] },
  aduccion_cadera: { t: 'Cruzar la línea media con la pierna' },
  monopodal_carga: { t: 'De pie a una pierna' },
  cadena_cerrada_mmii: { t: 'Piernas con el pie apoyado', ej: ['ref_footwork'] },
  carga_tobillo: { t: 'Talones arriba con resistencia' },
  impacto: { t: 'Impacto', ej: ['ref_jump_parallel'] },
  carga_externa: { t: 'Pesas y tobilleras' },
  control_neutro: { t: 'Control del neutro' },
  gluteo_medio: { t: 'Glúteo medio' },
  respiracion: { t: 'Respiración' },
  asimetrico: { t: 'Trabajo a una pierna o a un brazo' },
};

/** Nombre sin la aclaración entre paréntesis: «Rolling Like a Ball (rodar como una pelota)» → «Rolling Like a Ball» */
export const corto = (n: string) => n.replace(/\s*\([^()]*\)\s*$/, '').trim() || n;
/** Los que en la ficha se dicen de otra forma: más corto, con el nombre que todos usan o sin confundirse («Running» es en el Reformer, no salir a correr) */
const ALIAS: Record<string, string> = { ref_hundred: 'Hundred en Reformer', mat_mermaid: 'Mermaid', ref_short_box_round: 'Short Box redonda', ref_short_box_flat: 'Short Box plana', ref_running: 'Running en Reformer', chair_seated_pumping: 'Footwork sentado en Silla' };
const nom = (e: any) => ALIAS[e.id] || corto(e.nombre);
/** Primera letra en minúscula, salvo siglas y nombres propios («EVA ≤ 3», «Trendelenburg negativo») */
const minus = (s: string) => (/^([A-ZÁÉÍÓÚÑ]{2}|Trendelenburg)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const nombreCorto = (r: { base: any; variante?: string }) => {
  const v = r.variante && (r.base.variantes || []).find((x: any) => x.id === r.variante);
  return v ? `${nom(r.base)}: ${minus(v.descripcion)}` : nom(r.base);
};

export interface FilaCambio { de: string[]; ids: string[]; a: string; aId: string; variante?: string }
export interface FichaPat {
  id: string; nombre: string; region: string; perfil: string; banderas: string[];
  evitar: { t: string; ej: string[] }[]; motivo: string; topes: string[];
  cuidado: { t: string; txt: string }[]; priorizar: string[]; nota?: string; casa: string[];
  suelo: FilaCambio[]; aparatos: FilaCambio[];
  progresion: string; escalera: string; fases: { nombre: string; cuando: string; objetivo: string; ejercicios: string[]; aviso: string; criterio: string }[];
  limite: number; irradiacion: boolean; fuentes: string[];
  /** Tamaño de letra: 10 pt como mínimo y hasta 12 si la ficha tiene poco texto */
  pt: number;
}

const pat = (id: string) => PATS.find((p) => p.id === id);
const casoDe = (id: string) => CASOS_RESUELTOS.find((c) => c.pat === id);

/** Lo que el motor cambia de los ejercicios conocidos, agrupado por alternativa («Single y Double Leg Stretch → Toe Taps») */
export function cambiosDe(id: string): FilaCambio[] {
  const p = pat(id), ctx = { trimestre: casoDe(id)?.trimestre ?? 2 };
  const filas: FilaCambio[] = [];
  for (const e of CONOCIDOS.map(exById)) {
    const r = resolver(e, [p], ctx).ok;
    if (!r?.sustituidoDe) continue;
    // Un cambio del mismo ejercicio (variante) no se agrupa: la fila es «Hundred → piernas en mesa y cabeza apoyada»
    const aparte = e.equipo === 'mat';
    const f = filas.find((x) => !x.variante && !r.variante && x.aId === r.id && (exById(x.ids[0]).equipo === 'mat') === aparte);
    if (f) { f.de.push(nom(e)); f.ids.push(e.id); continue; }
    filas.push({ de: [nom(e)], ids: [e.id], a: r.variante && r.id === e.id ? minus(nombreCorto(r).split(': ').slice(1).join(': ')) : nombreCorto(r), aId: r.id, variante: r.variante });
  }
  return filas;
}

/** 281 mm útiles de un A4 con márgenes de 8 mm, en px CSS (96 ppp) y con 2 mm de reserva */
export const ALTO_UTIL = Math.floor((279 / 25.4) * 96);

/** Lo que se escribe en «No hacer» y en «Con cuidado», sin formato (para repartir el ancho y calcular el alto) */
const textos = (f: FichaPat): [string[], string[]] => [
  f.evitar.length ? [...f.evitar.map((e) => e.t + (e.ej.length ? ` (${e.ej.join(', ')})` : '')), ...f.topes] : [f.motivo || 'Sin exclusiones generales', ...f.topes],
  f.cuidado.map((x) => `${x.t}: ${x.txt}`)];
const juntar = (xs: string[]) => xs.join(' · ').replace('Single Leg Stretch · Double Leg Stretch', 'Single y Double Leg Stretch');

/** Medidas de texto en px para una letra de `pt` puntos: alto de línea (interlineado 1,32) y líneas que ocupa un texto en un ancho */
const medidas = (pt: number) => {
  const LN = 1.76 * pt, lin = (s: string, ancho: number) => Math.max(1, Math.ceil((s.length * 0.625 * pt + 1.4 * pt) / ancho));
  return { LN, lin, lista: (xs: string[], ancho: number) => xs.reduce((n, x) => n + lin(x, ancho) * LN + 2, 0) };
};
/** Reparto del ancho entre «No hacer» y «Con cuidado» que deja la fila más baja (entre el 34 y el 66 %) */
function reparto(f: FichaPat): { r: number; alto: number } {
  const [no, cui] = textos(f), W = 709, { LN, lin, lista } = medidas(f.pt);
  let mejor = { r: 0.5, alto: Infinity };
  for (const r of [0.5, 0.46, 0.54, 0.42, 0.58, 0.38, 0.62, 0.34, 0.66]) {
    const izq = lista(no, W * r - 37) + (f.motivo && f.evitar.length ? lin('Por qué: ' + f.motivo, W * r - 20) * LN + 4 : 0);
    const der = lista(cui, W * (1 - r) - 36) + (f.nota ? lin('Manual del estudio: ' + f.nota, W * (1 - r) - 20) * LN + 4 : 0);
    if (Math.max(izq, der) < mejor.alto - 4) mejor = { r, alto: Math.max(izq, der) };
  }
  return mejor;
}

/** Alto aproximado de la ficha en px, por líneas de texto (calibrado con las 46 fichas en Chromium, con Inter y con Arial) */
export function altoEstimado(f: FichaPat): number {
  const { LN, lin, lista } = medidas(f.pt), tit = 1.67 * f.pt + 17;
  const fase = (x: FichaPat['fases'][0]) => LN * (1 + lin(`${x.cuando} · ${x.objetivo}`, 217) + lin(`${x.aviso}: ${x.criterio}`, 217)) + 8 + lista(x.ejercicios, 201);
  const filas = [...f.suelo, ...f.aparatos].map((x) => Math.max(lin(juntar(x.de), 150), lin(x.a, 172)) * LN + 5);
  const cam = filas.length ? tit + 6 + (filas.reduce((a, b) => a + b, 0) + (f.suelo.length && f.aparatos.length ? 2 : 1) * LN) / 2 + Math.max(...filas) / 2 : 0;
  const pri = lin('Prioriza: ' + f.priorizar.join(' · ') + (f.casa.length ? ` En casa, siempre primero: ${f.casa.join(' · ')}` : ''), 695) + (f.progresion ? lin('Progresión: ' + f.progresion, 695) : 0);
  const sem = 1 + Math.max(lin('Si a las 24 h no está peor, sube un escalón.', 205), lin('No subas. Termina la serie solo si el dolor no aumenta.', 185), lin(rojo(f), 262));
  return 13 + f.pt * (f.nombre.length * 1.18 * f.pt > 520 ? 6.4 : 3.8) + 6 + (f.perfil ? lin(f.perfil, 715) * LN : 0) + (f.banderas.length ? tit + 10 + lin(f.banderas.join(' · '), 695) * LN : 0)
    + tit + 7 + reparto(f).alto + cam + tit + 7 + pri * LN + 4 + Math.max(...f.fases.map(fase)) + 8 + sem * LN + 21 + 8 + (lin(f.fuentes.join(' · '), 880) + 2) * 1.4 * f.pt;
}
const rojo = (f: FichaPat) => `O peor a las 24 h${f.irradiacion ? ', o si el dolor baja más por la pierna' : ''}: baja un escalón (rango, palanca o apoyo).`;

export function fichaDe(id: string): FichaPat {
  const p = pat(id), c = casoDe(id)!, ctx = { trimestre: c.trimestre ?? 2 };
  const L = p.limites || {};
  const topes: string[] = [];
  if (L.flexion_rodilla_max_cadena_cerrada_deg) topes.push(`Rodilla con el pie apoyado: ${L.flexion_rodilla_max_cadena_cerrada_deg}° de flexión como máximo`);
  // «Cadera a más de 90°» ya sale como etiqueta excluida: el tope solo se repite si es otro ángulo
  if (L.flexion_cadera_max_deg && !(L.flexion_cadera_max_deg === 90 && p.excluir.tags.includes('flexion_cadera_profunda'))) topes.push(`Cadera: ${L.flexion_cadera_max_deg}° de flexión como máximo`);
  if (L.elevacion_hombro_max_deg) topes.push(`Brazos: sin pasar de ${L.elevacion_hombro_max_deg}° de elevación`);
  const cambios = cambiosDe(id), porTrimestre = /trimestre/.test(c.fases[0].nombre), porDia = /^Días/.test(c.fases[0].nombre);
  const mat = cambios.filter((f) => exById(f.ids[0]).equipo === 'mat'), ap = cambios.filter((f) => exById(f.ids[0]).equipo !== 'mat');
  const f: FichaPat = {
    id, nombre: p.nombre, region: p.region, perfil: p.perfil || '', banderas: p.banderas_rojas || [],
    evitar: p.excluir.tags.map((t: string) => ({ t: TAG_CORTO[t]?.t || TAGS[t], ej: (TAG_CORTO[t]?.ej || []).map((x) => nom(exById(x))) })),
    motivo: p.excluir.motivo || '', topes,
    cuidado: p.precaucion.map((x: any) => ({ t: x.tags.map((t: string, i: number) => (i ? minus : mayus)(TAG_CORTO[t]?.t || TAGS[t])).join(' y ') + (x.condicion === 'trimestre >= 2' ? ' (desde el 2.º trimestre)' : ''), txt: x.modificacion })),
    priorizar: p.priorizar.map((t: string) => TAG_CORTO[t]?.t || TAGS[t]), nota: p.nota_manual,
    casa: (p.casa_primero || []).map((x: string) => nom(exById(x))),
    suelo: mat.slice(0, 6), aparatos: ap.slice(0, 6), progresion: p.progresion || '',
    escalera: porTrimestre ? 'Por trimestres' : porDia ? 'Según cómo venga ese día' : 'Escalera en 3 fases',
    // El criterio de la última fase es la meta de la persona del caso resuelto («conduce 2 h sin dolor»): se imprime como ejemplo
    fases: c.fases.map((f, i) => ({ nombre: f.nombre, cuando: /^\d/.test(f.semanas) ? `Semanas ${f.semanas}` : f.semanas, objetivo: f.objetivo, criterio: f.criterio,
      aviso: porTrimestre || porDia ? 'Buena señal' : i < 2 ? 'Sube si' : 'Meta, por ejemplo',
      ejercicios: f.ejercicios.map((x) => { const r = resolver(exById(x), [p], ctx).ok; return r ? nombreCorto(r) : nom(exById(x)); }) })),
    limite: limiteDolor([p]), irradiacion: !!L.sin_irradiacion_nueva,
    fuentes: refsDe(EVIDENCIA_PAT[id]).map((r) => `${r.autor.replace(/ et al\.$/, '')} ${r.ano} (PMID ${r.pmid})`), pt: 10,
  };
  // Tiene que caber en una página: primero se quita la línea de progresión si es larga (las 3 fases ya la cuentan) y
  // después las últimas filas de la lista más larga, que vienen por orden de uso. Si sobra sitio, crece la letra.
  if (altoEstimado(f) > ALTO_UTIL && f.progresion.length > 90) f.progresion = '';
  while (altoEstimado(f) > ALTO_UTIL && f.suelo.length + f.aparatos.length > 4) (f.suelo.length > f.aparatos.length ? f.suelo : f.aparatos).pop();
  while (f.pt < 12 && altoEstimado({ ...f, pt: f.pt + 0.5 }) <= ALTO_UTIL - 12) f.pt += 0.5;
  return f;
}

/** 190 mm de ancho útil: la misma medida en pantalla y en papel, para que lo que se ve sea lo que se imprime */
export const CSS_FICHA = `
.ficha{box-sizing:border-box;width:190mm;font-family:Inter,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:10pt;line-height:1.32;color:#0f172a;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ficha *{box-sizing:border-box}
.ficha .f-cab{display:flex;justify-content:space-between;gap:6mm;align-items:flex-end;border-bottom:.7mm solid #2747d9;padding-bottom:1.6mm}
.ficha .f-reg{font-size:.85em;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#2747d9}
.ficha h2{font-size:1.75em;line-height:1.12;margin:.4mm 0 0;font-weight:800}
.ficha .f-est{flex:none;text-align:right;font-size:.85em;color:#475569;line-height:1.3}
.ficha .f-perfil{margin:1.6mm 0 0}
.ficha h3{font-size:.95em;margin:0 0 .9mm;font-weight:800;letter-spacing:.03em;text-transform:uppercase}
.ficha ul{margin:0;padding:0 0 0 4.2mm;list-style:disc}
.ficha li{margin:0 0 .5mm}
.ficha .f-caja{border:.3mm solid #cbd5e1;border-radius:2mm;padding:1.8mm 2.6mm;margin-top:2mm}
.ficha .f-roja{border-color:#dc2626;background:#fef2f2}.ficha .f-roja h3{color:#b91c1c}
.ficha .f-roja p{margin:0}
.ficha .f-dos{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.ficha .f-no h3{color:#b91c1c}.ficha .f-no ul{list-style:none;padding-left:0}
.ficha .f-no li{padding-left:4.4mm;position:relative}.ficha .f-no li::before{content:"✕";position:absolute;left:0;color:#dc2626;font-weight:800}
.ficha .f-cui h3{color:#92400e}.ficha .f-cui{border-color:#f59e0b}
.ficha .f-ej{color:#475569}
.ficha .f-nota{margin:1mm 0 0;color:#334155}
.ficha .f-cam h3{color:#166534}.ficha .f-cam{border-color:#16a34a}
.ficha .f-cols{columns:2;column-gap:5mm}
.ficha .f-fila{display:grid;grid-template-columns:41% 5mm 1fr;padding:.5mm 0;break-inside:avoid}
.ficha .f-fila+.f-fila{border-top:.2mm solid #e2e8f0}
.ficha .f-fl{text-align:center;color:#16a34a;font-weight:800}.ficha .f-a{font-weight:600}
.ficha .f-tit{font-weight:700;color:#475569;font-size:.9em;break-after:avoid}.ficha .f-fila+.f-tit{margin-top:.8mm}
.ficha .f-esc h3{color:#2747d9}.ficha .f-esc{border-color:#2747d9}
.ficha .f-fases{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm}
.ficha .f-fase+.f-fase{border-left:.2mm solid #cbd5e1;padding-left:2.4mm}
.ficha .f-fase b.f-n{display:block;color:#1e3a8a}
.ficha .f-fase p{margin:0 0 .6mm}
.ficha .f-sube{margin-top:.8mm!important;color:#166534}
.ficha .f-sem{display:grid;grid-template-columns:1fr .9fr 1.25fr;gap:2.4mm;margin-top:2mm}
.ficha .f-sem>div{border-radius:2mm;padding:1.6mm 2.4mm;border:.3mm solid}
.ficha .f-v{background:#ecfdf5;border-color:#16a34a!important}.ficha .f-m{background:#fffbeb;border-color:#f59e0b!important}.ficha .f-r{background:#fef2f2;border-color:#dc2626!important}
.ficha .f-pie{margin-top:2mm;font-size:.8em;line-height:1.3;color:#475569}
@media print{.ficha+.ficha{break-before:page}}
`;

const li = (xs: string[]) => xs.map((x) => `<li>${x}</li>`).join('');
const tabla = (titulo: string, fs: FilaCambio[]) => (fs.length
  ? `<div class="f-tit">${titulo}</div>${fs.map((f) => `<div class="f-fila"><span>${esc(juntar(f.de))}</span><span class="f-fl">→</span><span class="f-a">${esc(mayus(f.a))}</span></div>`).join('')}` : '');
export function fichaHtml(id: string, fecha: string): string {
  const f = fichaDe(id);
  const evitar = f.evitar.length
    ? `<ul>${li([...f.evitar.map((e) => `<b>${esc(e.t)}</b>${e.ej.length ? ` <span class="f-ej">(${esc(e.ej.join(', '))})</span>` : ''}`), ...f.topes.map((t) => `<b>${esc(t)}</b>`)])}</ul>`
      + (f.motivo ? `<p class="f-nota"><b>Por qué:</b> ${esc(f.motivo)}.</p>` : '')
    : `<p style="margin:0">${esc(f.motivo || 'Sin exclusiones generales')}.</p>${f.topes.length ? `<ul>${li(f.topes.map((t) => `<b>${esc(t)}</b>`))}</ul>` : ''}`;
  const cuidado = `<ul>${li(f.cuidado.map((x) => `<b>${esc(x.t)}:</b> ${esc(minus(x.txt))}`))}</ul>`
    + (f.nota ? `<p class="f-nota"><b>Manual del estudio:</b> ${esc(f.nota)}</p>` : '');
  const cambios = f.suelo.length || f.aparatos.length
    ? `<div class="f-caja f-cam"><h3>En su lugar</h3><div class="f-cols">${tabla('Suelo', f.suelo)}${tabla('Aparatos', f.aparatos)}</div></div>` : '';
  const fases = f.fases.map((x) => `<div class="f-fase"><b class="f-n">${esc(x.nombre)}</b><p class="f-ej">${esc(x.cuando)} · ${esc(minus(x.objetivo))}</p>`
    + `<ul>${li(x.ejercicios.map(esc))}</ul><p class="f-sube"><b>${x.aviso}:</b> ${esc(minus(x.criterio))}</p></div>`).join('');
  const m = f.limite + 1, { r } = reparto(f);
  return `<section class="ficha" style="font-size:${f.pt}pt"><div class="f-cab"><div><div class="f-reg">Ficha de sala · ${esc(f.region)}</div><h2>${esc(f.nombre)}</h2></div>`
    + `<div class="f-est"><b>Estudio Pilates Barakaldo</b><br>${esc(fecha)}</div></div>`
    + (f.perfil ? `<p class="f-perfil">${esc(f.perfil.replace(/\.$/, ''))}.</p>` : '')
    + (f.banderas.length ? `<div class="f-caja f-roja"><h3>Para y deriva al médico si hay</h3><p>${f.banderas.map((b) => esc(b)).join(' <b>·</b> ')}</p></div>` : '')
    + `<div class="f-dos" style="grid-template-columns:${r}fr ${(1 - r).toFixed(2)}fr"><div class="f-caja f-no"><h3>No hacer</h3>${evitar}</div><div class="f-caja f-cui"><h3>Con cuidado</h3>${cuidado}</div></div>`
    + cambios
    + `<div class="f-caja f-esc"><h3>${esc(f.escalera)}</h3><p style="margin:0 0 1mm"><b>Prioriza:</b> ${esc(f.priorizar.map((x, i) => (i ? minus(x) : x)).join(' · '))}.${f.casa.length ? ` <b>En casa, siempre primero:</b> ${esc(minus(f.casa.join(' · ')))}.` : ''}${f.progresion ? `<br><b>Progresión:</b> ${esc(minus(f.progresion.replace(/\.$/, '')))}.` : ''}</p><div class="f-fases">${fases}</div></div>`
    + `<div class="f-sem"><div class="f-v"><b>Verde · dolor 0–${f.limite}/10</b><br>Si a las 24 h no está peor, sube un escalón.</div>`
    + `<div class="f-m"><b>Ámbar · dolor ${m < TECHO ? `${m}–${TECHO}` : TECHO}/10</b><br>No subas. Termina la serie solo si el dolor no aumenta.</div>`
    + `<div class="f-r"><b>Rojo · dolor de más de ${TECHO}/10</b><br>${rojo(f)}</div></div>`
    + `<div class="f-pie">${f.fuentes.length ? `<b>Fuentes:</b> ${esc(f.fuentes.join(' · '))}. ` : ''}Semáforo: Silbernagel 2007 (PMID 17307888). Ficha de apoyo para monitores: no diagnostica ni sustituye la valoración médica o de fisioterapia.</div></section>`;
}

/** Abre las fichas en una ventana nueva y lanza la impresión (desde ahí también se guardan en PDF). Devuelve false si el navegador bloquea la ventana. */
export function imprimirFichas(ids: string[], fecha: string) {
  return imprimirVentana({
    titulo: ids.length === 1 ? `Ficha de sala · ${pat(ids[0]).nombre}` : `Fichas de sala (${ids.length})`,
    css: `@page{size:A4;margin:8mm 10mm}body{margin:0}${CSS_FICHA}`, html: ids.map((id) => fichaHtml(id, fecha)).join(''), ajustar: '.ficha', altoMax: ALTO_UTIL,
  });
}
