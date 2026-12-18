import { EX } from '../data';
import { TIPOS } from '../data/clase';
import { resolver, opcionesSeguras, efectivo, infracciones, Ctx, Resuelto, Excluido } from './rules';

export const ORDEN_POS: Record<string, number> = {
  supino: 1, decubito_lateral: 2, prono: 3, prono_long_box: 3, prono_sobre_asiento: 3,
  sentado: 4, sentado_sacro: 4, plancha: 5, cuadrupedia: 5, arrodillado: 5, de_pie: 6, de_pie_manos_en_barra: 6, de_pie_unipodal: 6,
};
export const POS_LABEL: Record<number, string> = { 1: 'Supino', 2: 'Decúbito lateral', 3: 'Prono', 4: 'Sedestación', 5: 'Cuadrupedia y plancha', 6: 'Bipedestación' };
const ORDEN_BLOQUE: Record<string, number> = { calentamiento: 0, core: 1, fuerza: 2, integracion: 3 };
export const N_POR_DURACION: Record<number, number> = { 30: 6, 45: 9, 60: 12 };
export const CUOTAS: Record<number, Record<string, number>> = {
  30: { calentamiento: 1, core: 2, fuerza: 2, integracion: 1 },
  45: { calentamiento: 2, core: 2, fuerza: 3, integracion: 2 },
  60: { calentamiento: 2, core: 3, fuerza: 4, integracion: 3 },
};

export interface Config {
  equipos: string[]; nivel: number; duracion: number; pats: any[]; ctx: Ctx;
  tipo?: string; extraPrior?: string[]; extraEvitar?: string[]; penalizar?: Set<string>;
  /** Azar con semilla (la Clase de la semana sale igual para todos); por defecto Math.random */
  azar?: () => number;
  /** Nivel que se prefiere dentro del permitido (si el tipo de clase no fija otro) */
  nivelPref?: number;
}

/** El tipo de clase y la valoración se aplican como dos “patologías” más del motor de reglas */
export function patsEfectivos(c: Config): any[] {
  const out = [...c.pats];
  const t = TIPOS.find((x) => x.id === c.tipo);
  if (t && (t.impulsar.length || t.evitar?.length))
    out.push({ id: '_tipo', nombre: `Clase ${t.nombre.toLowerCase()}`, excluir: { tags: t.evitar || [], motivo: 'No encaja con el tipo de clase' }, precaucion: [], priorizar: t.impulsar, sustituciones: {}, limites: {} });
  if (c.extraPrior?.length || c.extraEvitar?.length)
    out.push({ id: '_valoracion', nombre: 'Valoración', excluir: { tags: c.extraEvitar || [], motivo: 'Resultado de la valoración' }, precaucion: [], priorizar: c.extraPrior || [], sustituciones: {}, limites: {} });
  return out;
}
const nivelMax = (c: Config) => Math.min(c.nivel, TIPOS.find((x) => x.id === c.tipo)?.nivelMax ?? 3);
export function cuotas(c: Config, n: number) {
  const rel = TIPOS.find((x) => x.id === c.tipo)?.cuotas;
  if (!rel) return CUOTAS[c.duracion] || CUOTAS[45];
  const tot = Object.values(rel).reduce((a, b) => a + b, 0);
  return Object.fromEntries(Object.entries(rel).map(([k, v]) => [k, Math.max(1, Math.round((n * v) / tot))]));
}
export interface Sesion { items: Resuelto[]; excluidos: Excluido[]; disponibles: number }

export const posDe = (r: Resuelto) => ORDEN_POS[r.base.posicion] ?? 9;
export const ordenar = (items: Resuelto[]) =>
  [...items].sort((a, b) => posDe(a) - posDe(b) || ORDEN_BLOQUE[a.base.bloque] - ORDEN_BLOQUE[b.base.bloque]);

