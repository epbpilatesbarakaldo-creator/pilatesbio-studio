// Buscador global: encuentra todo por su nombre, sin tildes y con una errata, y cada resultado lleva a un sitio que existe
import { readFileSync } from 'fs';
import { EX, PATS, exById } from '../src/data';
import { ESTRUCTURAS } from '../src/data/anatomy';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';
import { TESTS } from '../src/data/clase';
import { FUNDAMENTOS } from '../src/data/fundamentos';
import { INDICE, buscar, norm } from '../src/engine/buscar';

let mal = 0;
const err = (...x: any[]) => { console.log('MAL', ...x); mal++; };
const VISTAS = [...readFileSync('src/App.tsx', 'utf8').matchAll(/\{ id: '(\w+)', l: '/g)].map((m) => m[1]);
if (VISTAS.length < 13) err('no se leen las vistas de App.tsx', VISTAS.length);

// Destinos: la vista existe y lo que abre también
for (const e of INDICE) {
  if (!VISTAS.includes(e.ir.vista)) err(e.id, 'vista que no existe', e.ir.vista);
  const g = e.ir.g || {};
  if (g.exFicha && !exById(g.exFicha)) err('ejercicio', g.exFicha);
  if (g.casoResSel && !CASOS_RESUELTOS.some((c) => c.id === g.casoResSel)) err('caso', g.casoResSel);
  if (g.atlasSel && !ESTRUCTURAS.some((x) => x.id === g.atlasSel)) err('estructura', g.atlasSel);
  if (g.fundSel && !FUNDAMENTOS.some((x) => x.id === g.fundSel)) err('fundamento', g.fundSel);
}
const cuenta = (t: string) => INDICE.filter((e) => e.tipo === t).length;
if (cuenta('patologia') !== PATS.length || cuenta('ejercicio') !== EX.length || cuenta('estructura') !== ESTRUCTURAS.length || cuenta('test') !== TESTS.length) err('faltan entradas en el índice');

// Todo se encuentra por su nombre, tal cual y sin tildes ni mayúsculas, y sale el primero de su grupo
for (const e of INDICE) for (const q of [e.titulo, norm(e.titulo)]) {
  const g = buscar(q, 3).find((x) => x.tipo === e.tipo);
  if (!g || !g.items.slice(0, 1).some((i) => i.id === e.id || norm(i.titulo) === norm(e.titulo))) { err('no sale el primero por su nombre', q, '→', g?.items[0]?.titulo); break; }
}

// Búsquedas de verdad: primer grupo y primer resultado de un grupo
const ids = (q: string, t: string) => buscar(q, 8).find((g) => g.tipo === t)?.items.map((i) => i.id) || [];
const primero = (q: string, t: string, id: string) => { if (ids(q, t)[0] !== id) err(`«${q}»`, 'esperaba', id, 'y sale', ids(q, t)[0]); };
const grupo = (q: string, t: string) => { if (buscar(q)[0]?.tipo !== t) err(`«${q}»`, 'esperaba primero', t, 'y sale', buscar(q)[0]?.tipo); };
const sale = (q: string, t: string, id: string) => { if (!ids(q, t).includes(id)) err(`«${q}»`, 'no encuentra', id, ids(q, t)); };
primero('footwork', 'ejercicio', 'ref_footwork'); primero('hundred', 'ejercicio', 'mat_hundred'); primero('mermaid', 'ejercicio', 'mat_mermaid'); primero('elephant', 'ejercicio', 'ref_elephant');
primero('lumbalgia', 'patologia', 'lumbalgia_inespecifica'); primero('EMBARAZO', 'patologia', 'embarazo'); primero('gluteo medio', 'estructura', 'gluteo_medio'); primero('psoas', 'estructura', 'psoas_mayor');
primero('thomas', 'test', 'thomas'); primero('neutro', 'fundamento', 'neutro'); primero('reto sculpt', 'seccion', 'reto'); primero('ficha', 'seccion', 'casos'); primero('casa', 'seccion', 'casa');
for (const q of ['hernia', 'rodilla', 'hombro', 'posparto', 'cuello', 'correr', 'juanete', 'incontinencia']) grupo(q, 'patologia');
grupo('footwork', 'ejercicio'); grupo('trapecio', 'estructura'); grupo('trendelenburg', 'test');
sale('hernia', 'patologia', 'hernia_lumbar'); sale('hernia', 'patologia', 'hernia_cervical'); sale('cuello', 'patologia', 'latigazo'); sale('correr', 'patologia', 'cintilla_iliotibial'); sale('correr', 'patologia', 'posparto_impacto');
sale('jumpboard', 'ejercicio', 'ref_jump_tobillos'); sale('bird dog', 'ejercicio', 'fund_superman'); sale('swan reformer', 'ejercicio', 'ref_swan');
if (ids('posparto', 'patologia').length !== 3) err('posparto debe dar las tres etapas');
// Erratas
primero('escolisis', 'patologia', 'escoliosis'); primero('fotwork', 'ejercicio', 'ref_footwork'); primero('hundrd', 'ejercicio', 'mat_hundred'); primero('osteoporisis', 'patologia', 'osteoporosis'); sale('isquitibiales', 'estructura', 'isquiosurales');
// Nada que buscar
for (const q of ['', ' ', 'a', 'de la', 'xyzqw', '((']) if (buscar(q).length) err('no debería encontrar nada', JSON.stringify(q), buscar(q)[0].items[0].titulo);
const t0 = Date.now(); for (let i = 0; i < 50; i++) { buscar('gluteo medio'); buscar('isquitibiales'); }
const ms = (Date.now() - t0) / 100;
if (ms > 60) err('búsqueda lenta', ms, 'ms');
console.log('buscador:', INDICE.length, 'entradas ·', ms.toFixed(1), 'ms por búsqueda · problemas', mal);
if (mal) process.exit(1);
