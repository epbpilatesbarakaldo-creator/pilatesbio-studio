// Escaleras de progresión: cada ejercicio, ordenado de más fácil a más difícil, con
// ejercicios del mismo patrón de columna, sus variantes y los ajustes de "Cómo modificarlo".
// Regla: una escalera nunca cambia la dirección del movimiento espinal (igual que los sustitutos).
import { EQUIPOS, EX, exById } from '../data';
import { modificaciones } from './modificar';
import { faseDe, type Fase } from './escapes';
import { efectivo, infracciones } from './rules';

export type Patron = 'extension' | 'flexion' | 'movilidad' | 'rotacion' | 'lateral' | 'neutro';
export function patron(e: any): Patron {
  const t = new Set<string>(e.tags);
  const ext = t.has('extension_espinal');
  const flx = ['flexion_espinal', 'flexion_espinal_cargada', 'rodar_columna', 'flexion_rotacion'].some((x) => t.has(x));
  if (ext && flx) return 'movilidad';
  if (ext) return 'extension';
  if (flx) return 'flexion';
  if (t.has('rotacion_espinal')) return 'rotacion';
  if (t.has('inclinacion_lateral')) return 'lateral';
  return 'neutro';
}

/** Factores que suben la exigencia o el riesgo (los mismos que usa el cálculo de sustitutos) */
export const CARGA = ['flexion_espinal_cargada', 'flexion_rotacion', 'inversion', 'rodar_columna', 'apoyo_manos_carga_alta', 'presion_intraabdominal_alta',
  'flexion_rodilla_profunda_carga', 'monopodal_carga', 'overhead', 'cabeza_elevada', 'palanca_larga_piernas', 'impacto', 'carga_tobillo', 'flexion_cadera_profunda', 'carga_externa'];
const CORTO: Record<string, string> = {
  flexion_espinal_cargada: 'flexión de tronco cargada', flexion_rotacion: 'flexión con rotación', inversion: 'inversión', rodar_columna: 'rodar sobre la columna',
  apoyo_manos_carga_alta: 'plancha sobre las manos', apoyo_manos_carga_parcial: 'apoyo parcial de manos', presion_intraabdominal_alta: 'presión abdominal alta',
  flexion_rodilla_profunda_carga: 'rodilla profunda en carga', monopodal_carga: 'apoyo a una pierna', overhead: 'brazos por encima de la cabeza',
  cabeza_elevada: 'cabeza elevada', palanca_larga_piernas: 'palanca larga de piernas', impacto: 'saltos', carga_tobillo: 'carga en el tobillo',
  flexion_cadera_profunda: 'flexión de cadera profunda', rodillas_apoyo: 'apoyo en rodillas', asimetrico: 'trabajo a un lado', carga_externa: 'pesas o tobilleras',
};
const carga = (e: any) => new Set<string>(e.tags.filter((t: string) => CARGA.includes(t)));

function sim(a: any, b: any) {
  const ma = new Set<string>(a.movimientos), en = new Set<string>(a.enfoque.map((x: string) => x.toLowerCase()));
  return 2 * +(a.bloque === b.bloque) + 1.2 * +(a.equipo === b.equipo) + 0.6 * +(a.posicion === b.posicion)
    + 1.2 * b.enfoque.filter((x: string) => en.has(x.toLowerCase())).length
    + 1 * b.movimientos.filter((m: string) => ma.has(m) && !m.startsWith('estab')).length
    + 0.4 * b.tags.filter((t: string) => a.tags.includes(t) && !CARGA.includes(t)).length;
}
const comparteGesto = (a: any, b: any) => b.movimientos.some((m: string) => !m.startsWith('estab') && a.movimientos.includes(m));
/** Gesto principal: primer movimiento que no es de estabilización */
const prim = (e: any): string | undefined => e.movimientos.find((m: string) => !m.startsWith('estab'));

