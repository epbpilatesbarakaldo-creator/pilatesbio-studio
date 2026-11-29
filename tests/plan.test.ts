// Plan mensual: 4 semanas, núcleo que se repite, nada excluido para la patología y notas de progresión.
import { PATS } from '../src/data';
import { planMensual, patsPorIds } from '../src/engine/plan';
import { resolver } from '../src/engine/rules';
let mal = 0;
for (const pats of [[], ['hernia_lumbar'], ['embarazo'], ['osteoporosis', 'femoropatelar']]) {
  const ps = patsPorIds(pats);
  const plan = planMensual({ equipos: ['mat', 'reformer', 'cadillac', 'silla', 'barrel'], nivel: 3, duracion: 45, pats: ps, ctx: { trimestre: 2 } } as any, 2);
  let rep = 0, notas = 0, n = 0;
  plan.forEach((s) => s.sesiones.forEach((x) => {
    n += x.items.length; rep += x.repetidos.length; notas += Object.keys(x.notas).length;
    if (x.items.length < 4) { console.log('POCOS', pats, s.def.n, x.items.length); mal++; }
    for (const r of x.items) { const z = resolver(r.base, ps, { trimestre: 2 }, r.variante); if (z.excl || z.ok!.id !== r.id) { console.log('NO SEGURO', pats, r.id); mal++; } }
  }));
  if (plan.length !== 4 || rep === 0) { console.log('SIN PROGRESIÓN', pats); mal++; }
  console.log((pats.join('+') || 'sin patología').padEnd(28), 'ejercicios', n, '· repetidos', rep, '· con nota de progresión', notas, '· semana 1 nivel máx', Math.max(...plan[0].sesiones[0].items.map((r) => r.base.nivel)));
}
console.log('problemas', mal);
if (mal) process.exit(1);
