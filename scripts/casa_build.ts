// Genera dist/casa.html: la página pública que abre el QR de la hoja para casa.
// Es estática y no pasa por la contraseña de la app; solo lleva los ejercicios aptos para casa
// (posición = código del enlace, ver src/engine/casa.ts) y ningún dato de alumnos.
// Se ejecuta en `npm run build`, después de vite build.
import { writeFileSync, mkdirSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { exById } from '../src/data';
import { ESQUEMAS } from '../src/data/esquemas';
import { CODIGOS, aptoCasa } from '../src/engine/casa';
import { ensenarDe } from '../src/engine/ensenar';
import { MEDIA } from '../src/data/media';

const ex = CODIGOS.map((id) => {
  const e = exById(id);
  if (!e || !aptoCasa(e)) return null;
  const en = ensenarDe(id); const m = MEDIA[id];
  return {
    n: e.nombre, d: e.dosis || '', p: (en?.pasos || []).slice(0, 4).map((t: string) => t.charAt(0).toUpperCase() + t.slice(1)), c: (e.claves || []).slice(0, 3),
    r: (e.respiracion || []).map((f: any) => [f.fase, f.accion]), v: (e.variantes || []).map((x: any) => x.descripcion),
    m: m ? { t: m.tipo, s: m.src, p: m.poster || '' } : null,
    q: ESQUEMAS[id] && m?.tipo !== 'video' ? id : null,
  };
});
// Motor de los esquemas animados para el navegador, solo con los ejercicios de casa
const conEsquema = CODIGOS.filter((id) => ESQUEMAS[id]);
const motor = buildSync({
  stdin: { contents: `import { esquemaInterior, vistaDe } from './src/engine/esquema'; import { ESQUEMAS } from './src/data/esquemas';
const E = {}; for (const i of ${JSON.stringify(conEsquema)}) E[i] = ESQUEMAS[i]; window.PBesq = { E, esquemaInterior, vistaDe };`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2018', logLevel: 'error',
}).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Tus ejercicios para casa · Estudio Pilates Barakaldo</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f172a;background:#f1f5f9;line-height:1.45}
header{background:#2747d9;color:#fff;padding:22px 18px 26px}header small{letter-spacing:.14em;text-transform:uppercase;font-size:12px;opacity:.85}
h1{font-size:26px;margin:6px 0 4px}header p{margin:0;font-size:15px;opacity:.95}
main{max-width:640px;margin:-14px auto 0;padding:0 12px 28px}
.ej{background:#fff;border-radius:18px;padding:16px;margin-top:12px;box-shadow:0 1px 3px rgba(15,23,42,.08)}
.ej h2{font-size:19px;margin:0}.dosis{color:#475569;font-size:14px;margin-top:2px}
.ej video,.ej img{display:block;width:100%;max-width:300px;border-radius:14px;margin-top:10px;background:#0f172a}
.ej .esq{display:block;width:100%;max-width:360px;border-radius:14px;margin-top:10px;background:#f8fafc;border:1px solid #e2e8f0}.nota{font-size:12px;color:#64748b;margin-top:3px}
.ej h3{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#2747d9;margin:12px 0 4px}
.ej ol,.ej ul{margin:0;padding-left:20px}.ej li{margin:3px 0}
.dolor{background:#fef3c7;border-radius:16px;padding:14px 16px;margin-top:14px;font-size:15px}
.vacio{background:#fff;border-radius:18px;padding:18px;margin-top:12px}
footer{max-width:640px;margin:0 auto;padding:0 18px 30px;font-size:14px;color:#475569}footer a{color:#2747d9;font-weight:600}
</style></head><body>
<header><small>Estudio Pilates Barakaldo</small><h1>Tus ejercicios para casa</h1><p>2 o 3 días por semana, despacio y con la respiración.</p></header>
<main id="m"></main>
<footer>¿Dudas? Pregúntanos en clase o por <a href="https://wa.me/34652779922">WhatsApp: 652 779 922</a>.<br>C/ Francisco Goya 14, Barakaldo</footer>
<script>${motor}</script>
<script>
const D = ${JSON.stringify(ex)};
const NS = 'http://www.w3.org/2000/svg', quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anim = [], t0 = performance.now(), ult = 0;
function bucle(t) {
  if (t - ult >= 33) { ult = t; for (const [svg, e] of anim) { const r = svg.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) svg.innerHTML = PBesq.esquemaInterior(e, t - t0); } }
  requestAnimationFrame(bucle);
}
const $ = (t, txt, cls) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
function leer(h) {
  const p = new URLSearchParams(h.replace(/^#/, '')); const items = [];
  for (const c of (p.get('e') || '').split(',').slice(0, 8)) {
    const m = /^(\\d{1,4})(?:\\.(\\d{1,2}))?$/.exec(c.trim()); if (!m) continue;
    const ex = D[Number(m[1])]; if (!ex) continue;
    items.push({ ex, v: m[2] ? ex.v[Number(m[2]) - 1] : undefined });
  }
  const l = Number(p.get('l')); return { items, l: Number.isInteger(l) && l > 0 && l <= 10 ? l : 3 };
}
function pintar() {
  const main = document.getElementById('m'); main.textContent = ''; anim = [];
  const { items, l } = leer(location.hash);
  if (!items.length) { main.appendChild($('div', 'Este enlace no tiene ejercicios. Pide tu hoja en el estudio.', 'vacio')); return; }
  for (const { ex, v } of items) {
    const card = $('section', '', 'ej');
    card.appendChild($('h2', v ? ex.n + ' (' + v.charAt(0).toLowerCase() + v.slice(1) + ')' : ex.n));
    if (ex.d) card.appendChild($('div', ex.d, 'dosis'));
    if (ex.m) {
      if (ex.m.t === 'video') { const vid = $('video'); vid.src = ex.m.s; if (ex.m.p) vid.poster = ex.m.p; vid.controls = true; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'metadata'; card.appendChild(vid); }
      else { const img = $('img'); img.src = ex.m.s; img.alt = ex.n; img.loading = 'lazy'; card.appendChild(img); }
    }
    const e = ex.q && window.PBesq && PBesq.E[ex.q];
    if (e) {
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', PBesq.vistaDe(e).join(' ')); svg.setAttribute('class', 'esq');
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Esquema animado: ' + ex.n); svg.innerHTML = PBesq.esquemaInterior(e, 0);
      card.appendChild(svg); card.appendChild($('div', 'Esquema animado del ejercicio', 'nota')); anim.push([svg, e]);
    }
    if (ex.p.length) { card.appendChild($('h3', 'Cómo se hace')); const ol = $('ol'); ex.p.forEach((t) => ol.appendChild($('li', t))); card.appendChild(ol); }
    if (ex.r.length) { card.appendChild($('h3', 'Respira')); const ul = $('ul'); ex.r.forEach(([f, a]) => ul.appendChild($('li', f.charAt(0).toUpperCase() + f.slice(1) + ': ' + a))); card.appendChild(ul); }
    if (ex.c.length) { card.appendChild($('h3', 'Fíjate en')); const ul = $('ul'); ex.c.forEach((t) => ul.appendChild($('li', t))); card.appendChild(ul); }
    main.appendChild(card);
  }
  main.appendChild($('div', 'Dolor: durante el ejercicio no debe pasar de ' + l + ' sobre 10. Si al día siguiente estás peor, haz menos repeticiones o menos recorrido y cuéntanoslo en la próxima clase. Si aparece un dolor fuerte o distinto, para.', 'dolor'));
}
addEventListener('hashchange', pintar); pintar(); if (!quieto) requestAnimationFrame(bucle);
</script></body></html>
`;
mkdirSync('dist', { recursive: true });
writeFileSync('dist/casa.html', html);
console.log(`casa.html: ${ex.filter(Boolean).length} ejercicios, ${(html.length / 1024).toFixed(0)} KB`);