/** Qué cambia de a → b, en palabras */
export function queCambia(a: any, b: any): string {
  const ta = new Set<string>(a.tags), tb = new Set<string>(b.tags);
  const mas = Object.keys(CORTO).filter((t) => tb.has(t) && !ta.has(t)).map((t) => CORTO[t]);
  const menos = Object.keys(CORTO).filter((t) => ta.has(t) && !tb.has(t)).map((t) => CORTO[t]);
  const p: string[] = [];
  if (b.equipo !== a.equipo) p.push(`en ${EQUIPOS[b.equipo]}`);
  if (menos.length) p.push(`sin ${menos.slice(0, 2).join(' ni ')}`);
  if (mas.length) p.push(`añade ${mas.slice(0, 2).join(' y ')}`);
  if (!p.length) p.push(b.nivel !== a.nivel ? (b.nivel > a.nivel ? 'más control y coordinación' : 'más sencillo de coordinar') : 'mismo gesto con otra posición');
  return p.join(' · ');
}

export interface Peldano {
  tipo: 'ejercicio' | 'variante' | 'ajuste' | 'base';
  id: string; variante?: string; nombre: string; nivel: number; equipo: string;
  cambia: string; fase?: Fase; quita?: string[];
}
export interface Escalera { peldanos: Peldano[]; base: number }

const ORDEN_FASE: Fase[] = ['rango', 'palanca', 'apoyo', 'resistencia'];
const porFase = (a: { fase?: Fase }, b: { fase?: Fase }) => ORDEN_FASE.indexOf(a.fase!) - ORDEN_FASE.indexOf(b.fase!);

const cache = new Map<string, Escalera>();
export function escaleraDe(ex: any): Escalera {
  const hit = cache.get(ex.id);
  if (hit) return hit;
  const p = patron(ex), ca = carga(ex);
  const P = (o: any, cambia: string): Peldano => ({ tipo: 'ejercicio', id: o.id, nombre: o.nombre, nivel: o.nivel, equipo: o.equipo, cambia });

  // Más fáciles: mismo patrón y mismo gesto principal, con un subconjunto de la carga (y menos carga o menos nivel).
  // Si no hay, los sustitutos curados (mismo patrón o neutro, menos riesgo).
  const pr = prim(ex);
  const subset = (o: any) => [...carga(o)].every((t) => ca.has(t));
  const superset = (o: any) => [...ca].every((t) => carga(o).has(t));
  const orden = (a: any, b: any) => +(b.equipo === ex.equipo) - +(a.equipo === ex.equipo) || sim(ex, b) - sim(ex, a);
  let faciles: any[] = EX.filter((o) => o.id !== ex.id && patron(o) === p && pr && o.movimientos.includes(pr) && o.nivel <= ex.nivel && subset(o)
    && (o.nivel < ex.nivel || carga(o).size < ca.size)).sort(orden).slice(0, 2);
  if (!faciles.length) faciles = (ex.sustitutos || []).map(exById).filter((o: any) => o && o.nivel <= ex.nivel).slice(0, 2);
  // Más difíciles: mismo patrón y gesto principal, conserva toda la carga del ejercicio y añade más o sube de nivel (como mucho uno)
  const dificiles = EX.filter((o) => o.id !== ex.id && patron(o) === p && pr && o.movimientos.includes(pr) && o.nivel >= ex.nivel && o.nivel <= ex.nivel + 1
    && superset(o) && (o.nivel > ex.nivel || carga(o).size > ca.size)).sort(orden).slice(0, 3);

  const mods = modificaciones(ex).map((m) => ({ ...m, fase: faseDe(m.variable) })).filter((m) => m.fase && m.fase !== 'ritmo');
  const variantes = (ex.variantes || []).filter((v: any) => (v.elimina_tags || []).length || v.parametros);

  const abajo: Peldano[] = [
    ...faciles.sort((a, b) => a.nivel - b.nivel || carga(a).size - carga(b).size).map((o: any) => P(o, queCambia(ex, o))),
    ...variantes.slice(0, 2).map((v: any): Peldano => ({ tipo: 'variante', id: ex.id, variante: v.id, nombre: v.descripcion, nivel: ex.nivel, equipo: ex.equipo,
      cambia: v.elimina_tags?.length ? `sin ${v.elimina_tags.map((t: string) => CORTO[t] || t).slice(0, 2).join(' ni ')}` : 'rango más corto', quita: v.elimina_tags })),
    ...mods.sort(porFase).slice(0, 2).reverse().map((m): Peldano => ({ tipo: 'ajuste', id: ex.id, nombre: m.facil, nivel: ex.nivel, equipo: ex.equipo, cambia: m.variable, fase: m.fase, quita: m.quita })),
  ];
  const arriba: Peldano[] = [
    ...mods.sort(porFase).slice(0, 2).map((m): Peldano => ({ tipo: 'ajuste', id: ex.id, nombre: m.dificil, nivel: ex.nivel, equipo: ex.equipo, cambia: m.variable, fase: m.fase })),
    ...dificiles.sort((a, b) => a.nivel - b.nivel || carga(a).size - carga(b).size).map((o) => P(o, queCambia(ex, o))),
  ];
  const peldanos = [...abajo, { tipo: 'base', id: ex.id, nombre: ex.nombre, nivel: ex.nivel, equipo: ex.equipo, cambia: 'Ejercicio de referencia' } as Peldano, ...arriba];
  const r = { peldanos, base: abajo.length };
  cache.set(ex.id, r);
  return r;
}

