import { EX, PATS, BLOQUES, exById } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { Pregunta } from '../data/rutas';
import { Caso } from '../data/casos';
import { resolver } from './rules';

/** Barajado determinista (mismo orden para la misma semilla) */
export function barajar<T>(arr: T[], semilla: string): T[] {
  let h = 2166136261;
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507); const j = Math.abs(h) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Test de músculos generado a partir del atlas */
export function preguntasMusculos(n: number, semilla: string): Pregunta[] {
  const ms = ESTRUCTURAS.filter((e) => e.tipo === 'Músculo');
  const campos: { k: string; frase: (m: string) => string; val: (x: any) => string }[] = [
    { k: 'inerv', frase: (m) => `¿Cuál es la inervación de: ${m}?`, val: (x) => x.anatomia[2][1] },
    { k: 'ins', frase: (m) => `¿Dónde se inserta: ${m}?`, val: (x) => x.anatomia[1][1] },
    { k: 'conc', frase: (m) => `¿Qué acción concéntrica tiene: ${m}?`, val: (x) => x.biomecanica[0][1] },
  ];
  const todas: Pregunta[] = [];
  for (const m of ms) for (const c of campos) {
    const correcta = c.val(m);
    const otras = [...new Set(barajar(ms.filter((x) => x.id !== m.id).map(c.val).filter((v) => v !== correcta), semilla + m.id + c.k))].slice(0, 3);
    todas.push({ q: c.frase(m.nombre), op: [correcta, ...otras], ok: 0, exp: `${m.nombre}: ${correcta}.` });
  }
  return barajar(todas, semilla).slice(0, n);
}

const patsDe = (c: Caso) => PATS.filter((p) => c.pats.includes(p.id));
export function permitido(exId: string, c: Caso): { ok: boolean; motivo: string } {
  const r = resolver(exById(exId), patsDe(c), { trimestre: c.trimestre ?? 2 });
  if (r.excl) return { ok: false, motivo: r.excl.motivos.join('. ') };
  if (r.ok!.sustituidoDe) return { ok: false, motivo: `No tal cual: se sustituye por ${r.ok!.nombre}` };
  return { ok: true, motivo: r.ok!.precauciones.length ? `Permitido con precaución: ${r.ok!.precauciones.map((p) => p.txt).join(' ')}` : 'Permitido' };
}

export function poolClase(c: Caso) {
  return EX.filter((e) => e.nivel <= c.nivel);
}

export function corregirClase(ids: string[], c: Caso) {
  const pats = patsDe(c);
  const prior = new Set(pats.flatMap((p) => p.priorizar));
  const fb: { ok: boolean; txt: string }[] = [];
  const prohibidos = ids.filter((id) => !permitido(id, c).ok);
  const seg = ids.length ? 50 * (1 - prohibidos.length / ids.length) : 0;
  fb.push(prohibidos.length ? { ok: false, txt: `No permitidos tal cual: ${prohibidos.map((i) => exById(i).nombre).join(', ')}` } : { ok: true, txt: 'Todos los ejercicios son seguros para el caso' });
  const bloques = Object.keys(BLOQUES), cubiertos = bloques.filter((b) => ids.some((i) => exById(i).bloque === b));
  fb.push({ ok: cubiertos.length === 4, txt: cubiertos.length === 4 ? 'Cubre los cuatro bloques de la clase' : `Faltan bloques: ${bloques.filter((b) => !cubiertos.includes(b)).map((b) => BLOQUES[b]).join(', ')}` });
  const conPrior = ids.filter((i) => exById(i).tags.some((t: string) => prior.has(t)));
  fb.push({ ok: conPrior.length >= 3, txt: `${conPrior.length} ejercicios trabajan las prioridades del caso (objetivo: 3 o más)` });
  const tam = ids.length >= 6 && ids.length <= 9;
  fb.push({ ok: tam, txt: tam ? `${ids.length} ejercicios: duración adecuada` : 'Elige entre 6 y 9 ejercicios' });
  const nota = Math.round(seg + 7.5 * cubiertos.length + Math.min(20, (20 * conPrior.length) / 3) * (tam ? 1 : 0.5));
  return { nota: Math.min(100, nota), fb };
}
