// Clase de la semana: un programa anual de mat y otro de reformer, con un tema por mes y una fase por semana.
// La clase de cada semana sale igual para todos los monitores (azar con semilla: año y semana ISO, aparato y nivel)
// y el motor la adapta a las patologías del grupo de ese día. Las versiones de 45 y 30 min son parte de la de 60.
// Minutos por ejercicio e intensidad son orientativos: salen del bloque, del nivel y de la exigencia de cada ejercicio.
import { TIPOS } from '../data/clase';
import { generar, cuotas, patsEfectivos, N_POR_DURACION, ORDEN_POS, type Config } from './session';
import { resolver, opcionesSeguras, type Ctx, type Resuelto } from './rules';
import { escaleraDe, aptoPeldano, type Peldano } from './escaleras';

export const PROGRAMAS: { id: string; nombre: string }[] = [{ id: 'mat', nombre: 'Mat' }, { id: 'reformer', nombre: 'Reformer' }];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** Tema de cada mes: un tipo de clase del generador y lo que se busca */
export interface TemaMes { mes: number; tipo: string; titulo: string; objetivo: string }
export const TEMAS: TemaMes[] = [
  { mes: 1, tipo: 'core', titulo: 'Centro y respiración', objetivo: 'Respiración costal, pelvis neutra y control lumbopélvico: la base del resto del año.' },
  { mes: 2, tipo: 'inferior', titulo: 'Cadera y glúteo', objetivo: 'Glúteo mayor y medio, cadena cerrada y apoyo en una pierna.' },
  { mes: 3, tipo: 'movilidad', titulo: 'Columna móvil', objetivo: 'Articular la columna en flexión, rotación, inclinación y extensión.' },
  { mes: 4, tipo: 'superior', titulo: 'Hombro y escápula', objetivo: 'Escápula estable, tracciones y apoyos de brazos.' },
  { mes: 5, tipo: 'equilibrio', titulo: 'Equilibrio', objetivo: 'Trabajo asimétrico y en una pierna: estabilidad de pelvis y tobillo.' },
  { mes: 6, tipo: 'sculpt', titulo: 'Fuerza', objetivo: 'Más trabajo de fuerza, con mancuernas o tobilleras ligeras donde el ejercicio las admite.' },
  { mes: 7, tipo: 'postura', titulo: 'Postura y extensión', objetivo: 'Extensión torácica y escápulas, sin flexión de tronco cargada.' },
  { mes: 8, tipo: 'respiracion', titulo: 'Verano suave', objetivo: 'Intensidad baja: respiración, movilidad y ejercicios de nivel básico.' },
  { mes: 9, tipo: 'general', titulo: 'Vuelta a la rutina', objetivo: 'Clase completa y equilibrada para retomar el hábito.' },
  { mes: 10, tipo: 'core', titulo: 'Centro en todas las posiciones', objetivo: 'Control lumbopélvico y respiración tumbado, sentado, en apoyos y de pie.' },
  { mes: 11, tipo: 'inferior', titulo: 'Piernas fuertes', objetivo: 'Glúteos y piernas en cadena cerrada, con apoyo en una pierna.' },
  { mes: 12, tipo: 'general', titulo: 'Repaso del año', objetivo: 'Clase completa que vuelve sobre los temas del año.' },
];

/** Fase de la semana dentro del mes: qué busca el monitor esa semana. La primera usa ejercicios un nivel más sencillos */
export interface Fase { id: 'aprender' | 'consolidar' | 'retar' | 'integrar'; nombre: string; objetivo: string; nivel: number }
export const FASES: Fase[] = [
  { id: 'aprender', nombre: 'Aprender', objetivo: 'Primera semana del tema: ejercicios más sencillos y más indicaciones de técnica. Ten a mano el peldaño fácil.', nivel: -1 },
  { id: 'consolidar', nombre: 'Consolidar', objetivo: 'Las claves del tema con más fluidez: repeticiones completas y menos pausas.', nivel: 0 },
  { id: 'retar', nombre: 'Retar', objetivo: 'Ejercicios del nivel del grupo. Quien lo haga limpio sube al peldaño difícil.', nivel: 0 },
  { id: 'integrar', nombre: 'Integrar', objetivo: 'Enlazar los ejercicios: transiciones sin pausas y la respiración marcando el ritmo.', nivel: 0 },
];

