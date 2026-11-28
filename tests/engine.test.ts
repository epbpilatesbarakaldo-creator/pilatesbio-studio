import { PATS, EX } from '../src/data';
import { generar } from '../src/engine/session';
import { resolver } from '../src/engine/rules';
import { simular, segmentos, paramsIniciales, fuerzaMuelles, relativos } from '../src/engine/biomech';
import { responder, SUGERENCIAS } from '../src/engine/tutor';
const P = (id: string) => PATS.filter((p) => p.id === id);
const ctx = { trimestre: 2 };
for (const p of PATS) {
  const s = generar({ equipos: ['mat', 'reformer', 'cadillac', 'silla'], nivel: 3, duracion: 60, pats: [p], ctx });
  console.log(p.id, '→', s.items.map((i) => i.nombre).join(' | '), '\n   excl:', s.excluidos.map((e) => e.ex.id).join(','));
}
console.log(resolver(EX.find((e) => e.id === 'ref_footwork'), P('femoropatelar'), ctx).ok?.nombre);
const s = segmentos(170, 68);
for (const e of EX.filter((e) => e.biomecanica?.simulador)) {
  const F = e.equipo === 'mat' ? 0 : fuerzaMuelles({ rojo: 2 }, 7).N;
  const r = simular(e, s, F, paramsIniciales(e))!;
  console.log(e.id, r.principal.label, r.principal.valor.toFixed(1), r.principal.unidad, relativos(e, s, 7, r).map((g) => (g.pct ?? -1).toFixed(0)).join('/'));
}
for (const q of SUGERENCIAS) console.log(q, '→', responder(q).titulo);

// Sustituir funciona en todos los ejercicios, con y sin patologías
import { alternativas } from '../src/engine/session';
let fallos = 0;
const todosEq = ['mat', 'reformer', 'cadillac', 'silla', 'barrel'];
for (const pats of [[], ...PATS.map((p) => [p])]) {
  for (const ex of EX) {
    const r = resolver(ex, pats, ctx);
    if (!r.ok) continue;
    const alts = alternativas(r.ok, [r.ok], { equipos: todosEq, nivel: 3, duracion: 60, pats, ctx });
    if (!alts.length) { fallos++; console.log('sin alternativa:', ex.id, pats.map((p) => p.id)); }
  }
}
const sinSus = EX.filter((e) => !(e.sustitutos || []).length).map((e) => e.id);
console.log('ejercicios:', EX.length, '· sin sustitutos:', sinSus.length, '· botones sin alternativa:', fallos);
