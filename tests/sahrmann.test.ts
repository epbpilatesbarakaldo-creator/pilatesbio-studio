// Flexibilidad relativa en la clase: las direcciones apuntan a escapes, patologías y referencias que existen;
// la práctica está bien formada y el caso de clase coincide con lo que detecta el motor de escapes.
import { PATS, exById } from '../src/data';
import { REFS } from '../src/data/evidencia';
import { ESCAPES, escapesDe } from '../src/engine/escapes';
import { CASO_CLASE, DIRECCIONES, DIRECCION_PAT, PRACTICA_FRASES, PREGUNTAS_CORREGIR, REFS_PRACTICA, direccionesDe } from '../src/data/sahrmann';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

if (PREGUNTAS_CORREGIR.length !== 5) fallo('PREGUNTAS antes de corregir: deben ser 5');
const ids = new Set<string>();
for (const d of DIRECCIONES) {
  if (ids.has(d.id)) fallo('DIRECCIÓN repetida', d.id);
  ids.add(d.id);
  if (!d.resumen || !d.vigila || !d.clase || !d.pags) fallo('DIRECCIÓN incompleta', d.id);
  for (const e of d.escapes) if (!ESCAPES.some((x) => x.id === e)) fallo('ESCAPE inexistente', d.id, e);
  for (const r of d.refs) if (!REFS[r]) fallo('REF inexistente', d.id, r);
}
for (const [p, v] of Object.entries(DIRECCION_PAT)) {
  if (!PATS.some((x) => x.id === p)) fallo('PATOLOGÍA inexistente', p);
  for (const d of v.dirs) if (!ids.has(d)) fallo('DIRECCIÓN inexistente', p, d);
}
if (direccionesDe(['hernia_lumbar']).map((d) => d.id).join() !== 'flexion,rotacion') fallo('direccionesDe(hernia)');
if (direccionesDe(['embarazo']).length) fallo('direccionesDe sin dirección debería estar vacío');

for (const q of PRACTICA_FRASES) {
  if (q.op.length !== 3 || q.ok < 0 || q.ok > 2 || !q.exp || !q.fijas) fallo('FRASE mal formada', q.q);
}
for (const r of REFS_PRACTICA) if (!REFS[r]) fallo('REF de práctica inexistente', r);

const usados = new Set<string>();
for (const it of CASO_CLASE.items) {
  const ex = exById(it.ex);
  if (!ex) { fallo('CASO: ejercicio inexistente', it.ex); continue; }
  if (!escapesDe(ex).some((e) => e.id === it.escape)) fallo('CASO: el motor no detecta ese escape', it.ex, it.escape, escapesDe(ex).map((e) => e.id));
  if (usados.has(it.escape)) fallo('CASO: escape repetido (las opciones serían ambiguas)', it.escape);
  usados.add(it.escape);
}

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log(`Sahrmann: ${DIRECCIONES.length} direcciones en ${Object.keys(DIRECCION_PAT).length} patologías, ${PRACTICA_FRASES.length} frases y caso de ${CASO_CLASE.items.length} ejercicios OK`);
