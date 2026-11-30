// Modo grupo: cada alumno recibe un ajuste coherente con el motor y sin dejar huecos.
import { PATS } from '../src/data';
import { generar } from '../src/engine/session';
import { ajusteDe, alternativaGrupo, textoMaquina } from '../src/engine/grupo';
import { reconstruir, hojaCama, camaDe } from '../src/engine/grupo';
import { infracciones } from '../src/engine/rules';
import { adaptar, bioDe } from '../src/engine/comparar';
import { exById } from '../src/data';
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
// Ajuste de máquina por alumno (comparador A/B)
{ const [fw, ls] = reconstruir([{ id: 'ref_footwork' }, { id: 'ref_long_stretch' }]);
  const fp = ajusteDe(fw, { id: 'f', nombre: 'F', pats: ['femoropatelar'] } as any);
  if (!fp.maquina || fp.maquina.muelles !== '2 rojo + 1 azul' || fp.maquina.delta > -30) { console.log('MÁQUINA Footwork femoropatelar', fp); mal++; }
  else console.log('Footwork · F (femoropatelar):', fp.frase, '|', textoMaquina(fp.maquina));
  const dos = ajusteDe(ls, { id: 'g', nombre: 'G', pats: ['inestabilidad_escapular', 'protesis_rodilla'] } as any);
  const hace = dos.ejercicio ? exById(dos.ejercicio) : ls.base;
  if (hace.tags.includes('rodillas_apoyo') || dos.maquina?.extra.some((x) => /en rodillas|rodillas apoyadas/i.test(x))) { console.log('Long Stretch: propone apoyar rodillas con prótesis de rodilla', dos); mal++; }
  else console.log('Long Stretch · G (escápula alada + prótesis de rodilla):', dos.frase);
  // Ninguna máquina propuesta puede infringir las patologías de su alumno
  for (const r of items) for (const a of alumnos) {
    const x = ajusteDe(r, a as any, cfg as any, items); if (!x.maquina) continue;
    const pats = a.pats.map((id) => PATS.find((p) => p.id === id));
    const e = exById(x.ejercicio || r.id);
    const ok = pats.some((p) => { const ad = adaptar(e, p, { trimestre: a.trimestre ?? 2 }); return !infracciones(ad.b.tags, bioDe(e, ad.b, ad.varId), pats).length; });
    if (!ok) { console.log('MÁQUINA INVÁLIDA', r.id, a.nombre); mal++; }
  } }
console.log('ejercicios', items.length, '· problemas', mal);
if (mal) process.exit(1);

// Hoja de montaje: una fila por ejercicio y muelles coherentes con el ajuste de máquina
{
  const clase = reconstruir([{ id: 'ref_footwork' }, { id: 'mat_hundred' }, { id: 'ref_long_stretch' }]);
  const al = [{ id: 'l', nombre: 'Lucía', pats: ['femoropatelar'], cama: 3 }, { id: 'm', nombre: 'Marta', pats: ['hernia_lumbar'] }, { id: 'i', nombre: 'Iker', pats: [] }];
  let malH = 0;
  for (const a of al) {
    const filas = hojaCama(clase, a);
    if (filas.length !== clase.length) { console.log('HOJA filas', a.nombre); malH++; }
    if (!a.pats.length && filas.some((f: any) => f.muellesCambian || f.ajustes.length)) { console.log('HOJA: alumno sin patología con cambios', filas); malH++; }
  }
  const lu = hojaCama(clase, al[0]);
  if (lu[0].muelles !== '2 rojo + 1 azul' || !lu[0].muellesCambian || !lu[0].ajustes.some((x: string) => x.includes('60'))) { console.log('HOJA Footwork Lucía', lu[0]); malH++; }
  if (camaDe(al, al[0]) !== 3 || camaDe(al, al[1]) !== 2) { console.log('CAMA'); malH++; }
  console.log('hoja de montaje · Lucía, Footwork:', lu[0].muelles, '|', lu[0].ajustes.join(' · '), '· problemas', malH);
  if (malH) process.exit(1);
}
