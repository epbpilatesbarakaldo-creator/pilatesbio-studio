// Generador de códigos QR propio (sin dependencias): modo byte, corrección de errores M, versiones 1 a 6
// (hasta 106 caracteres, de sobra para el enlace de la hoja para casa). Sigue la norma ISO/IEC 18004 y
// la implementación de referencia de Project Nayuki. Comprobado leyendo los códigos con OpenCV (scripts/qr_verificar.py).

const ECC_POR_BLOQUE = [10, 16, 26, 18, 24, 16];   // nivel M, versiones 1–6
const BLOQUES = [1, 1, 1, 2, 2, 4];
const ALINEACION = [0, 18, 22, 26, 30, 34];         // centro del patrón de alineación (v2–v6)

function mul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z & 0xff;
}
function divisor(grado: number): number[] {
  const r = new Array(grado).fill(0); r[grado - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grado; i++) {
    for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], raiz); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
    raiz = mul(raiz, 0x02);
  }
  return r;
}
function resto(datos: number[], div: number[]): number[] {
  const r = div.map(() => 0);
  for (const b of datos) { const f = b ^ (r.shift() as number); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }
  return r;
}
const modulosDatos = (v: number) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; } return r; };
const palabrasDatos = (v: number) => Math.floor(modulosDatos(v) / 8) - ECC_POR_BLOQUE[v - 1] * BLOQUES[v - 1];

/** Matriz de módulos (true = oscuro), sin zona de silencio */
export function qr(texto: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(texto));
  let v = 1;
  while (v <= 6 && palabrasDatos(v) * 8 < 4 + 8 + bytes.length * 8) v++;
  if (v > 6) throw new Error('Texto demasiado largo para el QR');
  // Datos: modo byte (0100), longitud en 8 bits, bytes, terminador y relleno
  const bits: number[] = [];
  const poner = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  poner(4, 4); poner(bytes.length, 8); bytes.forEach((b) => poner(b, 8));
  const cap = palabrasDatos(v) * 8;
  poner(0, Math.min(4, cap - bits.length)); poner(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) poner(p, 8);
  const datos: number[] = [];
  for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  // Bloques con su corrección de errores, intercalados
  const nb = BLOQUES[v - 1], ecc = ECC_POR_BLOQUE[v - 1], brutas = Math.floor(modulosDatos(v) / 8);
  const cortos = nb - (brutas % nb), largoCorto = Math.floor(brutas / nb), div = divisor(ecc);
  const bloques: number[][] = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = datos.slice(k, k + largoCorto - ecc + (i < cortos ? 0 : 1)); k += d.length;
    const e = resto(d, div); if (i < cortos) d.push(0); bloques.push(d.concat(e));
  }
  const palabras: number[] = [];
  for (let i = 0; i < bloques[0].length; i++) bloques.forEach((b, j) => { if (i !== largoCorto - ecc || j >= cortos) palabras.push(b[i]); });
  // Matriz y patrones fijos
  const t = v * 4 + 17;
  const m: boolean[][] = Array.from({ length: t }, () => new Array(t).fill(false));
  const fija: boolean[][] = Array.from({ length: t }, () => new Array(t).fill(false));
  const set = (x: number, y: number, osc: boolean) => { m[y][x] = osc; fija[y][x] = true; };
  for (let i = 0; i < t; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [t - 4, 3], [3, t - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
      if (x >= 0 && x < t && y >= 0 && y < t) set(x, y, d !== 2 && d !== 4);
    }
  if (v >= 2) { const c = ALINEACION[v - 1]; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
  const formato = (mask: number) => {
    const d = (0 << 3) | mask;   // nivel M = 00
    let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = (i: number) => ((b >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(t - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, t - 15 + i, bit(i));
    set(8, t - 8, true);
  };
  formato(0);
  // Colocación en zigzag desde la esquina inferior derecha
  let i = 0;
  for (let der = t - 1; der >= 1; der -= 2) {
    if (der === 6) der = 5;
    for (let vert = 0; vert < t; vert++) for (let j = 0; j < 2; j++) {
      const x = der - j, arriba = ((der + 1) & 2) === 0, y = arriba ? t - 1 - vert : vert;
      if (!fija[y][x] && i < palabras.length * 8) { m[y][x] = ((palabras[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; }
    }
  }
  // Máscara con menor penalización
  const MASK: ((x: number, y: number) => boolean)[] = [
    (x, y) => (x + y) % 2 === 0, (_x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];
  const aplicar = (k: number) => { for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) if (!fija[y][x] && MASK[k](x, y)) m[y][x] = !m[y][x]; };
  let mejor = 0, minPen = Infinity;
  for (let k = 0; k < 8; k++) {
    aplicar(k); formato(k);
    const p = penalizacion(m); if (p < minPen) { minPen = p; mejor = k; }
    aplicar(k);   // deshacer (la máscara es su propia inversa)
  }
  aplicar(mejor); formato(mejor);
  return m;
}

function penalizacion(m: boolean[][]): number {
  const t = m.length; let p = 0;
  const lineas: boolean[][] = [...m, ...m[0].map((_, x) => m.map((fila) => fila[x]))];
  for (const l of lineas) {
    let run = 1;
    for (let i = 1; i <= t; i++) {
      if (i < t && l[i] === l[i - 1]) run++;
      else { if (run >= 5) p += 3 + (run - 5); run = 1; }
    }
    const s = l.map((b) => (b ? '1' : '0')).join('');
    for (const patron of ['10111010000', '00001011101']) { let k = s.indexOf(patron); while (k >= 0) { p += 40; k = s.indexOf(patron, k + 1); } }
  }
  for (let y = 0; y < t - 1; y++) for (let x = 0; x < t - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
  const oscuros = m.reduce((a, f) => a + f.filter(Boolean).length, 0), total = t * t;
  p += (Math.ceil(Math.abs(oscuros * 20 - total * 10) / total) - 1) * 10;
  return p;
}

/** SVG con zona de silencio de 4 módulos */
export function qrSvg(texto: string, px = 132): string {
  const m = qr(texto), t = m.length, n = t + 8;
  let d = '';
  m.forEach((fila, y) => fila.forEach((osc, x) => { if (osc) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
