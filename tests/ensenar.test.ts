// Cada ejercicio tiene «cómo enseñarlo» completo y fundamentos válidos.
import { EX, exById } from '../src/data';
import { ensenarDe, fundamentosDe, FUNDAMENTOS, ejerciciosQueNecesitan } from '../src/engine/ensenar';
let mal = 0;
for (const e of EX) {
  const en = ensenarDe(e.id);
  if (!en || en.pasos.length < 3 || !en.cue || !en.errores.length || !en.senal) { console.log('INCOMPLETO', e.id); mal++; }
  if (!fundamentosDe(e).length) { console.log('SIN FUNDAMENTOS', e.id); mal++; }
}
for (const f of FUNDAMENTOS) {
  for (const id of f.practicar) if (!exById(id)) { console.log('PRACTICAR INEXISTENTE', f.id, id); mal++; }
  console.log(f.corto, '· lo necesitan', ejerciciosQueNecesitan(f.id).length);
}
console.log('ejercicios con cómo enseñarlo:', EX.filter((e) => ensenarDe(e.id)).length, '· problemas', mal);
if (mal) process.exit(1);
