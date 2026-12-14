// Coherencia de variantes: si la descripción dice que se apoya peso en las rodillas, la variante
// debe acabar con el tag rodillas_apoyo (si no, el motor dejaría pasarla en prótesis de rodilla).
import { EX } from '../src/data';
import { efectivo } from '../src/engine/rules';
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let mal = 0, n = 0;
for (const e of EX as any[]) for (const v of e.variantes || []) {
  n++;
  const ds = norm(v.descripcion);
  const rodillas = /(en|sobre) (las )?rodillas|rodillas (apoyadas|en el carro)|arrodill/.test(ds) && !/banda/.test(ds);
  if (rodillas && !efectivo(e, v.id).tags.includes('rodillas_apoyo')) { console.log('SIN rodillas_apoyo', e.id, v.id, v.descripcion); mal++; }
  for (const t of v.elimina_tags || []) if (!e.tags.includes(t)) { console.log('ELIMINA un tag que no tiene', e.id, v.id, t); mal++; }
  const ef = efectivo(e, v.id);
  if (!ef.tags.includes('flexion_cadera_profunda') && (ef.params.flexion_cadera_max_deg ?? 0) > 90) { console.log('QUITA la flexión profunda de cadera pero el ángulo sigue >90°', e.id, v.id); mal++; }
}
console.log('variantes', n, '· problemas', mal);
if (mal) process.exit(1);
