// Cada ejercicio tiene al menos 2 variables para modificar y los datos del modelo son coherentes.
import { EX, exById } from '../src/data';
import { modificaciones } from '../src/engine/modificar';
let mal = 0;
for (const e of EX) {
  const m = modificaciones(e);
  if (m.length < 2) { console.log('POCAS', e.id, m.length); mal++; }
  for (const x of m) if (x.dato && /NaN|Infinity/.test(x.dato)) { console.log('DATO MAL', e.id, x.dato); mal++; }
}
for (const id of ['mat_hundred', 'mat_roll_up', 'ref_footwork', 'ref_long_stretch', 'mat_rollover']) {
  console.log('—', exById(id).nombre);
  for (const x of modificaciones(exById(id))) console.log('  ', x.variable, '|', x.dato || '', x.sirvePara?.length ? '| sirve: ' + x.sirvePara.join(', ') : '');
}
console.log('media de variables por ejercicio:', (EX.reduce((s, e) => s + modificaciones(e).length, 0) / EX.length).toFixed(1), '· problemas', mal);
if (mal) process.exit(1);
