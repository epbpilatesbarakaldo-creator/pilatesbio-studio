// Un sustituto nunca cambia la dirección de la columna (extensión ↔ flexión), y en suelo pélvico lo que se excluye por
// presión no pasa a otra flexión cargada, a una inversión ni a rodar, ni se queda sin alternativa.
import { EX, PATS, exById } from '../src/data';
import { resolver } from '../src/engine/rules';
const patron = (e: any) => {
  const t = new Set(e.tags as string[]);
  const ext = t.has('extension_espinal');
  const flx = ['flexion_espinal', 'flexion_espinal_cargada', 'rodar_columna', 'flexion_rotacion'].some((x) => t.has(x));
  return ext && flx ? 'movilidad' : ext ? 'extension' : flx ? 'flexion' : 'otro';
};
let mal = 0;
for (const e of EX) for (const s of e.sustitutos || []) {
  const a = patron(e), b = patron(exById(s));
  if ((a === 'extension' && (b === 'flexion' || b === 'movilidad')) || (a === 'flexion' && (b === 'extension' || b === 'movilidad'))) { console.log('MAL', e.id, a, '->', s, b); mal++; }
}
console.log('sustitutos que cambian la dirección de la columna:', mal);

// Toda la familia Teaser (las dos piernas largas en el aire con el tronco flexionado) lleva la presión alta, y todo
// Teaser sube con la cabeza en el aire: en hernia cervical y latigazo tiene que quedar excluido
for (const id of ['mat_teaser', 'mat_teaser2', 'mat_teaser3', 'mat_teaser_prep', 'cad_teaser', 'sc_teaser', 'ref_teaser_straps', 'mat_boomerang'])
  if (!exById(id).tags.includes('presion_intraabdominal_alta')) { console.log('MAL Teaser sin presión alta', id); mal++; }
for (const e of EX) if (/teaser/i.test(e.id + e.nombre) && !e.tags.includes('cabeza_elevada')) { console.log('MAL Teaser sin cabeza elevada', e.id); mal++; }

const sp = PATS.find((p) => p.id === 'suelo_pelvico');
let cambiados = 0;
for (const e of EX) {
  const r = resolver(e, [sp], { trimestre: 2 });
  if (r.excl) { console.log('MAL suelo pélvico sin alternativa', e.id); mal++; continue; }
  if (!r.ok!.sustituidoDe || r.ok!.id === e.id) continue;
  cambiados++;
  const malos = r.ok!.tags.filter((t) => ['flexion_espinal_cargada', 'inversion', 'rodar_columna', 'palanca_larga_piernas'].includes(t));
  if (malos.length) { console.log('MAL suelo pélvico', e.id, '->', r.ok!.id, malos); mal++; }
}
console.log('suelo pélvico: ejercicios sustituidos por otro', cambiados, '· problemas', mal);
if (mal) process.exit(1);
