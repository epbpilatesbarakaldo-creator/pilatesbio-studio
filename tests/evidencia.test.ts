// Evidencia: toda patología y toda articulación del atlas tienen al menos una referencia,
// cada clave existe en REFS, los PMID son numéricos y no hay PMID repetidos con datos distintos.
import { PATS } from '../src/data';
import { ESTRUCTURAS } from '../src/data/anatomy';
import { REFS, EVIDENCIA_PAT, EVIDENCIA_ART, refsDe } from '../src/data/evidencia';
import { fichaPorId } from '../src/engine/tutorIA';
import { ESCAPES, REFS_REGLAS } from '../src/engine/escapes';
import { DIRECCIONES, REFS_PRACTICA } from '../src/data/sahrmann';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

for (const [k, r] of Object.entries(REFS)) {
  if (!/^\d{6,9}$/.test(r.pmid)) fallo('PMID no numérico', k, r.pmid);
  if (!r.autor || !r.titulo || !r.revista || !r.tipo || r.ano < 1990 || r.ano > 2026) fallo('INCOMPLETA', k);
  if (r.doi && !/^10\.\d{4,9}\//.test(r.doi)) fallo('DOI mal formado', k, r.doi);
}
const porPmid = new Map<string, string>();
for (const [k, r] of Object.entries(REFS)) {
  if (porPmid.has(r.pmid)) fallo('PMID repetido', r.pmid, porPmid.get(r.pmid), k);
  porPmid.set(r.pmid, k);
}

for (const p of PATS) {
  const ids = EVIDENCIA_PAT[p.id];
  if (!ids?.length) fallo('PATOLOGÍA sin evidencia', p.id);
  else for (const k of ids) if (!REFS[k]) fallo('CLAVE inexistente', p.id, k);
}
for (const k of Object.keys(EVIDENCIA_PAT)) if (!PATS.some((p) => p.id === k)) fallo('PATOLOGÍA desconocida en evidencia', k);

const arts = ESTRUCTURAS.filter((e) => e.tipo !== 'Músculo');
for (const a of arts) {
  const ids = EVIDENCIA_ART[a.id];
  if (!ids?.length) fallo('ARTICULACIÓN sin evidencia', a.id);
  else for (const k of ids) if (!REFS[k]) fallo('CLAVE inexistente', a.id, k);
}
for (const k of Object.keys(EVIDENCIA_ART)) if (!arts.some((a) => a.id === k)) fallo('ARTICULACIÓN desconocida en evidencia', k);

// El tutor IA recibe las referencias en las fichas
const p0 = PATS[0];
if (!fichaPorId(p0.id)?.includes(`PMID ${refsDe(EVIDENCIA_PAT[p0.id])[0].pmid}`)) fallo('La ficha de patología del tutor no incluye la evidencia');
if (!fichaPorId(arts[0].id)?.includes('PMID')) fallo('La ficha de articulación del tutor no incluye la evidencia');

const usadas = new Set([...Object.values(EVIDENCIA_PAT), ...Object.values(EVIDENCIA_ART), ...ESCAPES.map((x) => x.refs || []), REFS_REGLAS, ...DIRECCIONES.map((d) => d.refs), REFS_PRACTICA].flat());
const sinUso = Object.keys(REFS).filter((k) => !usadas.has(k));
console.log('referencias', Object.keys(REFS).length, '· patologías', PATS.length, '· articulaciones', arts.length, '· sin usar', sinUso.join(', ') || 0, '· problemas', mal);
if (mal) process.exit(1);
