// Rutas guiadas del Laboratorio: cubren todas las patologías clínicas, cada ruta acaba con al menos un
// caso resuelto y un test bien formado, y los textos no contradicen la evidencia revisada.
import { PATS } from '../src/data';
import { RUTAS, ETAPAS, APROBADO } from '../src/data/rutas';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

if (ETAPAS[ETAPAS.length - 1] !== 'Caso y test') fallo('la última etapa debe ser «Caso y test»');
if (!(APROBADO > 50 && APROBADO <= 100)) fallo('nota de aprobado fuera de rango', APROBADO);
const enRutas = new Set(RUTAS.flatMap((r) => [...r.patologia.pats, ...r.clase.pats]));
for (const p of PATS) if (p.id !== 'fascia' && !enRutas.has(p.id)) fallo('patología sin ruta', p.id);
for (const id of enRutas) if (!PATS.some((p) => p.id === id)) fallo('ruta con patología que no existe', id);
for (const r of RUTAS) {
  if (!CASOS_RESUELTOS.some((c) => r.patologia.pats.includes(c.pat))) fallo('ruta sin caso resuelto', r.id);
  if (r.test.length < 4) fallo('test corto', r.id);
  for (const q of r.test) {
    if (q.op.length < 2 || q.ok < 0 || q.ok >= q.op.length || new Set(q.op).size !== q.op.length) fallo('pregunta mal formada', r.id, q.q);
    if (/isom[eé]tricos? (primero|antes)/i.test(q.q + q.op.join(' ') + q.exp)) fallo('«isométricos primero» contradice la revisión de dic 2026', r.id);
  }
  for (const c of r.clase.consejos) if (/isom[eé]tricos? (primero|antes)/i.test(c)) fallo('consejo «isométricos primero»', r.id, c);
}
console.log('rutas', RUTAS.length, '· etapas', ETAPAS.length, '· patologías cubiertas', enRutas.size, '· problemas', mal);
if (mal) process.exit(1);
