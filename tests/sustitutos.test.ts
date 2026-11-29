// Un sustituto nunca cambia la dirección de la columna (extensión ↔ flexión).
import { EX, exById } from '../src/data';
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
if (mal) process.exit(1);
