// Escapes: cada escape usa un punto óseo y referencias que existen, aparece en varios ejercicios,
// toda variable de "Cómo modificarlo" tiene fase en la escalera y cada escalera tiene al menos 2 pasos.
import { EX, exById } from '../src/data';
import { PUNTOS } from '../src/data/clase';
import { REFS } from '../src/data/evidencia';
import { ESCAPES, REFS_REGLAS, escalera, escapesDe, faseDe } from '../src/engine/escapes';
import { modificaciones } from '../src/engine/modificar';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

const uso = new Map<string, number>();
let con = 0;
for (const e of EX) {
  const es = escapesDe(e);
  if (es.length) con++;
  for (const x of es) {
    uso.set(x.id, (uso.get(x.id) || 0) + 1);
    const pasos = escalera(e, x);
    if (pasos.length < 2) fallo('ESCALERA corta', e.id, x.id, pasos.length);
  }
  for (const m of modificaciones(e)) if (!faseDe(m.variable)) fallo('VARIABLE sin fase', m.variable, e.id);
}
for (const x of ESCAPES) {
  if (!PUNTOS.some((p) => p.id === x.mano.punto)) fallo('PUNTO inexistente', x.id, x.mano.punto);
  for (const r of x.refs || []) if (!REFS[r]) fallo('REF inexistente', x.id, r);
  if ((uso.get(x.id) || 0) < 3) fallo('ESCAPE poco usado', x.id, uso.get(x.id) || 0);
  if (!x.propias.length) fallo('ESCAPE sin correcciones propias', x.id);
}
for (const r of REFS_REGLAS) if (!REFS[r]) fallo('REF inexistente en reglas', r);

for (const id of ['mat_saw', 'mat_single_leg_kick', 'mat_spine_stretch', 'ref_arm_circles', 'mat_hundred', 'ref_footwork']) {
  const e = exById(id);
  if (!e) continue;
  console.log('—', e.nombre, '→', escapesDe(e).map((x) => x.id).join(', ') || '(ninguno)');
}
console.log('escapes', ESCAPES.length, '· ejercicios con escape', con, 'de', EX.length, '·', [...uso].map(([k, n]) => `${k}:${n}`).join(' '), '· problemas', mal);
if (mal) process.exit(1);
