// Escaleras de progresión y equivalencias: ninguna escalera cambia la dirección del movimiento espinal,
// las progresiones conservan toda la carga del ejercicio, cada ejercicio tiene peldaños por debajo y por encima,
// los equivalentes respetan patrón y familia de posición, y el peldaño vecino con patología es apto.
import { EX, PATS, exById } from '../src/data';
import { CARGA, aptoPeldano, equivalentes, escaleraDe, patron, vecino } from '../src/engine/escaleras';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const carga = (e: any) => e.tags.filter((t: string) => CARGA.includes(t));
let peld = 0, completas = 0, conSubida = 0, nEq = 0;

for (const e of EX) {
  const { peldanos, base } = escaleraDe(e);
  peld += peldanos.length;
  if (peldanos[base]?.tipo !== 'base' || peldanos[base].id !== e.id) fallo('BASE mal colocada', e.id);
  if (base > 0 && base < peldanos.length - 1) completas++; else fallo('ESCALERA incompleta', e.id, base, peldanos.length);
  peldanos.forEach((p, i) => {
    if (p.tipo !== 'ejercicio') return;
    const o = exById(p.id);
    if (!o) return fallo('PELDAÑO inexistente', e.id, p.id);
    if (patron(o) !== patron(e) && patron(o) !== 'neutro') fallo('CAMBIA EL PATRÓN', e.id, patron(e), '→', o.id, patron(o));
    if (i > base) {
      conSubida++;
      const co = new Set(carga(o));
      const pierde = carga(e).filter((t: string) => !co.has(t));
      if (pierde.length) fallo('PROGRESIÓN sin la carga del base', e.id, '→', o.id, pierde);
      if (o.nivel < e.nivel) fallo('PROGRESIÓN de menor nivel', e.id, o.id);
    } else if (o.nivel > e.nivel) fallo('REGRESIÓN de mayor nivel', e.id, o.id);
  });
  const eq = equivalentes(e);
  nEq += eq.length;
  const porAparato = new Map<string, number>();
  for (const q of eq) {
    if (q.o.id === e.id || q.o.equipo === e.equipo) fallo('EQUIVALENTE del mismo aparato', e.id, q.o.id);
    if (patron(q.o) !== patron(e)) fallo('EQUIVALENTE cambia el patrón', e.id, q.o.id);
    porAparato.set(q.eq, (porAparato.get(q.eq) || 0) + 1);
  }
  for (const [k, n] of porAparato) if (n > 2) fallo('DEMASIADOS equivalentes', e.id, k, n);
}

// Con una patología, el peldaño vecino nunca es un ejercicio excluido
let probados = 0;
for (const p of PATS) for (const e of EX.slice(0, 120)) for (const dir of [-1, 1] as const) {
  const v = vecino(e, dir, [p]);
  if (v) { probados++; if (!aptoPeldano(v, [p])) fallo('VECINO no apto', p.id, e.id, v.nombre); }
}

console.log('escaleras completas', completas, 'de', EX.length, '· peldaños', peld, `(media ${(peld / EX.length).toFixed(1)})`, '· progresiones a otro ejercicio', conSubida,
  '· equivalencias entre aparatos', nEq, '· vecinos comprobados', probados, '· problemas', mal);
if (mal) process.exit(1);
