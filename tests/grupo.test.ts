// Modo grupo: cada alumno recibe un ajuste coherente con el motor y sin dejar huecos.
import { PATS } from '../src/data';
import { generar } from '../src/engine/session';
import { ajusteDe, alternativaGrupo } from '../src/engine/grupo';
import { resolver } from '../src/engine/rules';
const alumnos = [
  { id: 'a', nombre: 'A', pats: [] },
  { id: 'b', nombre: 'B', pats: ['hernia_lumbar'] },
  { id: 'c', nombre: 'C', pats: ['embarazo'], trimestre: 2 },
  { id: 'd', nombre: 'D', pats: ['osteoporosis', 'femoropatelar'] },
  { id: 'e', nombre: 'E', pats: ['hernia_cervical'] },
];
const cfg = { equipos: ['mat', 'reformer', 'cadillac', 'silla', 'barrel'], nivel: 2, duracion: 45, pats: [], ctx: { trimestre: 2 } };
const items = generar(cfg as any).items;
let mal = 0;
for (const r of items) {
  const aj = alumnos.map((a) => ajusteDe(r, a as any, cfg as any, items));
  console.log(r.nombre, '|', aj.filter((x) => x.estado !== 'igual').map((x) => `${x.alumno.nombre}:${x.estado}:${x.frase}`).join(' · '));
  for (const x of aj) {
    if (x.estado === 'igual' && x.alumno.pats.length) {
      const pats = x.alumno.pats.map((id) => PATS.find((p) => p.id === id));
      const z = resolver(r.base, pats, { trimestre: 2 }, r.variante);
      if (z.excl || z.ok!.id !== r.id) { console.log('INCOHERENTE', r.id, x.alumno.nombre); mal++; }
    }
  }
  const alt = alternativaGrupo(r, items, cfg as any, alumnos as any);
  if (alt) for (const a of alumnos) { const e = ajusteDe(alt, a as any).estado; if (e === 'no' || e === 'cambia') { console.log('ALTERNATIVA NO SIRVE A TODOS', alt.id, a.nombre); mal++; } }
}
console.log('ejercicios', items.length, '· problemas', mal);
if (mal) process.exit(1);
