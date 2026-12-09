// Historia, mitos y «¿Para qué cambias el muelle?»: datos bien formados y cobertura de los ejercicios con muelles.
import { EX, EQUIPOS } from '../src/data';
import { MUELLE } from '../src/engine/modificar';
import { TESTS } from '../src/data/clase';
import { APARATOS_HISTORIA, CRONOLOGIA, FUENTES_HISTORIA, INTENCIONES_MUELLE, INTENCION_FISICA, MITOS_FRASES, NOTA_FISICA } from '../src/data/historia';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

if (CRONOLOGIA.length < 5) fallo('CRONOLOGÍA demasiado corta');
if (!CRONOLOGIA.some((c) => c.txt.includes('9 de diciembre')) || !CRONOLOGIA.some((c) => c.txt.includes('9 de octubre'))) fallo('CRONOLOGÍA: faltan nacimiento o muerte');
for (const f of FUENTES_HISTORIA) if (!/^https:\/\//.test(f.url)) fallo('FUENTE sin https', f.t);
for (const a of APARATOS_HISTORIA) if (a.app && !EQUIPOS[a.app]) fallo('APARATO apunta a equipo inexistente', a.origen, a.app);

const ints = new Set(INTENCIONES_MUELLE.map((i) => i.id));
if (ints.size !== 4) fallo('INTENCIONES: deben ser 4');
for (const [f, v] of Object.entries(INTENCION_FISICA)) for (const i of v) if (!ints.has(i)) fallo('INTENCIÓN inexistente', f, i);
for (const f of Object.keys(MUELLE)) if (!INTENCION_FISICA[f]) fallo('Física con muelle sin intención', f);
for (const f of Object.keys(NOTA_FISICA)) if (!INTENCION_FISICA[f]) fallo('NOTA de física sin intención', f);
for (const f of Object.keys(INTENCION_FISICA)) if (!MUELLE[f] && !NOTA_FISICA[f]) fallo('Intención sin explicación del muelle', f);

// Todo ejercicio con muelles y física de muelle muestra la ficha
const conMuelles = EX.filter((e: any) => e.muelles?.length);
const cubiertos = conMuelles.filter((e: any) => INTENCION_FISICA[e.fisica]);
const sinFicha = conMuelles.filter((e: any) => !INTENCION_FISICA[e.fisica]);
if (sinFicha.length) fallo('Ejercicios con muelle sin ficha', sinFicha.map((e: any) => e.id).slice(0, 5));

for (const p of MITOS_FRASES) {
  if (!p.fijas || p.op.length !== 3 || p.ok < 0 || p.ok > 2 || !p.exp) fallo('MITO mal formado', p.q);
}
for (const ok of [0, 1, 2]) if (!MITOS_FRASES.some((p) => p.ok === ok)) fallo('MITOS: falta alguna respuesta de tipo', ok);

const fw = TESTS.find((t) => t.id === 'footwork');
if (!fw) fallo('Falta el test de footwork');
else if (!fw.lecturas || fw.lecturas.length < 4) fallo('Footwork sin lecturas suficientes');

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log(`Historia: ${CRONOLOGIA.length} hitos, ${APARATOS_HISTORIA.length} aparatos, ${MITOS_FRASES.length} mitos; ficha de muelles en ${cubiertos.length} de ${conMuelles.length} ejercicios con muelles OK`);
