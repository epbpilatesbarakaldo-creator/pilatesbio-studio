import { PATS, EX } from '../src/data';
import { TIPOS, CONTACTOS, PUNTOS } from '../src/data/clase';
import { generar, planSemanal } from '../src/engine/session';
import { mapaCarga } from '../src/engine/carga';
const base = { equipos: ['mat', 'reformer', 'cadillac', 'silla', 'barrel'], nivel: 2, duracion: 45, pats: [], ctx: { trimestre: 2 } };
for (const t of TIPOS) {
  const s = generar({ ...base, tipo: t.id });
  console.log(t.id.padEnd(12), s.items.length, '|', s.items.slice(0, 5).map((i) => i.nombre.slice(0, 22)).join(', '));
}
for (const p of PATS) for (const t of TIPOS) { const s = generar({ ...base, pats: [p], tipo: t.id }); if (s.items.length < 6) console.log('corta', p.id, t.id, s.items.length); }
const plan = planSemanal({ ...base, pats: PATS.filter((p) => p.id === 'hernia_lumbar') }, [{ dia: 'L', tipo: 'general' }, { dia: 'X', tipo: 'core' }, { dia: 'V', tipo: 'movilidad' }]);
const ids = plan.flatMap((d) => d.sesion.items.map((i) => i.id));
console.log('plan: total', ids.length, 'únicos', new Set(ids).size);
console.log(mapaCarga(plan[0].sesion.items).alertas);
const v = generar({ ...base, extraPrior: ['gluteo_medio'], extraEvitar: ['cabeza_elevada'] });
console.log('valoración: cabeza elevada en clase =', v.items.some((i) => i.tags.includes('cabeza_elevada')));
const sinContacto = EX.filter((e) => !CONTACTOS.some((c) => c.si(e))).map((e) => e.id);
console.log('puntos', PUNTOS.length, '· ejercicios sin contacto', sinContacto.length, sinContacto.join(' '));
