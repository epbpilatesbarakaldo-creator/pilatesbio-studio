// Atlas: ids únicos, campos completos y enlaces de los casos y tests a estructuras existentes.
import { ESTRUCTURAS } from '../src/data/anatomy';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';
import { EX } from '../src/data';
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let mal = 0;
const ids = new Set<string>();
for (const e of ESTRUCTURAS) {
  if (ids.has(e.id)) { console.log('DUPLICADO', e.id); mal++; } ids.add(e.id);
  if (e.anatomia.some(([, v]) => !v) || !e.test.length || !e.claves.length) { console.log('INCOMPLETO', e.id); mal++; }
}
for (const c of CASOS_RESUELTOS) for (const o of c.estructura.opciones) if (!ids.has(o)) { console.log('CASO', c.id, o); mal++; }
const sinEj = ESTRUCTURAS.filter((e) => !EX.some((x: any) => x.enfoque.some((f: string) => e.claves.some((k) => norm(f).includes(norm(k)))) || x.tags.some((t: string) => e.tags.includes(t))));
const mus = ESTRUCTURAS.filter((e) => e.tipo === 'Músculo').length;
console.log('estructuras', ESTRUCTURAS.length, '· músculos', mus, '· articulaciones', ESTRUCTURAS.length - mus, '· sin ejercicios enlazados', sinEj.map((e) => e.id).join(', ') || 0, '· problemas', mal);
if (mal) process.exit(1);
