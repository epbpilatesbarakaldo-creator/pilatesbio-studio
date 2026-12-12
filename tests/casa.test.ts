// Ejercicios para casa, QR, vídeos de ejercicios y lista de grabación
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { EX, PATS, exById } from '../src/data';
import { resolver } from '../src/engine/rules';
import { CODIGOS, EX_CASA, aptoCasa, enlaceCasa, leerEnlaceCasa, propuestaCasa, resolverCasa, cambiarCasa, opcionesCasa } from '../src/engine/casa';
import { hojaCasaHtml } from '../src/engine/casaHoja';
import { qr } from '../src/engine/qr';
import { MEDIA } from '../src/data/media';
import GRABAR from '../src/data/grabar.json';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

// Códigos del enlace: lista que solo crece y cubre todos los ejercicios aptos
if (new Set(CODIGOS).size !== CODIGOS.length) fallo('CODIGOS repetidos');
for (const id of CODIGOS) if (!exById(id)) fallo('CODIGO sin ejercicio', id);
for (const e of EX_CASA) if (!CODIGOS.includes(e.id)) fallo('Ejercicio apto para casa sin código: añádelo AL FINAL de casa_codigos.json', e.id);
for (const e of EX_CASA) if (e.id.startsWith('acc_') || e.equipo !== 'mat' || e.nivel !== 1) fallo('aptoCasa deja pasar', e.id);

// Toda propuesta pasa por el motor sin precauciones
let total = 0;
for (const p of [null, ...PATS]) for (const tri of p?.id === 'embarazo' ? [1, 2, 3] : [2]) {
  const pats = p ? [p] : []; const ctx = { trimestre: tri };
  const pr = propuestaCasa(pats, ctx); total++;
  if (pr.length < 3) fallo('Pocos ejercicios para casa', p?.id, pr.length);
  if (new Set(pr.map((r) => r.id)).size !== pr.length) fallo('Ejercicio repetido', p?.id);
  for (const r of pr) {
    const re = resolver(r.base, pats, ctx, r.variante).ok;
    if (!aptoCasa(r.base) || !re || re.precauciones.length || r.precauciones.length) fallo('Propuesta no apta', p?.id, r.key);
  }
  // Ida y vuelta del enlace
  const items = pr.map((r) => ({ id: r.id, variante: r.variante }));
  const url = enlaceCasa(items, 3);
  if (url.length > 106) fallo('Enlace demasiado largo para el QR', url.length);
  const leido = leerEnlaceCasa(url.split('#')[1]);
  if (JSON.stringify(leido.items) !== JSON.stringify(items.map((i) => ({ id: i.id, variante: i.variante })))) fallo('Enlace no vuelve igual', p?.id, url);
  if (resolverCasa(items, pats, ctx).length !== pr.length) fallo('resolverCasa pierde ejercicios', p?.id);
  const otro = cambiarCasa(pr[0], pr, pats, ctx);
  if (otro && (pr.some((r) => r.id === otro.id) || !aptoCasa(otro.base) || otro.precauciones.length)) fallo('cambiarCasa mal', p?.id);
}
// Peor caso de longitud: 4 códigos altos con variante
const largo = enlaceCasa(CODIGOS.slice(-6, -2).map((id) => ({ id, variante: exById(id)?.variantes?.[0]?.id })), 10);
try { qr(largo); } catch { fallo('El peor enlace no cabe en el QR', largo.length); }
// Lo que no sea apto se cae al leer el enlace
if (leerEnlaceCasa('e=99999,abc,1.99&l=40').items.some((i) => !CODIGOS.includes(i.id))) fallo('leerEnlaceCasa acepta basura');
if (leerEnlaceCasa('e=0&l=40').limite !== undefined) fallo('Límite fuera de rango aceptado');
const conPrec = EX.find((e) => aptoCasa(e) && PATS.some((p) => resolver(e, [p], { trimestre: 2 }).ok?.precauciones.length));
if (conPrec) { const p = PATS.find((x) => resolver(conPrec, [x], { trimestre: 2 }).ok?.precauciones.length)!;
  if (resolverCasa([{ id: conPrec.id }], [p], { trimestre: 2 }).length) fallo('resolverCasa deja pasar precauciones', conPrec.id, p.id); }

// Hoja: escapa lo que escribe el monitor
const html = hojaCasaHtml({ para: '<script>x</script>', fecha: 'hoy', items: propuestaCasa([], { trimestre: 2 }), limite: 3, enlace: enlaceCasa([{ id: CODIGOS[0] }], 3) });
if (html.includes('<script>')) fallo('La hoja no escapa el nombre');

// QR: estructura y huella de un código comprobado con OpenCV (scripts/qr_verificar.py)
const m1 = qr('A');
if (m1.length !== 21 || !m1[0][0] || !m1[0][20] || !m1[20][0] || m1[7][7]) fallo('QR v1 mal formado');
for (let i = 8; i < 13; i++) if (m1[6][i] !== (i % 2 === 0)) fallo('Patrón de temporización');
const ref = qr('https://estudiopilatesbarakaldo.es/app-pilates/casa.html#e=12,3.1,40,7&l=3');
const huella = createHash('sha256').update(ref.map((f) => f.map((b) => (b ? 1 : 0)).join('')).join('')).digest('hex').slice(0, 16);
if (ref.length !== 37 || huella !== '311db3793f5e4933') fallo('El QR de referencia ha cambiado: vuelve a comprobarlo con scripts/qr_verificar.py', huella);

// Vídeos y fotos de ejercicios
for (const [id, m] of Object.entries(MEDIA)) {
  if (!exById(id)) fallo('MEDIA de un ejercicio inexistente', id);
  for (const f of [m.src, m.poster].filter(Boolean) as string[]) if (!existsSync('public/' + f)) fallo('Falta el archivo', f);
}
// Lista de grabación
const top = (GRABAR as any).top as { id: string; veces: number }[];
if (top.length !== 50 || new Set(top.map((t) => t.id)).size !== 50) fallo('grabar.json debe tener 50 ejercicios distintos');
for (const t of top) if (!exById(t.id)) fallo('grabar.json con ejercicio inexistente', t.id);

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log(`Casa: ${total} propuestas aptas, ${CODIGOS.length} códigos, ${opcionesCasa([], { trimestre: 2 }).length} opciones sin patología; ${Object.keys(MEDIA).length} ejercicios con vídeo o foto; QR OK`);