export function generar(c: Config): Sesion {
  const filtro = (ex: any) => c.equipos.includes(ex.equipo) && ex.nivel <= nivelMax(c);
  const pool = EX.filter(filtro);
  const pats = patsEfectivos(c), tipo = TIPOS.find((x) => x.id === c.tipo);
  const oks: Resuelto[] = [], excluidos: Excluido[] = [];
  const vistos = new Set<string>();
  for (const ex of pool) {
    const r = resolver(ex, pats, c.ctx);
    if (r.excl) { excluidos.push(r.excl); continue; }
    const ok = r.ok!;
    if (!filtro(ok.base) || vistos.has(ok.id)) {
      if (ok.sustituidoDe) { const e = efectivo(ex); excluidos.push({ ex, motivos: infracciones(e.tags, e.params, pats), sugerencia: `${ok.nombre} (ya incluido en la clase)` }); }
      continue;
    }
    vistos.add(ok.id); oks.push(ok);
  }
  const n = N_POR_DURACION[c.duracion] ?? 9;
  const azar = c.azar ?? Math.random;
  const ranking = oks.map((o) => ({ o, s: o.puntos + azar() * 0.9 + (o.base.nivel === (tipo?.nivelPref ?? c.nivelPref ?? c.nivel) ? 0.3 + (tipo?.nivelPref ? 0.6 : 0) : 0)
      - (tipo?.preferirAparatos && o.base.equipo === 'mat' ? 1.5 : 0) - (c.penalizar?.has(o.id) ? 3 : 0) }))
    .sort((a, b) => b.s - a.s).map((x) => x.o);
  // Selección voraz: respeta la cuota de cada bloque y reparte entre aparatos
  const base = new Map(ranking.map((o, i) => [o, ranking.length - i]));
  const elegidos: Resuelto[] = [];
  const porEquipo: Record<string, number> = {};
  const tomar = (cands: Resuelto[]) => {
    const libres = cands.filter((o) => !elegidos.includes(o));
    if (!libres.length) return false;
    const mejor = libres.reduce((m, o) => (base.get(o)! - 10 * (porEquipo[o.base.equipo] || 0) > base.get(m)! - 10 * (porEquipo[m.base.equipo] || 0) ? o : m));
    elegidos.push(mejor); porEquipo[mejor.base.equipo] = (porEquipo[mejor.base.equipo] || 0) + 1;
    return true;
  };
  // Tipos con mínimo de un tag (Sculpt: pesas): dentro de cada bloque se prefiere el tag hasta llegar al mínimo
  const ex = tipo?.exigir, minimo = ex ? Math.round(n * ex.fraccion) : 0;
  const conTag = () => (ex ? elegidos.filter((o) => o.tags.includes(ex.tag)).length : 0);
  for (const [bloque, q] of Object.entries(cuotas(c, n)))
    for (let i = 0; i < q; i++) {
      const delBloque = ranking.filter((o) => o.base.bloque === bloque);
      if (ex && conTag() < minimo && tomar(delBloque.filter((o) => o.tags.includes(ex.tag)))) continue;
      tomar(delBloque);
    }
  while (elegidos.length < n && tomar(ranking));
  return { items: ordenar(elegidos), excluidos, disponibles: oks.length };
}

/** 1 si la opción está en la lista de sustitutos del ejercicio original (o del actual) */
export const esRecomendado = (actual: Resuelto, o: Resuelto) =>
  Number(((actual.base.sustitutos || []) as string[]).includes(o.id) || (o.id === actual.id && !!o.variante));

export function alternativas(actual: Resuelto, sesion: Resuelto[], c: Config): Resuelto[] {
  const usados = new Set(sesion.map((s) => s.id));
  const filtro = (ex: any) => c.equipos.includes(ex.equipo) && ex.nivel <= nivelMax(c);
  return opcionesSeguras(patsEfectivos(c), c.ctx, filtro).filter((o) =>
    o.key !== actual.key && (o.id === actual.id || !usados.has(o.id)))
    .sort((a, b) => esRecomendado(actual, b) - esRecomendado(actual, a) || Number(b.base.bloque === actual.base.bloque) - Number(a.base.bloque === actual.base.bloque) || b.puntos - a.puntos);
}

/** Plan semanal: genera cada día penalizando lo ya usado para variar */
export function planSemanal(c: Config, dias: { dia: string; tipo: string }[]) {
  const usados = new Set<string>();
  return dias.map((d) => {
    const s = generar({ ...c, tipo: d.tipo, penalizar: new Set(usados) });
    s.items.forEach((i) => usados.add(i.id));
    return { ...d, sesion: s };
  });
}
