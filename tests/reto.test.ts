// Reto Sculpt de 7 clases: siete clases, núcleo de pesas que se repite para progresar, la clase 7 repite
// la 2 para comparar y ningún ejercicio queda excluido por el motor con la patología del alumno.
import { PATS, exById } from '../src/data';
import { resolver } from '../src/engine/rules';
import { CLASES_RETO, conPeso, fechasReto, proximoLunes, retoSculpt } from '../src/engine/reto';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const equipos = ['mat', 'reformer', 'cadillac', 'silla', 'barrel'];
const ctx = { trimestre: 2 };

if (CLASES_RETO.length !== 7) fallo('el reto debe tener 7 clases');
const sin = retoSculpt({ equipos, nivel: 2, duracion: 45, pats: [], ctx });
const pesas = sin.map((c) => c.items.filter(conPeso).length);
if (pesas.some((n) => n < 4)) fallo('clases con pocas pesas (sin patología)', pesas);
const nucleo = sin[0].items.filter(conPeso).map((r) => r.id);
if (nucleo.length < 4) fallo('núcleo de pesas corto', nucleo);
for (const k of [1, 2, 3, 4]) if (!nucleo.every((id) => sin[k].items.some((r) => r.id === id))) fallo('el núcleo no se repite en la clase', k + 1);
if (sin[6].items.map((r) => r.key).join() !== sin[1].items.map((r) => r.key).join()) fallo('la clase 7 no repite la 2');
if (!sin[0].items.filter(conPeso).every((r) => /^Técnica/.test(sin[0].notas[r.id] || ''))) fallo('clase 1 sin nota de técnica en las pesas');

let clases = 0, cortas = 0;
for (const p of PATS) {
  const reto = retoSculpt({ equipos, nivel: 2, duracion: 45, pats: [p], ctx });
  reto.forEach((c, i) => {
    clases++;
    if (c.items.length < 6) { cortas++; fallo('clase corta', p.id, i + 1, c.items.length); }
    for (const r of c.items) {
      const ok = resolver(exById(r.id), [p], ctx, r.variante).ok;
      if (!ok || (ok.sustituidoDe && !ok.variante)) fallo('EXCLUIDO en el reto', p.id, i + 1, r.id);
    }
  });
}

const f2 = fechasReto('2027-01-04', 2), f3 = fechasReto('2027-01-04', 3);
if (f2.length !== 7 || f2[6].getDate() !== 25 || f2[1].getDay() !== 4) fallo('fechas 2 por semana', f2.map((d) => d.toDateString()));
if (f3[6].getDate() !== 18 || f3[2].getDay() !== 5) fallo('fechas 3 por semana', f3.map((d) => d.toDateString()));
if (new Date(proximoLunes(new Date(2026, 11, 16)) + 'T12:00').getDay() !== 1 || proximoLunes(new Date(2026, 11, 21)) !== '2026-12-21') fallo('próximo lunes', proximoLunes(new Date(2026, 11, 16)));

console.log('reto: 7 clases ·', 'pesas por clase', pesas.join('/'), '· núcleo', nucleo.length, '· clases probadas con patología', clases, '· cortas', cortas, '· problemas', mal);
if (mal) process.exit(1);