// ---------------- Semanas ISO 8601: la semana es del año y del mes en que cae su jueves ----------------
const DIA = 86400000;
export interface InfoSemana {
  anio: number; semana: number; /** lunes a las 00:00 UTC */ lunes: number; mes: number; indiceMes: number; tema: TemaMes; fase: Fase;
}
function infoDesde(t: number): InfoSemana {
  const dow = (new Date(t).getUTCDay() + 6) % 7; // 0 = lunes
  const lunes = t - dow * DIA, jueves = new Date(lunes + 3 * DIA);
  const anio = jueves.getUTCFullYear();
  const ene4 = Date.UTC(anio, 0, 4);
  const lunes1 = ene4 - ((new Date(ene4).getUTCDay() + 6) % 7) * DIA;
  const semana = Math.round((lunes - lunes1) / (7 * DIA)) + 1;
  const mes = jueves.getUTCMonth() + 1, indiceMes = Math.floor((jueves.getUTCDate() - 1) / 7);
  return { anio, semana, lunes, mes, indiceMes, tema: TEMAS[mes - 1], fase: FASES[Math.min(indiceMes, FASES.length - 1)] };
}
/** Semana de una fecha (su día en el calendario local), desplazada `delta` semanas */
export function infoSemana(fecha: Date, delta = 0): InfoSemana {
  return infoDesde(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) + delta * 7 * DIA);
}
/** «14–20 dic 2026» o «29 dic–4 ene 2027» */
export function rangoSemana(i: InfoSemana): string {
  const a = new Date(i.lunes), b = new Date(i.lunes + 6 * DIA);
  const ma = MES_CORTO[a.getUTCMonth()], mb = MES_CORTO[b.getUTCMonth()];
  return ma === mb ? `${a.getUTCDate()}–${b.getUTCDate()} ${mb} ${b.getUTCFullYear()}` : `${a.getUTCDate()} ${ma}–${b.getUTCDate()} ${mb} ${b.getUTCFullYear()}`;
}

