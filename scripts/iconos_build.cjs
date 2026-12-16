// Iconos de la app instalable (public/iconos/): fondo cobalto y la mancuerna del logo (Lucide «Dumbbell», ISC).
// Uso: node scripts/iconos_build.cjs   (desde la carpeta del repositorio)
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const fs = require('fs');
const path = require('path');

const OUT = path.join(process.cwd(), 'public/iconos');
const TRAZOS = ['M14.4 14.4 9.6 9.6',
  'M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z',
  'm21.5 21.5-1.4-1.4', 'M3.9 3.9 2.5 2.5',
  'M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z'];

/** escala: parte del lado que ocupa la mancuerna (la «maskable» deja margen para el recorte circular de Android) */
const svg = (escala) => {
  const s = (512 * escala) / 19;   // el dibujo de Lucide ocupa unas 19 unidades de las 24 de su caja
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#2747d8"/>`
    + `<g transform="translate(256 256) scale(${s.toFixed(3)}) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">`
    + TRAZOS.map((d) => `<path d="${d}"/>`).join('') + '</g></svg>';
};

const PIEZAS = [['icono-192.png', 192, 0.52], ['icono-512.png', 512, 0.52], ['icono-maskable-512.png', 512, 0.42], ['apple-touch-icon.png', 180, 0.5]];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'icono.svg'), svg(0.52));
  const b = await chromium.launch();
  for (const [nombre, lado, escala] of PIEZAS) {
    const p = await b.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
    await p.setContent(`<html><body style="margin:0">${svg(escala).replace('<svg ', `<svg width="${lado}" height="${lado}" `)}</body></html>`);
    await p.screenshot({ path: path.join(OUT, nombre), omitBackground: false });
    await p.close();
  }
  await b.close();
  console.log('iconos:', PIEZAS.map((x) => x[0]).join(', '), '+ icono.svg');
})();
