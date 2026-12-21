// Ejercicios para casa: 3 o 4 ejercicios de suelo, sin material y de nivel básico, que el motor deja hacer
// sin precauciones para las patologías del alumno (sin supervisión no se manda nada que pida vigilancia).
// El enlace del QR lleva solo los ids de los ejercicios y el límite de dolor: ningún dato personal.
import { EX, exById } from '../data';
import { efectivo, opcionesSeguras, resolver, type Ctx, type Resuelto } from './rules';
import CODIGOS_JSON from '../data/casa_codigos.json';

export const URL_CASA = 'https://estudiopilatesbarakaldo.es/app-pilates/casa.html';
export const N_CASA = 4;
const ORDEN = ['calentamiento', 'core', 'fuerza', 'integracion'];

/** Suelo, sin muelles ni accesorios (ni pelota ni pica), nivel básico */
export const aptoCasa = (ex: any) => ex?.equipo === 'mat' && ex.fisica === 'gravedad' && ex.nivel === 1 && !String(ex.id).startsWith('acc_');
export const EX_CASA = EX.filter(aptoCasa);

/** Todas las opciones para casa, una por ejercicio (la versión base si vale), las que más ayudan primero */
export function opcionesCasa(pats: any[], ctx: Ctx): Resuelto[] {
  const porId = new Map<string, Resuelto>();
  for (const r of opcionesSeguras(pats, ctx, aptoCasa)) {
    if (r.precauciones.length) continue;
    const prev = porId.get(r.id);
    if (!prev || (prev.variante && !r.variante)) porId.set(r.id, r);
  }
  const fund = (r: Resuelto) => Number(r.id.startsWith('fund_'));
  return [...porId.values()].sort((a, b) => b.puntos - a.puntos || fund(b) - fund(a) || a.id.localeCompare(b.id));
}

/** Propuesta: primero lo que la patología pide para casa (p. ej. suelo pélvico a diario en el posparto), después uno de cada
 *  bloque (movilidad, centro, fuerza, integración) y se completa con los mejores */
export function propuestaCasa(pats: any[], ctx: Ctx, n = N_CASA, saltar: string[] = []): Resuelto[] {
  const todas = opcionesCasa(pats, ctx);
  const ops = todas.filter((r) => !saltar.includes(r.id)).length >= n ? todas.filter((r) => !saltar.includes(r.id)) : todas;
  const out: Resuelto[] = [];
  for (const id of new Set<string>(pats.flatMap((p) => p?.casa_primero || []))) { const r = ops.find((o) => o.id === id); if (r && out.length < n) out.push(r); }
  for (const b of ORDEN) { if (out.some((o) => o.base.bloque === b)) continue; const r = ops.find((o) => o.base.bloque === b && !out.includes(o)); if (r && out.length < n) out.push(r); }
  for (const r of ops) { if (out.length >= n) break; if (!out.includes(r)) out.push(r); }
  return out.sort((a, b) => ORDEN.indexOf(a.base.bloque) - ORDEN.indexOf(b.base.bloque));
}

/** Otro ejercicio para el mismo hueco: del mismo bloque si lo hay */
export function cambiarCasa(actual: Resuelto, elegidos: Resuelto[], pats: any[], ctx: Ctx): Resuelto | undefined {
  const usados = new Set(elegidos.map((r) => r.id));
  const ops = opcionesCasa(pats, ctx).filter((r) => !usados.has(r.id));
  return ops.find((r) => r.base.bloque === actual.base.bloque) || ops[0];
}

export type ItemCasa = { id: string; variante?: string };
/** Vuelve a pasar por el motor una lista guardada: lo que ya no sea apto (o pida precaución) se cae */
export function resolverCasa(items: ItemCasa[], pats: any[], ctx: Ctx): Resuelto[] {
  return items.map((i) => { const ex = exById(i.id); const r = ex && aptoCasa(ex) ? resolver(ex, pats, ctx, i.variante).ok : undefined;
    return r && aptoCasa(r.base) && !r.precauciones.length ? r : undefined; }).filter(Boolean) as Resuelto[];
}

// Códigos cortos para que el QR sea pequeño y fácil de leer: posición en CODIGOS (lista que solo crece:
// los ejercicios nuevos se añaden al final, nunca se reordena) y, tras un punto, el número de variante.
export const CODIGOS: string[] = CODIGOS_JSON as string[];
const codigo = (i: ItemCasa) => {
  const n = CODIGOS.indexOf(i.id); if (n < 0) return undefined;
  const k = i.variante ? (exById(i.id)?.variantes || []).findIndex((v: any) => v.id === i.variante) + 1 : 0;
  return k > 0 ? `${n}.${k}` : String(n);
};
export const enlaceCasa = (items: ItemCasa[], limite: number) =>
  `${URL_CASA}#e=${items.map(codigo).filter(Boolean).join(',')}&l=${limite}`;

/** Lee el enlace (lo usa también casa.html): solo ids conocidos, como mucho 8 */
export function leerEnlaceCasa(hash: string): { items: ItemCasa[]; limite?: number } {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  const items: ItemCasa[] = [];
  for (const c of (p.get('e') || '').split(',').slice(0, 8)) {
    const m = /^(\d{1,4})(?:\.(\d{1,2}))?$/.exec(c.trim()); if (!m) continue;
    const id = CODIGOS[Number(m[1])]; if (!id) continue;
    const v = m[2] ? (exById(id)?.variantes || [])[Number(m[2]) - 1]?.id : undefined;
    items.push({ id, variante: v });
  }
  const l = Number(p.get('l')); return { items, limite: Number.isInteger(l) && l > 0 && l <= 10 ? l : undefined };
}

export const nombreCasa = (i: ItemCasa) => { const ex = exById(i.id); return ex ? efectivo(ex, i.variante).nombre : i.id; };
