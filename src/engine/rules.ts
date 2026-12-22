import { EX, TAGS, exById } from '../data';

export interface Ctx { trimestre: number }
export interface Precaucion { pat: string; txt: string }
export interface Resuelto {
  key: string; base: any; id: string; nombre: string; tags: string[]; params: any;
  variante?: string; sustituidoDe?: string; precauciones: Precaucion[]; puntos: number;
}
export interface Excluido { ex: any; motivos: string[]; sugerencia?: string }

export function efectivo(ex: any, varId?: string) {
  const v = varId ? (ex.variantes || []).find((x: any) => x.id === varId) : null;
  let tags: string[] = [...ex.tags];
  if (v) {
    tags = tags.filter((t) => !(v.elimina_tags || []).includes(t));
    for (const t of v.anade_tags || []) if (!tags.includes(t)) tags.push(t);
  }
  const params = { ...(ex.biomecanica || {}), ...((v && v.parametros) || {}) };
  const nombre = v ? `${ex.nombre} (${v.descripcion.charAt(0).toLowerCase()}${v.descripcion.slice(1)})` : ex.nombre;
  return { tags, params, nombre };
}

const flexRodilla = (p: any) => Math.max(p.flexion_rodilla_inicial_deg ?? 0, p.flexion_rodilla_deg ?? 0);

export function infracciones(tags: string[], params: any, pats: any[]): string[] {
  const out: string[] = [];
  for (const p of pats) {
    for (const t of p.excluir.tags) if (tags.includes(t)) out.push(`${p.nombre}: ${TAGS[t] || t}`);
    const lim = p.limites?.flexion_rodilla_max_cadena_cerrada_deg;
    if (lim && tags.includes('cadena_cerrada_mmii') && flexRodilla(params) > lim)
      out.push(`${p.nombre}: flexión de rodilla de ${flexRodilla(params)}° (máximo ${lim}°)`);
    // Límite de flexión de cadera por ángulo (aproximado). Si el tag ya lo excluye, no se repite el motivo.
    const limC = p.limites?.flexion_cadera_max_deg, cad = params.flexion_cadera_max_deg;
    if (limC && cad != null && cad > limC && !(tags.includes('flexion_cadera_profunda') && p.excluir.tags.includes('flexion_cadera_profunda')))
      out.push(`${p.nombre}: flexión de cadera de unos ${cad}° (máximo ${limC}°)`);
    // Tumbarse con la espalda sobre el arco extiende la columna aunque el gesto sea otro (Toe taps, Hundred en Spine Corrector)
    if (params.espalda_sobre_arco && p.excluir.tags.includes('extension_espinal') && !tags.includes('extension_espinal'))
      out.push(`${p.nombre}: espalda sobre el arco (extiende la columna)`);
  }
  return out;
}

export function precauciones(tags: string[], pats: any[], ctx: Ctx): Precaucion[] {
  const out: Precaucion[] = [];
  for (const p of pats) for (const pr of p.precaucion) {
    if (!pr.tags.some((t: string) => tags.includes(t))) continue;
    if (pr.condicion === 'trimestre >= 2' && ctx.trimestre < 2) continue;
    out.push({ pat: p.nombre, txt: pr.modificacion });
  }
  return out;
}

const puntos = (tags: string[], pats: any[]) => pats.reduce((s, p) => s + p.priorizar.filter((t: string) => tags.includes(t)).length, 0);

function hacer(ex: any, varId: string | undefined, pats: any[], ctx: Ctx, de?: string): Resuelto {
  const e = efectivo(ex, varId);
  return { key: ex.id + (varId ? ':' + varId : ''), base: ex, id: ex.id, nombre: e.nombre, tags: e.tags, params: e.params,
    variante: varId, sustituidoDe: de, puntos: puntos(e.tags, pats),
    precauciones: precauciones(e.params.espalda_sobre_arco ? [...e.tags, 'extension_espinal'] : e.tags, pats, ctx) };
}

export function resolver(ex: any, pats: any[], ctx: Ctx, varId?: string): { ok?: Resuelto; excl?: Excluido } {
  const e = efectivo(ex, varId);
  const inf = infracciones(e.tags, e.params, pats);
  if (!inf.length) return { ok: hacer(ex, varId, pats, ctx) };
  let sugerencia: string | undefined;
  for (const p of pats) {
    const s = p.sustituciones?.[ex.id];
    if (!s) continue;
    if (s.alternativa_libre) { sugerencia = s.alternativa_libre; continue; }
    if (s.tipo === 'variante') {
      const c = efectivo(ex, s.por);
      if (!infracciones(c.tags, c.params, pats).length) return { ok: hacer(ex, s.por, pats, ctx, ex.nombre) };
    } else {
      const otro = exById(s.por);
      if (otro && !infracciones(efectivo(otro).tags, efectivo(otro).params, pats).length) return { ok: hacer(otro, undefined, pats, ctx, ex.nombre) };
    }
  }
  // Antes de cambiar de ejercicio, probar sus propias variantes: si una quita el riesgo, se adapta el mismo ejercicio
  for (const v of ex.variantes || []) {
    if (v.id === varId) continue;
    const c = efectivo(ex, v.id);
    if (!infracciones(c.tags, c.params, pats).length) return { ok: hacer(ex, v.id, pats, ctx, ex.nombre) };
  }
  for (const sid of ex.sustitutos || []) {
    const otro = exById(sid);
    if (otro && !infracciones(efectivo(otro).tags, efectivo(otro).params, pats).length) return { ok: hacer(otro, undefined, pats, ctx, ex.nombre) };
  }
  return { excl: { ex, motivos: inf, sugerencia } };
}

/** Todas las opciones seguras (ejercicios base y variantes) para un conjunto de patologías */
export function opcionesSeguras(pats: any[], ctx: Ctx, filtro: (ex: any) => boolean = () => true): Resuelto[] {
  const out: Resuelto[] = [];
  for (const ex of EX.filter(filtro)) {
    for (const v of [undefined, ...(ex.variantes || []).map((x: any) => x.id)]) {
      const e = efectivo(ex, v);
      if (!infracciones(e.tags, e.params, pats).length) out.push(hacer(ex, v, pats, ctx));
    }
  }
  return out;
}

export type Estado = 'seguro' | 'precaucion' | 'sustituido' | 'excluido';
export function estadoDe(ex: any, pats: any[], ctx: Ctx): { estado: Estado; r: ReturnType<typeof resolver> } {
  const r = resolver(ex, pats, ctx);
  if (r.excl) return { estado: 'excluido', r };
  if (r.ok!.sustituidoDe) return { estado: 'sustituido', r };
  if (r.ok!.precauciones.length) return { estado: 'precaucion', r };
  return { estado: 'seguro', r };
}
