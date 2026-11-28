import { CASOS } from '../src/data/casos';
import { permitido, preguntasMusculos, corregirClase } from '../src/engine/evaluacion';
import { exById } from '../src/data';
for (const c of CASOS) {
  console.log('\n#', c.titulo);
  for (const e of c.ejercicios) { const r = permitido(e, c); console.log(r.ok ? ' SÍ' : ' NO', exById(e).nombre, '·', r.motivo.slice(0, 80)); }
}
console.log(preguntasMusculos(3, 'x').map((q) => q.q + ' → ' + q.op.map((o) => o.slice(0, 30)).join(' | ')).join('\n'));
console.log(corregirClase(['fund_costal_oposicion', 'mat_toe_taps', 'fund_superman', 'mat_side_up_down', 'ref_rowing', 'mat_mermaid'], CASOS[0]));
