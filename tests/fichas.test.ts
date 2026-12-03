import { EX, PATS, exById } from '../src/data';
import { fases, contraindicaciones, planos } from '../src/engine/fichas';
import { escaleraDe, equivalentes as equivalencias } from '../src/engine/escaleras';
import { generar } from '../src/engine/session';
import { responder } from '../src/engine/tutor';
for (const id of ['mat_roll_up', 'ref_footwork', 'chair_going_up_front', 'cad_leg_springs', 'mat_side_kick', 'ref_pulling_straps']) {
  const ex = exById(id);
  const c = contraindicaciones(ex), e = escaleraDe(ex);
  console.log(`\n## ${ex.nombre}`);
  console.log(' fases:', fases(ex).map((f) => f.tipo[0] + ':' + f.accion.slice(0, 30)).join(' | '));
  console.log(' planos:', planos(ex).map((p) => p.n + '/' + p.plano).join(', '));
  console.log(' excl:', c.excl.map((x) => x.p.nombre).join(', '));
  console.log(' sust:', c.sust.map((x) => x.p.nombre + '→' + x.por).join(', '));
  console.log(' escalera:', e.peldanos.map((x, i) => (i === e.base ? '*' : '') + x.nombre.slice(0, 28)).join(' → '));
  console.log(' equiv:', equivalencias(ex).map((x) => x.eq + ':' + x.o.nombre).join(', '));
}
let vacias = 0;
for (const p of PATS) {
  const s = generar({ equipos: ['mat', 'reformer', 'cadillac', 'silla', 'barrel'], nivel: 2, duracion: 45, pats: [p], ctx: { trimestre: 2 } });
  if (s.items.length < 9) { vacias++; console.log('sesión corta', p.id, s.items.length); }
}
console.log('\npatologías', PATS.length, '· sesiones cortas', vacias);
const sinEq = EX.filter((e) => !equivalencias(e).length).map((e) => e.id);
console.log('sin equivalencias:', sinEq.length, sinEq.join(' '));
for (const q of ['¿Puedo hacer Teaser con osteoporosis?', '¿Footwork con prótesis de rodilla?', '¿Side kick con trocanteritis?', '¿Hundred con hernia cervical?'])
  console.log(q, '→', responder(q).titulo, '|', responder(q).riesgo.slice(0, 90));
