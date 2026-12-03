// Re-test de la valoración: compara dos valoraciones del mismo alumno prueba a prueba
// y calcula cuándo toca repetirla (a las 4 semanas).
import { DIAS_RETEST, GRAVEDAD, TESTS } from '../data/clase';

export interface Valoracion { nombre: string; fecha: string; iso?: string; res: Record<string, string> }
export interface Comparacion { mejora: string[]; empeora: string[]; igual: string[]; cambiaLectura: string[]; sinDato: string[] }

export const lecturaKey = (id: string) => `${id}:lectura`;

export function compararValoraciones(antes: Record<string, string>, ahora: Record<string, string>): Comparacion {
  const c: Comparacion = { mejora: [], empeora: [], igual: [], cambiaLectura: [], sinDato: [] };
  for (const t of TESTS) {
    const a = antes[t.id], b = ahora[t.id];
    if (!a || !b) { if (a) c.sinDato.push(t.id); continue; }
    const d = GRAVEDAD[b] - GRAVEDAD[a];
    if (d < 0) c.mejora.push(t.id);
    else if (d > 0) c.empeora.push(t.id);
    else c.igual.push(t.id);
    const la = antes[lecturaKey(t.id)], lb = ahora[lecturaKey(t.id)];
    if (d === 0 && b !== 'normal' && la && lb && la !== lb) c.cambiaLectura.push(t.id);
  }
  return c;
}

/** Fecha de la valoración (ISO si existe; si no, dd/mm/aaaa de toLocaleDateString('es-ES')) */
export function fechaDe(v: Valoracion): Date | null {
  if (v.iso) { const d = new Date(v.iso); return isNaN(+d) ? null : d; }
  const m = v.fecha.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
}

/** Días que faltan para el re-test (negativo si ya ha pasado la fecha) */
export function diasHastaRetest(v: Valoracion, hoy = new Date()): number | null {
  const f = fechaDe(v);
  if (!f) return null;
  const objetivo = new Date(f.getFullYear(), f.getMonth(), f.getDate() + DIAS_RETEST);
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((+objetivo - +h) / 86400000);
}

export const nAlterados = (res: Record<string, string>) => TESTS.filter((t) => res[t.id] && res[t.id] !== 'normal').length;
