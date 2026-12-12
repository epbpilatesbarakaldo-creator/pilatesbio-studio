// Lista de grabación: los 50 ejercicios que más salen en el Generador.
// Recorre sin patología y cada una de las patologías, en los tres niveles, con todos los aparatos y 45 min,
// 10 sesiones por combinación con un azar fijo (siempre sale la misma lista). Escribe src/data/grabar.json.
// Uso: npx esbuild scripts/grabar_build.ts --bundle --platform=node --loader:.json=json --outfile=.tmp/g.cjs && node .tmp/g.cjs
import { writeFileSync } from 'node:fs';
import { PATS } from '../src/data';
import { generar } from '../src/engine/session';

let semilla = 20261212;
Math.random = () => ((semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648);
const EQ = ['mat', 'reformer', 'cadillac', 'silla', 'barrel'];
const cuenta: Record<string, number> = {};
let sesiones = 0;
for (const pats of [[], ...PATS.map((p: any) => [p])])
  for (const nivel of [1, 2, 3])
    for (let i = 0; i < 10; i++) {
      const s = generar({ equipos: EQ, nivel, duracion: 45, pats, ctx: { trimestre: 2 } });
      sesiones++;
      for (const r of s.items) cuenta[r.id] = (cuenta[r.id] || 0) + 1;
    }
const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 50)
  .map(([id, veces]) => ({ id, veces }));
writeFileSync('src/data/grabar.json', JSON.stringify({ sesiones, top }, null, 1) + '\n');
console.log(`${sesiones} sesiones; la primera sale ${top[0].veces} veces y la 50.ª ${top[49].veces}`);
