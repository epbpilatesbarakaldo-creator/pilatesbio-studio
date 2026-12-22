// Esquemas animados: cobertura (los 50 de la lista de grabación, todos los de casa, todos los de los casos resueltos y
// todo lo que se imprime en las fichas de sala, si no tienen vídeo propio), aparato del ejercicio, sin errores ni NaN,
// nadie por debajo del suelo, encuadre 16:10, manos y pies que llegan a su apoyo y sin saltos bruscos
import { cuerpoEn, duracion, esquemaInterior, esquemaSvg, faltaApoyo, vistaDe } from '../src/engine/esquema';
import { ESQUEMAS } from '../src/data/esquemas';
import { exById } from '../src/data';
import { CODIGOS } from '../src/engine/casa';
import GRABAR from '../src/data/grabar.json';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';
import { MEDIA } from '../src/data/media';
import { PATS } from '../src/data';
import { CONOCIDOS, cambiosDe } from '../src/engine/fichaPat';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const AP: Record<string, string> = { mat: 'mat', reformer: 'reformer', cadillac: 'cadillac', silla: 'silla', barrel: 'barril' };

const quiero = new Set([...(GRABAR as { top: { id: string }[] }).top.map((t) => t.id), ...CODIGOS]);
for (const id of quiero) if (!ESQUEMAS[id]) fallo('Sin esquema animado (lista de grabación o casa):', id);
const deCasos = new Set(CASOS_RESUELTOS.flatMap((c) => c.fases.flatMap((f) => f.ejercicios)));
for (const id of deCasos) if (!ESQUEMAS[id] && MEDIA[id]?.tipo !== 'video') fallo('Sin esquema animado (casos resueltos):', id);

const deFichas = new Set([...CONOCIDOS, ...PATS.flatMap((p) => cambiosDe(p.id).map((f) => f.aId))]);
for (const id of deFichas) if (!ESQUEMAS[id] && MEDIA[id]?.tipo !== 'video') fallo('Sin esquema animado (fichas de sala):', id);

for (const [id, e] of Object.entries(ESQUEMAS)) {
  const ex = exById(id);
  if (!ex) { fallo('Esquema de un ejercicio que no existe', id); continue; }
  if (AP[ex.equipo] !== e.aparato) fallo(id, 'dibujado en', e.aparato, 'pero el ejercicio es de', ex.equipo);
  if (e.poses.length < 2) fallo(id, 'necesita al menos 2 poses para moverse');
  const [, , w, h] = vistaDe(e);
  if (!(w > 0 && Math.abs(w / h - 1.6) < 0.01)) fallo(id, 'encuadre no 16:10', w, h);
  const tot = duracion(e);
  if (!(tot >= 1500 && tot <= 20000)) fallo(id, 'duración rara', tot, 'ms');
  let minY = Infinity;
  try {
    for (let i = 0; i <= 40; i++) {
      const t = (tot * i) / 40, c = cuerpoEn(e, t);
      const pts: [number[], number][] = [[c.P, 6.5], [c.H, 10], ...c.col.map((p) => [p, 6.5] as [number[], number]),
        ...Object.values(c.rodilla).map((p) => [p, 4] as [number[], number]), ...Object.values(c.tobillo).map((p) => [p, 3.5] as [number[], number]),
        ...Object.values(c.punta).map((p) => [p, 2.75] as [number[], number]), ...Object.values(c.codo).map((p) => [p, 3.2] as [number[], number]),
        ...Object.values(c.muneca).map((p) => [p, 2.75] as [number[], number])];
      for (const [p, r] of pts) { if (p.some((v) => !Number.isFinite(v))) throw new Error('NaN en el cuerpo'); minY = Math.min(minY, p[1] - r); }
      if (esquemaInterior(e, t).includes('NaN')) throw new Error('NaN en el SVG');
    }
    if (!esquemaSvg(e, 0, 320).startsWith('<svg')) throw new Error('SVG mal formado');
  } catch (err) { fallo(id, (err as Error).message); continue; }
  if (minY < -1.5) fallo(id, 'atraviesa el suelo', minY.toFixed(1), 'cm');
  for (const x of faltaApoyo(e)) if (x.cm > 2.5) fallo(id, 'pose', x.pose, x.lado, 'no llega a su apoyo: faltan', x.cm.toFixed(1), 'cm');
  // Codos, rodillas, manos y pies se mueven sin saltos (como mucho 10 cm en 20 ms)
  const js = (t: number) => { const c = cuerpoEn(e, t); return [c.P, c.H, c.rodilla.pc, c.rodilla.pl, c.tobillo.pc, c.tobillo.pl, c.punta.pc, c.punta.pl, c.codo.bc, c.codo.bl, c.muneca.bc, c.muneca.bl]; };
  for (let t = 20, a = js(0); t <= tot; t += 20) {
    const b = js(t), salto = Math.max(...b.map((v, i) => Math.hypot(v[0] - a[i][0], v[1] - a[i][1], v[2] - a[i][2])));
    if (salto > 10) { fallo(id, 'da un salto de', salto.toFixed(0), 'cm a los', t, 'ms'); break; }
    a = b;
  }
}

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log(`Esquemas: ${Object.keys(ESQUEMAS).length} animados; cubren los ${quiero.size} de la lista de grabación y de casa, los ${deCasos.size} de los casos resueltos y los ${deFichas.size} de las fichas de sala`);
