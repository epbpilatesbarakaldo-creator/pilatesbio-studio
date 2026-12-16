// App instalable y sin conexión: manifiesto e iconos correctos, el service worker solo guarda la app y sus
// recursos (nunca PHP, vídeos ni marketing) y la página de la app lleva la marca que el service worker exige.
import { readFileSync, existsSync } from 'fs';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

const man = JSON.parse(readFileSync('public/manifest.json', 'utf8'));
for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'icons']) if (!man[k]) fallo('manifiesto sin', k);
if (man.start_url !== './' || man.scope !== './') fallo('start_url y scope deben ser relativos (la app vive en /app-pilates/)');
if (man.display !== 'standalone') fallo('display debe ser standalone');
const lado = (f: string) => { const b = readFileSync(f); return b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : [0, 0]; };
for (const i of man.icons) {
  const f = 'public/' + i.src;
  if (!existsSync(f)) { fallo('icono inexistente', f); continue; }
  const [w, h] = lado(f);
  if (`${w}x${h}` !== i.sizes) fallo('tamaño de icono', f, `${w}x${h}`, '≠', i.sizes);
}
if (!man.icons.some((i: any) => i.sizes === '512x512' && i.purpose === 'maskable')) fallo('falta el icono maskable de 512');
if (!man.icons.some((i: any) => i.sizes === '192x192')) fallo('falta el icono de 192');

const html = readFileSync('index.html', 'utf8');
if (!/<body[^>]*data-pb-app/.test(html)) fallo('index.html sin la marca data-pb-app: el service worker no guardaría la app');
if (!/rel="manifest"/.test(html)) fallo('index.html sin manifiesto');
if (/fonts\.googleapis/.test(html)) fallo('index.html carga Google Fonts: las fuentes van dentro de la app');

// El service worker se evalúa con un «self» de mentira para probar qué peticiones toca
const sw = readFileSync('public/sw.js', 'utf8');
const falso = { location: new URL('https://estudiopilatesbarakaldo.es/app-pilates/sw.js'), addEventListener: () => {} };
const { esApp, esRecurso, MARCA } = new Function('self', `${sw}; return { esApp, esRecurso, MARCA };`)(falso);
if (MARCA !== 'data-pb-app') fallo('marca distinta en sw.js');
const u = (p: string) => new URL('https://estudiopilatesbarakaldo.es/app-pilates/' + p);
for (const [p, app] of [['', true], ['index.php', true], ['index.html', true], ['casa.html', false], ['cuenta.php', false]] as const)
  if (esApp(u(p)) !== app) fallo('esApp', p, '→', !app);
for (const [p, si] of [['anatomia.glb', true], ['manifest.json', true], ['iconos/icono-192.png', true], ['media/ejercicios/ref_mermaid.jpg', true],
  ['media/ejercicios/ref_shaving.mp4', false], ['cuenta.php', false], ['index.php', false], ['rrss/reto-sculpt-story.jpg', false], ['src/data/pilatesbio-data.json', false]] as const)
  if (esRecurso(u(p)) !== si) fallo('esRecurso', p, '→', !si);

console.log('pwa: manifiesto', man.icons.length, 'iconos · service worker con alcance /app-pilates/ · problemas', mal);
if (mal) process.exit(1);
