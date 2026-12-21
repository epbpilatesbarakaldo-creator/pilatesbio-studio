// Posparto por etapas: tres perfiles seguidos (inicial, desde 6 semanas, vuelta al impacto), reglas que se abren
// de una etapa a la siguiente, el impacto solo en la etapa 3 y por escalera, y el suelo pélvico a diario en casa.
import { PATS, exById } from '../src/data';
import { resolver, efectivo, infracciones } from '../src/engine/rules';
import { propuestaCasa, CODIGOS } from '../src/engine/casa';
import { ESQUEMAS } from '../src/data/esquemas';
import { TESTS } from '../src/data/clase';
import { EVIDENCIA_PAT } from '../src/data/evidencia';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const ctx = { trimestre: 2 };
const ids = ['posparto_inicial', 'posparto', 'posparto_impacto'];
const [e1, e2, e3] = ids.map((id) => PATS.find((p) => p.id === id));
if (!e1 || !e2 || !e3) { console.log('faltan etapas'); process.exit(1); }

// Seguidas en la lista y con su número de etapa en el nombre
const pos = ids.map((id) => PATS.findIndex((p) => p.id === id));
if (pos[1] !== pos[0] + 1 || pos[2] !== pos[1] + 1) fallo('las etapas no van seguidas', pos);
ids.forEach((id, i) => { const p = PATS[pos[i]]; if (!p.nombre.startsWith(`Posparto · etapa ${i + 1}`)) fallo('nombre de etapa', id, p.nombre); });

// Cada etapa excluye lo mismo que la siguiente o más (las reglas se abren al avanzar)
const ex = (p: any) => new Set<string>(p.excluir.tags);
for (const [a, b] of [[e1, e2], [e2, e3]]) for (const t of ex(b)) if (!ex(a).has(t)) fallo('la etapa anterior deja pasar', t, a.id);
for (const t of ['carga_externa', 'apoyo_manos_carga_alta', 'impacto', 'presion_intraabdominal_alta']) if (!ex(e1).has(t)) fallo('etapa 1 sin excluir', t);
for (const t of ['impacto', 'flexion_espinal_cargada', 'presion_intraabdominal_alta']) if (!ex(e2).has(t)) fallo('etapa 2 sin excluir', t);
if (ex(e3).size) fallo('la etapa 3 no debería excluir nada si cumple los criterios', [...ex(e3)]);
const prec3 = (t: string) => e3.precaucion.find((x: any) => x.tags.includes(t))?.modificacion || '';
if (!/prueba de carga e impacto/.test(prec3('impacto')) || !/Escalera/.test(prec3('impacto'))) fallo('etapa 3: el impacto sin prueba ni escalera');
if (!/abomba/.test(prec3('flexion_espinal_cargada'))) fallo('etapa 3: flexión cargada sin vigilar el abombamiento');

// Saltos: en las etapas 1 y 2 sin despegar (variante), en la 3 el salto con la escalera
for (const p of [e1, e2]) {
  const r = resolver(exById('ref_jump_parallel'), [p], ctx).ok;
  if (!r || !r.variante || r.tags.includes('impacto')) fallo('saltos sin quitar el impacto', p.id, r?.key);
}
const r3 = resolver(exById('ref_jump_parallel'), [e3], ctx).ok;
if (!r3 || r3.variante || !r3.precauciones.some((x) => /Escalera/.test(x.txt))) fallo('etapa 3: saltos sin escalera', r3?.key);
// Pesas: fuera en la etapa 1, con precaución en la 2 y la 3
const pesas = exById('acc_pesas_sentadilla');
if (!infracciones(efectivo(pesas).tags, {}, [e1]).length) fallo('etapa 1 deja pasar pesas');
for (const p of [e2, e3]) { const r = resolver(pesas, [p], ctx).ok; if (!r || r.sustituidoDe || !r.precauciones.length) fallo('pesas sin precaución', p.id); }

// Suelo pélvico: apto en todas las etapas sin precauciones, con código de casa, esquema y primero en la hoja para casa
const suelo = exById('fund_suelo_pelvico');
if (!suelo) fallo('falta fund_suelo_pelvico');
else {
  if (!CODIGOS.includes(suelo.id)) fallo('suelo pélvico sin código de casa');
  if (!ESQUEMAS[suelo.id]) fallo('suelo pélvico sin esquema');
  for (const p of [e1, e2, e3, PATS.find((x) => x.id === 'suelo_pelvico')]) {
    const r = resolver(suelo, [p], ctx).ok;
    if (!r || r.sustituidoDe || r.precauciones.length) fallo('suelo pélvico no apto', p.id);
    const casa = propuestaCasa([p], ctx);
    if (casa[0]?.id !== suelo.id) fallo('la hoja para casa no empieza por el suelo pélvico', p.id, casa.map((x) => x.id));
  }
}

// Prueba de carga e impacto en Valoración y evidencia de cada etapa
const prueba = TESTS.find((t) => t.id === 'impacto_posparto');
if (!prueba || !prueba.evitar.includes('impacto') || !(prueba.refs || []).includes('christopher2024')) fallo('prueba de carga e impacto incompleta');
for (const id of ids) if (!(EVIDENCIA_PAT[id] || []).length) fallo('etapa sin evidencia', id);

console.log('posparto por etapas:', ids.map((id, i) => `${i + 1}) ${id} excluye ${ex([e1, e2, e3][i]).size}`).join(' · '), '· problemas', mal);
if (mal) process.exit(1);
