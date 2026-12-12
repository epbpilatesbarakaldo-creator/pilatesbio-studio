// Revisión automática de los esquemas: cobertura, aparato correcto, sin errores ni NaN y nadie por debajo del suelo
import { cuerpoEn, duracion, esquemaInterior } from '../src/engine/esquema';
import { ESQUEMAS } from '../src/data/esquemas';
import datos from '../src/data/pilatesbio-data.json';
import grabar from '../src/data/grabar.json';
import casa from '../src/data/casa_codigos.json';
const EX: Record<string, any> = Object.fromEntries((datos as any).ejercicios.map((e: any) => [e.id, e]));
const AP: Record<string, string> = { mat: 'mat', reformer: 'reformer', cadillac: 'cadillac', silla: 'silla', barrel: 'barril' };
const quiero = [...new Set([...(grabar as any).top.map((t: any) => t.id), ...(casa as string[])])];
const falta = quiero.filter((id) => !ESQUEMAS[id]);
if (falta.length) console.log('FALTAN', falta.length, falta.join(' '));
let mal = 0;
for (const [id, e] of Object.entries(ESQUEMAS)) {
  const ex = EX[id];
  if (!ex) { console.log(id, 'no existe'); mal++; continue; }
  if (AP[ex.equipo] !== e.aparato) { console.log(id, 'aparato', e.aparato, 'vs', ex.equipo); mal++; }
  const tot = duracion(e); let minY = 1e9, cuando = 0;
  try {
    for (let i = 0; i < 60; i++) {
      const t = (tot * i) / 60, c = cuerpoEn(e, t);
      const pts: [number[], number][] = [[c.P, 6.5], [c.H, 10], ...c.col.map((p) => [p, 6.5] as [number[], number]), ...Object.values(c.rodilla).map((p) => [p, 4] as [number[], number]), ...Object.values(c.tobillo).map((p) => [p, 3.5] as [number[], number]), ...Object.values(c.punta).map((p) => [p, 2.75] as [number[], number]), ...Object.values(c.codo).map((p) => [p, 3.2] as [number[], number]), ...Object.values(c.muneca).map((p) => [p, 2.75] as [number[], number])];
      for (const [p, r] of pts) { if (p.some((v) => !Number.isFinite(v))) throw new Error('NaN'); if (p[1] - r < minY) { minY = p[1] - r; cuando = Math.round(t); } }
      const s = esquemaInterior(e, t); if (s.includes('NaN')) throw new Error('NaN en el SVG');
    }
  } catch (err) { console.log(id, 'ERROR', (err as Error).message); mal++; continue; }
  if (minY < -1.5) { console.log(id, 'bajo el suelo', minY.toFixed(1), 'cm a los', cuando, 'ms'); mal++; }
}
console.log(Object.keys(ESQUEMAS).length, 'esquemas;', mal, 'avisos;', quiero.length - falta.length, '/', quiero.length, 'cubiertos');
