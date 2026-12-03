// Valoración y re-test: cada test usa tags, estructuras y referencias que existen;
// las lecturas están completas; la comparación entre valoraciones y la fecha de re-test son correctas.
import { TAGS } from '../src/data';
import { ESTRUCTURAS } from '../src/data/anatomy';
import { TESTS } from '../src/data/clase';
import { REFS } from '../src/data/evidencia';
import { compararValoraciones, diasHastaRetest, lecturaKey } from '../src/engine/retest';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

const ids = new Set<string>();
for (const t of TESTS) {
  if (ids.has(t.id)) fallo('TEST repetido', t.id);
  ids.add(t.id);
  if (!ESTRUCTURAS.some((e) => e.id === t.estructura)) fallo('ESTRUCTURA inexistente', t.id, t.estructura);
  for (const x of [...t.impulsar, ...t.evitar]) if (!TAGS[x]) fallo('TAG inexistente', t.id, x);
  for (const r of t.refs || []) if (!REFS[r]) fallo('REF inexistente', t.id, r);
  for (const l of t.lecturas || []) {
    if (!l.l || !l.txt || !l.consejo) fallo('LECTURA incompleta', t.id, l.id);
    for (const x of [...l.impulsar, ...l.evitar]) if (!TAGS[x]) fallo('TAG inexistente en lectura', t.id, l.id, x);
  }
}

// Comparación: mejora, empeora, igual, cambio de lectura y pruebas sin repetir
const antes = { resp: 'alterado', ccf: 'normal', rodilla_prono: 'alterado', [lecturaKey('rodilla_prono')]: 'rigido', bisagra: 'dolor', serrato: 'alterado' };
const ahora = { resp: 'normal', ccf: 'alterado', rodilla_prono: 'alterado', [lecturaKey('rodilla_prono')]: 'corto', bisagra: 'alterado' };
const c = compararValoraciones(antes, ahora);
const esperado = { mejora: ['resp', 'bisagra'], empeora: ['ccf'], igual: ['rodilla_prono'], cambiaLectura: ['rodilla_prono'], sinDato: ['serrato'] };
for (const [k, v] of Object.entries(esperado)) if (JSON.stringify((c as any)[k].sort()) !== JSON.stringify(v.sort())) fallo('COMPARACIÓN', k, (c as any)[k], 'esperado', v);

// Fecha de re-test: 28 días después; acepta ISO y el formato antiguo dd/mm/aaaa
const hoy = new Date(2026, 11, 3);
if (diasHastaRetest({ nombre: 'a', fecha: '3/12/2026', res: {} }, hoy) !== 28) fallo('RETEST mismo día', diasHastaRetest({ nombre: 'a', fecha: '3/12/2026', res: {} }, hoy));
if (diasHastaRetest({ nombre: 'a', fecha: '1/11/2026', res: {} }, hoy) !== -4) fallo('RETEST pasado', diasHastaRetest({ nombre: 'a', fecha: '1/11/2026', res: {} }, hoy));
if (diasHastaRetest({ nombre: 'a', fecha: 'x', iso: new Date(2026, 10, 20).toISOString(), res: {} }, hoy) !== 15) fallo('RETEST iso');
if (diasHastaRetest({ nombre: 'a', fecha: 'sin fecha', res: {} }, hoy) !== null) fallo('RETEST sin fecha');

console.log('tests de valoración', TESTS.length, '· con lecturas', TESTS.filter((t) => t.lecturas).length, '· con referencias', TESTS.filter((t) => t.refs).length, '· problemas', mal);
if (mal) process.exit(1);
