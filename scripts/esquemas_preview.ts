// Vista previa de los esquemas animados.
//   --hoja id…      una fila por ejercicio con sus poses clave (y un fotograma intermedio)
//   --video s id…   fotogramas de una cuadrícula 2×2 durante s segundos
import { mkdirSync, writeFileSync } from 'node:fs';
import { duracion, esquemaInterior, vistaDe } from '../src/engine/esquema';
import { ESQUEMAS } from '../src/data/esquemas';
import datos from '../src/data/pilatesbio-data.json';
const NOMBRE: Record<string, string> = Object.fromEntries((datos as any).ejercicios.map((e: any) => [e.id, e.nombre]));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const lineas = (t: string) => { if (t.length <= 38) return [t]; const c = t.lastIndexOf(' ', Math.ceil(t.length / 2) + 4); return [t.slice(0, c), t.slice(c + 1)]; };
const celda = (id: string, t: number, x: number, y: number, w: number, h: number, rotulo: string, fs = 20) => {
  const e = ESQUEMAS[id], [vx, vy, vw, vh] = vistaDe(e), alto = lineas(rotulo).length * (fs + 4) + 10;
  return `<svg x="${x}" y="${y}" width="${w}" height="${h - alto}" viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">${esquemaInterior(e, t)}</svg>`
    + lineas(rotulo).map((l, i, ls) => `<text x="${x + w / 2}" y="${y + h - 8 - (ls.length - 1 - i) * (fs + 4)}" font-family="DejaVu Sans" font-size="${fs}" text-anchor="middle" fill="#1e293b">${esc(l)}</text>`).join('');
};
const [modo, ...resto] = process.argv.slice(2);
mkdirSync('.tmp/esq', { recursive: true });
if (modo === '--hoja') {
  const W = 300, H = 215, cols = 6, ids = resto;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * cols}" height="${H * ids.length}"><rect width="100%" height="100%" fill="#fff"/>`;
  ids.forEach((id, fila) => {
    const e = ESQUEMAS[id], marcas: number[] = []; let t = 0;
    for (let i = 1; i <= e.poses.length; i++) { const p = e.poses[i % e.poses.length]; marcas.push(t + (p.d ?? 900) + 1); t += (p.d ?? 900) + (p.q ?? 0); }
    marcas.unshift(marcas[marcas.length - 1] - 1 - (e.poses[0].d ?? 900) / 2);
    const tomar = marcas.length > cols ? Array.from({ length: cols }, (_, i) => marcas[Math.round((i * (marcas.length - 1)) / (cols - 1))]) : marcas;
    tomar.forEach((m, i) => { s += celda(id, m, i * W, fila * H, W, H, i === 0 ? id : `${Math.round(m)} ms`, 15); });
  });
  writeFileSync(`.tmp/esq/hoja.svg`, s + '</svg>');
} else {
  const seg = Number(resto[0]), ids = resto.slice(1), fps = 25, W = 540, H = 540;
  mkdirSync('.tmp/esq/video', { recursive: true });
  for (let f = 0; f < seg * fps; f++) {
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}"><rect width="100%" height="100%" fill="#fff"/>`;
    ids.forEach((id, i) => { s += celda(id, (f * 1000) / fps, (i % 2) * W, Math.floor(i / 2) * H, W, H, NOMBRE[id] || id); });
    writeFileSync(`.tmp/esq/video/f${String(f).padStart(4, '0')}.svg`, s + '</svg>');
  }
  console.log('fotogramas', seg * fps, ids.map((id) => `${id} ${duracion(ESQUEMAS[id])} ms`).join(' · '));
}