/** ¿Es apto el peldaño para estas patologías? (ajustes: aptos si su versión fácil quita el riesgo de la base) */
export function aptoPeldano(pl: Peldano, pats: any[]): boolean {
  if (!pats.length) return true;
  const ex = exById(pl.id);
  const e = efectivo(ex, pl.variante);
  if (pl.tipo !== 'ajuste') return !infracciones(e.tags, e.params, pats).length;
  const tags = e.tags.filter((t: string) => !(pl.quita || []).includes(t));
  return !infracciones(tags, e.params, pats).length;
}

/** Peldaño vecino (para el modo directo): -1 más fácil, +1 más difícil, saltando los no aptos */
export function vecino(ex: any, dir: -1 | 1, pats: any[] = []): Peldano | undefined {
  const { peldanos, base } = escaleraDe(ex);
  for (let i = base + dir; i >= 0 && i < peldanos.length; i += dir) if (aptoPeldano(peldanos[i], pats)) return peldanos[i];
  return undefined;
}

const GRUPO: Record<string, string> = { supino: 'tumbado', prono: 'tumbado', decubito_lateral: 'tumbado', prono_long_box: 'tumbado', prono_sobre_asiento: 'tumbado',
  sentado: 'sentado', sentado_sacro: 'sentado', de_pie: 'de_pie', de_pie_unipodal: 'de_pie', de_pie_manos_en_barra: 'de_pie', plancha: 'apoyos', cuadrupedia: 'apoyos', arrodillado: 'apoyos' };
/** Equivalentes en otros aparatos: mismo patrón de columna, mismo gesto principal y misma familia de posición */
const cacheEq = new Map<string, { eq: string; o: any; score: number }[]>();
export function equivalentes(ex: any) {
  const hit = cacheEq.get(ex.id);
  if (hit) return hit;
  const p = patron(ex), out: { eq: string; o: any; score: number }[] = [];
  for (const eq of Object.keys(EQUIPOS)) {
    if (eq === ex.equipo) continue;
    const cands: { o: any; s: number }[] = [];
    for (const o of EX) {
      const po = prim(o), pe = prim(ex);
      if (o.equipo !== eq || patron(o) !== p || Math.abs(o.nivel - ex.nivel) > 1 || !pe || !po || !o.movimientos.includes(pe) || !ex.movimientos.includes(po) || GRUPO[o.posicion] !== GRUPO[ex.posicion]) continue;
      const s = sim(ex, o) - 0.5 * Math.abs(o.nivel - ex.nivel)
        + 2 * ['cadena_cerrada_mmii', 'monopodal_carga', 'apoyo_manos_carga_alta', 'prono', 'decubito_lateral'].filter((t) => o.tags.includes(t) && ex.tags.includes(t)).length;
      if (s >= 3) cands.push({ o, s });
    }
    cands.sort((a, b) => b.s - a.s);
    // la mejor opción y, si se parece casi igual, una segunda (útil cuando el aparato está ocupado)
    cands.slice(0, 2).forEach((c, i) => { if (i === 0 || (c.s >= 5 && cands[0].s - c.s <= 1.5)) out.push({ eq, o: c.o, score: c.s }); });
  }
  const r = out.sort((a, b) => b.score - a.score);
  cacheEq.set(ex.id, r);
  return r;
}