// ---------------- Azar con semilla ----------------
function hash(s: string): number { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function mulberry32(a: number) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------- Clase de referencia (60 min, sin patologías) ----------------
const ORDEN_BLOQUE: Record<string, number> = { calentamiento: 0, core: 1, fuerza: 2, integracion: 3 };
/** Orden de la clase: calentamiento → centro → fuerza → integración y, dentro de cada bloque, por posición */
export const ordenClase = (a: Resuelto, b: Resuelto) =>
  (ORDEN_BLOQUE[a.base.bloque] ?? 9) - (ORDEN_BLOQUE[b.base.bloque] ?? 9) || (ORDEN_POS[a.base.posicion] ?? 9) - (ORDEN_POS[b.base.posicion] ?? 9);
const nivelMax = (tipo: string, nivel: number) => Math.min(nivel, TIPOS.find((t) => t.id === tipo)?.nivelMax ?? 3);

function config(i: InfoSemana, equipo: string, nivel: number, penalizar?: Set<string>): Config {
  return { equipos: [equipo], nivel, duracion: 60, pats: [], ctx: { trimestre: 2 }, tipo: i.tema.tipo, penalizar,
    nivelPref: Math.max(1, nivel + i.fase.nivel), azar: mulberry32(hash(`pb-semana-v1|${i.anio}|${i.semana}|${equipo}|${nivel}`)) };
}
const cache = new Map<string, Resuelto[]>();
/** Los 12 ejercicios de la semana. Para variar, evita los de la semana anterior (en su versión sin penalizar) */
export function referencia(i: InfoSemana, equipo: string, nivel: number): Resuelto[] {
  const k = `${i.anio}|${i.semana}|${equipo}|${nivel}`;
  const hit = cache.get(k); if (hit) return hit;
  const antes = generar(config(infoDesde(i.lunes - 7 * DIA), equipo, nivel)).items.map((r) => r.id);
  const items = [...generar(config(i, equipo, nivel, new Set(antes))).items].sort(ordenClase);
  cache.set(k, items);
  return items;
}

/** Versión corta: por bloque, los ejercicios que más puntúan del tema; siempre parte de la de 60 min */
export function version(items: Resuelto[], tipo: string, duracion: number): Resuelto[] {
  const n = N_POR_DURACION[duracion] ?? items.length;
  if (n >= items.length) return items;
  const q = cuotas({ tipo, duracion } as Config, n);
  const prio = (a: Resuelto, b: Resuelto) => b.puntos - a.puntos || items.indexOf(a) - items.indexOf(b);
  const elegidos = new Set<Resuelto>();
  for (const [bloque, k] of Object.entries(q)) items.filter((r) => r.base.bloque === bloque).sort(prio).slice(0, k).forEach((r) => elegidos.add(r));
  for (const r of [...items].sort(prio)) { if (elegidos.size >= n) break; elegidos.add(r); }
  return items.filter((r) => elegidos.has(r)).slice(0, n);
}

// ---------------- Adaptación al grupo, minutos, intensidad y escalera ----------------
export interface ItemSemana {
  r: Resuelto;
  /** 'motor': el motor lo adaptó (variante o sustituto); 'reemplazo': no tenía alternativa propia y entra otro del mismo bloque */
  cambio?: 'motor' | 'reemplazo';
  min: number; inicio: number; intensidad: number;
  facil?: Peldano; dificil?: Peldano;
}
export interface ClaseSemana { info: InfoSemana; equipo: string; nivel: number; duracion: number; items: ItemSemana[]; cambios: number; sinAlternativa: string[] }

const PESO_BLOQUE: Record<string, number> = { calentamiento: 0.8, core: 1, fuerza: 1.2, integracion: 0.8 };
/** Minutos enteros por ejercicio que suman la duración (reparto por bloque y mayor resto) */
export function repartirMinutos(items: Resuelto[], duracion: number): number[] {
  if (!items.length) return [];
  const w = items.map((r) => PESO_BLOQUE[r.base.bloque] ?? 1), tot = w.reduce((a, b) => a + b, 0);
  const exacto = w.map((x) => (duracion * x) / tot), mins = exacto.map(Math.floor);
  const orden = exacto.map((x, k) => ({ k, f: x - Math.floor(x) })).sort((a, b) => b.f - a.f || a.k - b.k);
  for (let j = 0, resto = duracion - mins.reduce((a, b) => a + b, 0); j < resto; j++) mins[orden[j % orden.length].k]++;
  return mins;
}

const EXIGENTE = ['presion_intraabdominal_alta', 'apoyo_manos_carga_alta', 'palanca_larga_piernas', 'carga_externa', 'monopodal_carga', 'impacto', 'inversion'];
/** Intensidad orientativa 1–5: bloque, nivel del ejercicio y si tiene algún factor de exigencia */
export function intensidad(r: Resuelto): number {
  const b = ({ calentamiento: 1, integracion: 2, core: 3, fuerza: 3 } as Record<string, number>)[r.base.bloque] ?? 2;
  return Math.max(1, Math.min(5, b + (r.base.nivel - 1) + (r.tags.some((t) => EXIGENTE.includes(t)) ? 1 : 0)));
}

/** Peldaño vecino apto para el grupo, del mismo aparato; el difícil, como mucho un nivel por encima del grupo */
export function peldano(ex: any, dir: -1 | 1, pats: any[], equipo: string, nivel: number): Peldano | undefined {
  const { peldanos, base } = escaleraDe(ex);
  for (let k = base + dir; k >= 0 && k < peldanos.length; k += dir) {
    const p = peldanos[k];
    if (p.tipo === 'ejercicio' && (p.equipo !== equipo || p.nivel > nivel + (dir > 0 ? 1 : 0))) continue;
    if (aptoPeldano(p, pats)) return p;
  }
  return undefined;
}

export interface Opciones { pats?: any[]; ctx?: Ctx; extraPrior?: string[]; extraEvitar?: string[] }
export function claseDeLaSemana(info: InfoSemana, equipo: string, nivel: number, duracion: number, o: Opciones = {}): ClaseSemana {
  const pats = o.pats || [], ctx = o.ctx || { trimestre: 2 }, tipo = info.tema.tipo, max = nivelMax(tipo, nivel);
  const base = version(referencia(info, equipo, nivel), tipo, duracion);
  const pe = patsEfectivos({ equipos: [equipo], nivel, duracion, pats, ctx, tipo, extraPrior: o.extraPrior, extraEvitar: o.extraEvitar });
  const adaptado = pats.length || o.extraEvitar?.length || o.extraPrior?.length;
  const lista: { r: Resuelto; cambio?: ItemSemana['cambio'] }[] = [];
  const sinAlternativa: string[] = [];
  if (!adaptado) base.forEach((r) => lista.push({ r }));
  else {
    // 1) Lo que el motor resuelve dentro del aparato y del nivel (igual, con variante o con su sustituto)
    const usados = new Set<string>(), pendientes: Resuelto[] = [];
    for (const r of base) {
      const ok = resolver(r.base, pe, ctx, r.variante).ok;
      if (ok && ok.base.equipo === equipo && ok.base.nivel <= max && !usados.has(ok.id)) {
        usados.add(ok.id); lista.push({ r: ok, cambio: ok.sustituidoDe || ok.variante !== r.variante ? 'motor' : undefined });
      } else pendientes.push(r);
    }
    // 2) Lo demás, por otro ejercicio seguro del mismo aparato: mismo bloque y posición parecida primero
    const ops = opcionesSeguras(pe, ctx, (ex) => ex.equipo === equipo && ex.nivel <= max);
    for (const r of pendientes) {
      const cand = ops.filter((c) => !usados.has(c.id)).sort((a, b) =>
        Number(b.base.bloque === r.base.bloque) - Number(a.base.bloque === r.base.bloque)
        || Math.abs((ORDEN_POS[a.base.posicion] ?? 9) - (ORDEN_POS[r.base.posicion] ?? 9)) - Math.abs((ORDEN_POS[b.base.posicion] ?? 9) - (ORDEN_POS[r.base.posicion] ?? 9))
        || b.puntos - a.puntos || a.key.localeCompare(b.key))[0];
      if (cand) { usados.add(cand.id); lista.push({ r: { ...cand, sustituidoDe: r.nombre }, cambio: 'reemplazo' }); }
      else sinAlternativa.push(r.nombre);
    }
    lista.sort((a, b) => ordenClase(a.r, b.r));
  }
  const mins = repartirMinutos(lista.map((x) => x.r), duracion);
  let t = 0;
  const items = lista.map((x, k): ItemSemana => {
    const it: ItemSemana = { ...x, min: mins[k], inicio: t, intensidad: intensidad(x.r),
      facil: peldano(x.r.base, -1, pe, equipo, max), dificil: peldano(x.r.base, 1, pe, equipo, max) };
    t += mins[k];
    return it;
  });
  return { info, equipo, nivel, duracion, items, cambios: items.filter((x) => x.cambio).length, sinAlternativa };
}

export const nombrePrograma = (equipo: string) => PROGRAMAS.find((p) => p.id === equipo)?.nombre || equipo;
export const tituloClase = (c: ClaseSemana) => `Semana ${c.info.semana} · ${c.info.tema.titulo} · ${nombrePrograma(c.equipo)} ${c.duracion} min`;

/** Texto para copiar o mandar por mensaje */
export function textoClase(c: ClaseSemana, nivelNombre: string, patsNombre: string): string {
  const cab = [`CLASE DE LA SEMANA · ${tituloClase(c)} · ${nivelNombre}`, `${rangoSemana(c.info)} · Tema de ${MESES[c.info.mes - 1]}: ${c.info.tema.objetivo}`,
    `Fase ${c.info.fase.nombre.toLowerCase()}: ${c.info.fase.objetivo}`, patsNombre ? `Adaptada a: ${patsNombre}` : ''].filter(Boolean);
  const filas = c.items.map((x, k) => {
    const b = x.r.base;
    return [`${k + 1}. min ${x.inicio}–${x.inicio + x.min} · ${x.r.nombre}${x.r.sustituidoDe ? ` (en lugar de ${x.r.sustituidoDe})` : ''}`,
      `   Dosis: ${b.dosis}`, b.muelles?.length ? `   Muelles: ${b.muelles.map((m: any) => `${m.n} ${m.color}`).join(' + ')}` : '',
      `   Respiración: ${b.respiracion.map((f: any) => `${f.fase} → ${f.accion}`).join('; ')}`,
      `   Claves: ${b.claves.join('; ')}`, `   Errores: ${b.errores.join('; ')}`,
      ...x.r.precauciones.map((p) => `   Precaución (${p.pat}): ${p.txt}`),
      x.facil ? `   Si cuesta: ${x.facil.nombre}` : '', x.dificil ? `   Para retar: ${x.dificil.nombre}` : ''].filter(Boolean).join('\n');
  });
  return [...cab, '', ...filas].join('\n');
}

/** Todas las semanas de un año ISO (52 o 53), para el calendario */
export function semanasDelAnio(anio: number): InfoSemana[] {
  const ene4 = Date.UTC(anio, 0, 4);
  const lunes1 = ene4 - ((new Date(ene4).getUTCDay() + 6) % 7) * DIA;
  const out: InfoSemana[] = [];
  for (let t = lunes1; ; t += 7 * DIA) { const i = infoDesde(t); if (i.anio !== anio) break; out.push(i); }
  return out;
}
