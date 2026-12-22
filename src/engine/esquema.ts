// Esquemas animados de los ejercicios: un maniquí 3D muy simple (pelvis, columna en tres tramos, cabeza,
// brazos y piernas) puesto en poses clave y proyectado en 2D, casi siempre visto de lado sobre su aparato.
// No es una persona ni una foto: enseña la colocación y hacia dónde va el movimiento.
// Mundo: x a la derecha, y hacia arriba (suelo en 0), z hacia quien mira de lado. Medidas en cm.
export type V3 = [number, number, number];
const R = Math.PI / 180;
const sum = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const mezcla3 = (a: V3, b: V3, k: number): V3 => [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)];
/** El mismo ángulo, llevado a menos de media vuelta de ref (para interpolar por el camino corto) */
const cerca = (a: number, ref: number) => { while (a - ref > 180) a -= 360; while (ref - a > 180) a += 360; return a; };
const suave = (k: number) => k * k * (3 - 2 * k);
const dir2 = (a: number): V3 => [Math.cos(a * R), Math.sin(a * R), 0];
/** Gira v alrededor del eje unitario e (Rodrigues) */
function rot(v: V3, e: V3, deg: number): V3 {
  const c = Math.cos(deg * R), s = Math.sin(deg * R), k = dot(e, v) * (1 - c), x = cross(e, v);
  return [v[0] * c + x[0] * s + e[0] * k, v[1] * c + x[1] * s + e[1] * k, v[2] * c + x[2] * s + e[2] * k];
}

/** Medidas en cm (persona de unos 168 cm) */
export const L = { cadera: 9, columna: [16, 16, 18], hombro: 17, cuello: 21, cabeza: 10, muslo: 42, pierna: 42, pie: 17, brazo: 29, antebrazo: 27 };

// ---------- Marcos: u hacia la cabeza, f hacia delante (pecho), l hacia la izquierda de la persona ----------
interface Marco { u: V3; f: V3; l: V3 }
const girarM = (m: Marco, e: V3, deg: number): Marco => (deg ? { u: rot(m.u, e, deg), f: rot(m.f, e, deg), l: rot(m.l, e, deg) } : m);
const flexionar = (m: Marco, deg: number) => girarM(m, m.l, deg);           // u hacia f
const inclinar = (m: Marco, deg: number) => girarM(m, mul(m.f, -1), deg);   // u hacia l (izquierda)
const rotarM = (m: Marco, deg: number) => girarM(m, m.u, deg);             // f hacia l (gira a la izquierda)

type Q = [number, number, number, number];
function quat(m: Marco): Q {
  const [a, d, g] = m.u, [b, e, h] = m.f, [c, f, i] = m.l, tr = a + e + i;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [0.25 * s, (h - f) / s, (c - g) / s, (d - b) / s]; }
  if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; return [(h - f) / s, 0.25 * s, (b + d) / s, (c + g) / s]; }
  if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; return [(c - g) / s, (b + d) / s, 0.25 * s, (f + h) / s]; }
  const s = Math.sqrt(1 + i - a - e) * 2; return [(d - b) / s, (c + g) / s, (f + h) / s, 0.25 * s];
}
function marcoQ([w, x, y, z]: Q): Marco {
  return {
    u: [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)],
    f: [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)],
    l: [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)],
  };
}
function slerp(a: Q, b: Q, k: number): Q {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
  if (d > 0.9995) { const r = a.map((v, i) => v + (b[i] - v) * k) as Q; const n = Math.hypot(...r); return r.map((v) => v / n) as Q; }
  const th = Math.acos(d), s = Math.sin(th), ka = Math.sin((1 - k) * th) / s, kb = Math.sin(k * th) / s;
  return a.map((v, i) => v * ka + b[i] * kb) as Q;
}

// ---------- Poses ----------
/** cw: el pecho mira a t−90 en el plano lateral (supino con la cabeza a la izquierda); ccw: a t+90 (prono); z: mira a quien mira; -z: de espaldas */
export type Frente = 'cw' | 'ccw' | 'z' | '-z';
export type Lado = 'pc' | 'pl' | 'bc' | 'bl';
export type Junta = 'pelvis' | 'hombros' | 'cabeza' | `${'rodilla' | 'tobillo' | 'punta'}:${'pc' | 'pl'}` | `${'codo' | 'muneca'}:${'bc' | 'bl'}`;
/** Punto del aparato por nombre, coordenada [x, y] o [x, y, z], o una junta del propio cuerpo con desplazamiento */
export type Punto = string | [number, number] | [number, number, number] | { j: Junta; d?: V3 } | { n: string; d?: V3 };
/** Hacia dónde apunta la rodilla o el codo: f delante, b detrás (los dos siguen al miembro: con la cadera a más de 90° la rodilla
 *  apunta hacia la cabeza y nunca se dobla al revés), u hacia la cabeza, d hacia los pies, fuera, dentro, o un vector */
export type Polo = V3 | 'f' | 'b' | 'u' | 'd' | 'fuera' | 'dentro';
/** Miembro por apoyo: tobillo o muñeca en o; p, ángulo del pie visto de lado; pie, flexión plantar respecto a la espinilla; punta: o es la punta del pie */
export interface Apoyo { o: Punto; polo?: Polo; p?: number; pie?: number; punta?: boolean }
/** Pierna por ángulos: [flexión de cadera, abducción, rotación externa, flexión de rodilla, flexión plantar, ángulo del pie visto de lado (opcional)] */
export type Pierna = number[] | Apoyo;
/** Brazo por ángulos: [flexión de hombro, abducción, rotación externa, flexión de codo] */
export type Brazo = number[] | Apoyo;
/** Columna en tres tramos: flexión (hacia el pecho), inclinación (hacia la izquierda) y rotación (hacia la izquierda), repartidas o por tramo */
export interface Curva { f?: number | number[]; l?: number | number[]; r?: number | number[] }
export interface Pose {
  t: number; fr: Frente; giro?: number;     // eje de la pelvis visto de lado, hacia dónde mira el pecho y giro sobre el propio eje
  col?: Curva; cab?: { f?: number; l?: number; r?: number; n?: number };   // n: cabeceo (gira la cara sin mover el cuello)
  h?: number;                                // dirección del cuello vista de lado (en vez de cab), para que la cabeza siga apoyada
  ancla: [Junta, Punto];
  pc: Pierna; pl?: Pierna; bc: Brazo; bl?: Brazo;   // cercano y lejano (de lado) o de arriba y de abajo (tumbado de lado)
  pecho?: number;                            // ensancha el tórax (respiración)
  ap?: Record<string, number>;
  d?: number; q?: number;                    // ms para llegar a la pose y ms quieto en ella
  correas?: 'manos' | 'pies';
  muelles?: 'manos' | 'pies' | 'pc' | 'bc';
}
export type Aparato = 'mat' | 'reformer' | 'cadillac' | 'silla' | 'barril';
/** pared (x), balón (c, r), banda (a → b), cojín y poste (caja), rulo (cilindro fijo de a a b con radio r), pesa (mancuerna o tobillera en a, radio r),
 *  aro (anillo de diámetro a–b en el plano que contiene n, por defecto la vertical) y barra (barra rígida de a a b, p. ej. la de enrollar; r: cuánto sobresale por cada lado) */
export interface Extra { tipo: 'pared' | 'balon' | 'banda' | 'cojin' | 'poste' | 'rulo' | 'pesa' | 'aro' | 'barra'; x?: number; c?: V3; r?: number; a?: Punto; b?: Punto; n?: V3; caja?: [V3, V3] }
export interface Esquema {
  aparato: Aparato;
  poses: Pose[];
  cam?: { yaw?: number; pitch?: number };
  opc?: string[];                            // caja, cajaCorta, correa, tabla, plataforma (reformer); barraAbajo, barraArriba, muelleArriba, muelleBajo (cadillac); mat (silla); escalera (ladder barrel en vez del corrector); sinMat
  extras?: Extra[];
  fluido?: boolean;                          // sin frenar en cada pose (círculos)
}

// ---------- Aparatos en 3D ----------
type Prim =
  | { k: 'caja'; a: V3; b: V3; c: string }
  | { k: 'lin'; a: V3; b: V3; w: number; c: string }
  | { k: 'muelle'; a: V3; b: V3 }
  | { k: 'bola'; c: V3; r: number; color: string }
  | { k: 'perfil'; pts: [number, number][]; z0: number; z1: number; c: string };
const GRIS = '#cbd5e1', CLARO = '#e2e8f0', OSC = '#94a3b8', CUERDA = '#475569', MAT = '#c7d2fe';
const caja = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c = CLARO): Prim => ({ k: 'caja', a: [x0, y0, z0], b: [x1, y1, z1], c });
const lin = (a: V3, b: V3, w = 2.5, c = OSC): Prim => ({ k: 'lin', a, b, w, c });
interface Geo { puntos: (ap: Record<string, number>) => Record<string, V3>; prims: (ap: Record<string, number>) => Prim[] }

function geo(e: Esquema): Geo {
  const o = new Set(e.opc || []);
  switch (e.aparato) {
    case 'mat': return { puntos: () => ({}), prims: () => (o.has('sinMat') ? [] : [caja(25, 0, -32, 245, 3, 32, MAT)]) };
    case 'reformer': {
      const cx = (ap: Record<string, number>) => 100 - 42 * (ap.carro || 0);
      return {
        puntos: (ap) => {
          const x = cx(ap), alto = o.has('caja') ? 30 : 0;
          return { hombro: [x + 31, 56.5, 0], cadera: [x + 81, 56.5, 0], carro: [x + 43, 50, 0], caja: [x + 43, 50 + alto, 0], cajaX: [x, 80, 0], cajaCorta: [x + 46, 80, 0], correa: [226, 56, 0], talonBarra: [238, 87, 0], barra: [236, 81, 0], tabla: [238, 75, 0], polea: [18, 84, 0], plataforma: [220, 44, 0] };
        },
        prims: (ap) => {
          const x = cx(ap), p: Prim[] = [lin([18, 0, 0], [18, 33, 0], 5, GRIS), lin([246, 0, 0], [246, 33, 0], 5, GRIS), caja(12, 33, -34, 252, 40, 34, GRIS)];
          for (const z of [-32, 32]) p.push(lin([18, 40, z], [18, 84, z], 3), { k: 'bola', c: [18, 84, z], r: 3, color: OSC });
          p.push({ k: 'muelle', a: [x + 86, 45, 0], b: [240, 45, 0] }, caja(x, 40, -30, x + 86, 50, 30, '#e5e7eb'), caja(x + 2, 50, -14, x + 17, 53, 14, '#d1d5db'));
          for (const z of [-13, 13]) p.push(caja(x + 22, 50, z - 2, x + 26, 64, z + 2, OSC));
          if (o.has('caja')) p.push(caja(x + 6, 50, -22, x + 80, 80, 22, '#dde3ea'));
          // Caja corta: atravesada en el carro delante de las hombreras; correa de pies sujeta al chasis junto a la barra
          if (o.has('cajaCorta')) p.push(caja(x + 27, 50, -30, x + 65, 80, 30, '#dde3ea'));
          if (o.has('correa')) p.push(lin([226, 40, -28], [226, 56, -24], 2.5, CUERDA), lin([226, 56, -24], [226, 56, 24], 3, CUERDA), lin([226, 56, 24], [226, 40, 28], 2.5, CUERDA));
          if (o.has('plataforma')) p.push(caja(196, 40, -30, 250, 44, 30, '#d1d5db'));
          if (o.has('tabla')) p.push(caja(240, 40, -30, 246, 112, 30, '#d9dee6'));
          else { for (const z of [-30, 30]) p.push(lin([243, 40, z], [236, 81, z], 3)); p.push(lin([236, 81, -30], [236, 81, 30], 6.4)); }
          return p;
        },
      };
    }
    case 'cadillac': {
      // Barra push-through: pivote en los postes de la derecha; ap.barra = ángulo de sus brazos (180 = horizontal hacia la izquierda)
      const piv: V3 = [252, 102, 0], barra = (ap: Record<string, number>) => sum(piv, dir2(ap.barra ?? 190), 85);
      return {
        puntos: (ap) => ({ muelleBrazos: o.has('muelleBajo') ? [24, 120, 0] : [24, 160, 0], muellePiernas: o.has('muelleArriba') ? [168, 188, 0] : [24, 182, 0], barra: barra(ap), mesa: [140, 66, 0] }),
        prims: (ap) => {
          const p: Prim[] = [caja(25, 57, -35, 250, 66, 35, '#e5e7eb')];
          for (const x of [30, 245]) p.push(lin([x, 0, 0], [x, 57, 0], 5, GRIS));
          for (const z of [-37, 37]) { p.push(lin([22, 0, z], [22, 190, z], 4, GRIS), lin([252, 0, z], [252, 190, z], 4, GRIS), lin([22, 190, z], [252, 190, z], 4, GRIS)); }
          p.push(lin([22, 190, -37], [22, 190, 37], 4, GRIS), lin([252, 190, -37], [252, 190, 37], 4, GRIS));
          if (o.has('barraAbajo') || o.has('barraArriba')) {
            const b = barra(ap);
            for (const z of [-34, 34]) p.push(lin([piv[0], piv[1], z], [b[0], b[1], z], 3, '#7f8ea3'));
            p.push(lin([b[0], b[1], -34], [b[0], b[1], 34], 5.5, '#64748b'));
            p.push({ k: 'muelle', a: o.has('barraArriba') ? [250, 188, 0] : [248, 62, 0], b: sum(piv, dir2(ap.barra ?? 190), 50) });
          }
          return p;
        },
      };
    }
    case 'silla': {
      // Pedal con los brazos articulados atrás y abajo; ap.pedal = ángulo de los brazos (17 arriba, 3 abajo)
      const bis: V3 = [145, 5, 0], barraP = (ap: Record<string, number>) => sum(bis, dir2(ap.pedal ?? 17), 86);
      return {
        puntos: (ap) => { const b = barraP(ap); return { asiento: [176, 70, 0], borde: [194, 70, 0], pedal: [b[0], b[1] + 3.5, 0], pedalBarra: b }; },
        prims: (ap) => {
          const b = barraP(ap), p: Prim[] = [...(o.has('mat') ? [caja(236, 0, -32, 440, 3, 32, MAT)] : []), caja(140, 0, -30, 210, 60, 30, '#e5e7eb'), caja(138, 59, -31, 212, 64, 31, '#d1d5db')];
          p.push({ k: 'muelle', a: sum(bis, dir2(ap.pedal ?? 17), 50), b: [188, 6, 33] });
          for (const z of [-33, 33]) p.push(lin([bis[0], bis[1], z], [b[0], b[1], z], 4, '#64748b'));
          p.push(lin([b[0], b[1], -33], [b[0], b[1], 33], 6.5, '#64748b'));
          return p;
        },
      };
    }
    case 'barril':
      // Ladder barrel: barril de unos 93 cm con la escalera a la derecha (peldaños cada 18 cm); si no, el corrector de columna sobre la colchoneta
      if (o.has('escalera')) return {
        puntos: () => ({ cima: [120, 93, 0] }),
        prims: () => {
          const p: Prim[] = [caja(66, 0, -30, 174, 8, 30, GRIS), { k: 'perfil', pts: [[70, 8], [70, 60], [80, 74], [92, 85], [106, 91], [120, 93], [134, 91], [148, 85], [160, 74], [170, 60], [170, 8]], z0: -28, z1: 28, c: '#dfe4ea' }];
          for (const z of [-28, 28]) p.push(lin([174, 4, z], [214, 4, z], 3, GRIS), lin([214, 0, z], [214, 110, z], 4, GRIS));
          for (let y = 18; y <= 108; y += 18) p.push(lin([214, y, -28], [214, y, 28], 3.2, OSC));
          return p;
        },
      };
      return {
        puntos: () => ({ arco: [140, 28, 0] }),
        prims: () => [...(o.has('sinMat') ? [] : [caja(0, 0, -32, 245, 3, 32, MAT)]), { k: 'perfil', pts: [[95, 0], [104, 11], [114, 19], [126, 25], [140, 28], [154, 25], [166, 19], [176, 11], [185, 0]], z0: -28, z1: 28, c: '#dfe4ea' }],
      };
  }
}

// ---------- Cuerpo ----------
export interface Cuerpo {
  P: V3; col: V3[]; H: V3; cara: V3; pecho: number; lat: V3;
  cadera: Record<'pc' | 'pl', V3>; rodilla: Record<'pc' | 'pl', V3>; tobillo: Record<'pc' | 'pl', V3>; punta: Record<'pc' | 'pl', V3>;
  hombro: Record<'bc' | 'bl', V3>; codo: Record<'bc' | 'bl', V3>; muneca: Record<'bc' | 'bl', V3>;
  pieDir: Record<'pc' | 'pl', V3>;
}
interface Base { d: V3; f: V3; s: V3 }

function marcoPelvis(p: Pose): Marco {
  const u = dir2(p.t);
  const f: V3 = p.fr === 'z' ? [0, 0, 1] : p.fr === '-z' ? [0, 0, -1] : dir2(p.fr === 'cw' ? p.t - 90 : p.t + 90);
  return rotarM({ u, f, l: cross(u, f) }, p.giro || 0);
}
const tramo = (x: number | number[] | undefined, i: number) => (Array.isArray(x) ? x[i] ?? 0 : (x ?? 0) / 3);
/** Lado de la persona (1 izquierda, −1 derecha) que va como «pc»: el más cercano a quien mira; si empatan, el de arriba */
function ladoCercano(p: Pose): 1 | -1 {
  const l = marcoPelvis(p).l;
  if (Math.abs(l[2]) > 0.15) return l[2] > 0 ? 1 : -1;
  if (Math.abs(l[1]) > 0.15) return l[1] > 0 ? 1 : -1;
  return l[0] >= 0 ? 1 : -1;
}
function girar3(b: Base, e: V3, deg: number): Base { return deg ? { d: rot(b.d, e, deg), f: rot(b.f, e, deg), s: rot(b.s, e, deg) } : b; }
/** Tres giros de un miembro: flexión (d hacia f), abducción (d hacia fuera) y rotación externa (f hacia fuera) */
function orientar(b: Base, a: number[]): Base {
  let m = girar3(b, unit(cross(b.d, b.f)), a[0] || 0);
  m = girar3(m, unit(cross(m.d, m.s)), a[1] || 0);
  return girar3(m, unit(cross(m.f, m.s)), a[2] || 0);
}
function piernaFK(raiz: V3, b: Base, a: number[]) {
  const m = orientar(b, a), rod = sum(raiz, m.d, L.muslo), e = unit(cross(m.d, mul(m.f, -1)));
  const d2 = rot(m.d, e, a[3] || 0), f2 = rot(m.f, e, a[3] || 0), tob = sum(rod, d2, L.pierna);
  return { rod, tob, d2, f2 };
}
function brazoFK(raiz: V3, b: Base, a: number[]) {
  const m = orientar(b, a), codo = sum(raiz, m.d, L.brazo), e = unit(cross(m.d, m.f));
  return { codo, mun: sum(codo, rot(m.d, e, a[3] || 0), L.antebrazo) };
}
const pieRel = (d: V3, f: V3, pie: number): V3 => unit(sum(mul(f, Math.cos(pie * R)), d, Math.sin(pie * R)));
const pieFK = (a: number[], d2: V3, f2: V3): V3 => (a[5] !== undefined ? dir2(a[5]) : pieRel(d2, f2, a[4] ?? 0));
function ik(A: V3, T: V3, l1: number, l2: number, polo: V3): [V3, V3] {
  const n = unit(sub(T, A)), dist = Math.min(Math.max(largo(sub(T, A)), Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.15);
  let p = sub(polo, mul(n, dot(polo, n)));
  if (largo(p) < 1e-6) p = Math.abs(n[1]) < 0.9 ? cross(n, [0, 1, 0]) : cross(n, [1, 0, 0]);
  p = unit(p);
  const a = (l1 * l1 + dist * dist - l2 * l2) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [sum(sum(A, n, a), p, h), sum(A, n, dist)];
}

interface Ctx { pts: Record<string, V3>; lado: 1 | -1 }
const esArr = (m: Pierna | Brazo): m is number[] => Array.isArray(m);
const miembro = (p: Pose, k: Lado): Pierna | Brazo => p[k] ?? (k[0] === 'p' ? p.pc : p.bc);
/** «Delante» de un miembro que va hacia n: adonde apunta la rodilla doblada, girando con él alrededor del eje lateral del cuerpo */
function delante(n: V3, m: Marco): V3 {
  const a = cross(n, m.l);
  return unit(largo(a) < 0.05 ? sub(m.f, mul(n, dot(m.f, n))) : a);
}
/** Lleva v del miembro que iba hacia a al que va hacia b con el giro más corto (el doblez acompaña al miembro) */
function llevar(v: V3, a: V3, b: V3): V3 {
  const e = cross(a, b), s = largo(e);
  return s < 1e-6 ? v : rot(v, mul(e, 1 / s), Math.atan2(s, dot(a, b)) / R);
}
/** n: dirección del miembro (de la raíz al apoyo). «Delante» y «detrás» giran con él */
function poloV(pl: Polo | undefined, m: Marco, s: V3, def: Polo, n: V3): V3 {
  const x = pl ?? def;
  if (Array.isArray(x)) return x;
  if (x === 'f') return delante(n, m);
  if (x === 'b') return mul(delante(n, m), -1);
  return { u: m.u, d: mul(m.u, -1), fuera: s, dentro: mul(s, -1) }[x];
}
interface Mezcla { F: Marco; col: Curva; cab: Pose['cab']; h?: number; pecho: number; fk: Partial<Record<Lado, number[]>>; ik: Partial<Record<Lado, { o: V3; polo: (n: V3) => V3; pie?: V3 }>>; pie: Partial<Record<Lado, V3>>; pos: V3; junta: Junta }

/** Cuerpo completo de una pose (o de la mezcla de dos), en coordenadas del mundo */
function construir(p: Pose, ctx: Ctx, mez?: Mezcla): Cuerpo {
  const F = mez ? mez.F : marcoPelvis(p), col = mez ? mez.col : p.col || {}, cab = (mez ? mez.cab : p.cab) || {};
  // Columna y cabeza con la pelvis en el origen
  let m = F; const pc: V3[] = [[0, 0, 0]];
  for (let i = 0; i < 3; i++) { m = rotarM(inclinar(flexionar(m, tramo(col.f, i)), tramo(col.l, i)), tramo(col.r, i)); pc.push(sum(pc[i], m.u, L.columna[i])); }
  const hAbs = mez ? mez.h : p.h;
  const mc = hAbs !== undefined ? (() => { const u = dir2(hAbs), f = unit(sub(m.f, mul(u, dot(m.f, u)))); return { u, f, l: cross(u, f) }; })() : rotarM(inclinar(flexionar(m, cab.f || 0), cab.l || 0), cab.r || 0);
  const top = pc[3], H = sum(top, mc.u, L.cuello);
  const sP = mul(F.l, ctx.lado), sT = mul(m.l, ctx.lado);        // hacia fuera del lado «pc»
  const cad = { pc: mul(sP, L.cadera), pl: mul(sP, -L.cadera) };
  const hombroC = sum(top, m.u, -3), hom = { bc: sum(hombroC, sT, L.hombro), bl: sum(hombroC, sT, -L.hombro) };
  const baseP = (k: 'pc' | 'pl'): Base => ({ d: mul(F.u, -1), f: F.f, s: k === 'pc' ? sP : mul(sP, -1) });
  const baseB = (k: 'bc' | 'bl'): Base => ({ d: mul(m.u, -1), f: m.f, s: k === 'bc' ? sT : mul(sT, -1) });
  const angDe = (k: Lado): number[] | undefined => { if (mez) return mez.fk[k]; const x = miembro(p, k); return esArr(x) ? x : undefined; };
  const fkP: Partial<Record<'pc' | 'pl', ReturnType<typeof piernaFK>>> = {}, fkB: Partial<Record<'bc' | 'bl', ReturnType<typeof brazoFK>>> = {};
  for (const k of ['pc', 'pl'] as const) { const a = angDe(k); if (a) fkP[k] = piernaFK(cad[k], baseP(k), a); }
  for (const k of ['bc', 'bl'] as const) { const a = angDe(k); if (a) fkB[k] = brazoFK(hom[k], baseB(k), a); }
  // Junta del ancla con el cuerpo aún en el origen
  const junta = mez ? mez.junta : p.ancla[0];
  const sitio = (j: Junta): V3 | undefined => {
    if (j === 'pelvis') return [0, 0, 0];
    if (j === 'hombros') return top;
    if (j === 'cabeza') return H;
    const [n, k] = j.split(':') as [string, Lado];
    if (n === 'rodilla') return fkP[k as 'pc']?.rod;
    if (n === 'tobillo') return fkP[k as 'pc']?.tob;
    if (n === 'punta') { const x = fkP[k as 'pc']; return x && sum(x.tob, pieFK(angDe(k)!, x.d2, x.f2), L.pie); }
    if (n === 'codo') return fkB[k as 'bc']?.codo;
    return fkB[k as 'bc']?.mun;
  };
  const enOrigen = sitio(junta);
  if (!enOrigen) throw new Error(`Ancla ${junta} en un miembro por apoyo`);
  const destino = mez ? mez.pos : (() => { const a = p.ancla[1]; return Array.isArray(a) && a.length === 3 ? (a as V3) : resolver(a, ctx, undefined, enOrigen[2]); })();
  const T = sub(destino, enOrigen), mv = (x: V3) => sum(x, T);
  const c: Cuerpo = {
    P: mv([0, 0, 0]), lat: F.l, col: pc.map(mv), H: mv(H), cara: cab.n ? rot(mc.f, mc.l, cab.n) : mc.f, pecho: mez ? mez.pecho : p.pecho || 0,
    cadera: { pc: mv(cad.pc), pl: mv(cad.pl) }, hombro: { bc: mv(hom.bc), bl: mv(hom.bl) },
    rodilla: {} as Cuerpo['rodilla'], tobillo: {} as Cuerpo['tobillo'], punta: {} as Cuerpo['punta'], codo: {} as Cuerpo['codo'], muneca: {} as Cuerpo['muneca'], pieDir: {} as Cuerpo['pieDir'],
  };
  // Primero los miembros por ángulos (otros pueden apoyarse en ellos), después los de apoyo
  for (const k of ['pc', 'pl'] as const) {
    const fk = fkP[k]; if (!fk) continue;
    const pd = mez?.pie[k] ?? pieFK(angDe(k)!, fk.d2, fk.f2);
    c.rodilla[k] = mv(fk.rod); c.tobillo[k] = mv(fk.tob); c.pieDir[k] = pd; c.punta[k] = sum(c.tobillo[k], pd, L.pie);
  }
  for (const k of ['bc', 'bl'] as const) { const fk = fkB[k]; if (fk) { c.codo[k] = mv(fk.codo); c.muneca[k] = mv(fk.mun); } }
  // Las piernas que se apoyan en otra junta del cuerpo van después
  const dep = (k: 'pc' | 'pl') => { const m = miembro(p, k); return !mez && !esArr(m) && typeof m.o === 'object' && !Array.isArray(m.o) && 'j' in m.o ? 1 : 0; };
  for (const k of (['pc', 'pl'] as const).slice().sort((x, y) => dep(x) - dep(y))) {
    if (fkP[k]) continue;
    const raiz = c.cadera[k], ap = mez ? undefined : (miembro(p, k) as Apoyo);
    let obj: V3, polo: V3, pd: V3 | undefined;
    if (mez) { const x = mez.ik[k]!; obj = x.o; pd = x.pie; polo = x.polo(unit(sub(obj, raiz))); }
    else {
      pd = ap!.p !== undefined ? dir2(ap!.p) : undefined;
      obj = resolver(ap!.o, ctx, c, raiz[2]);
      if (ap!.punta && pd) obj = sum(obj, pd, -L.pie);
      polo = poloV(ap!.polo, F, k === 'pc' ? sP : mul(sP, -1), 'f', unit(sub(obj, raiz)));
    }
    const [rod, tob] = ik(raiz, obj, L.muslo, L.pierna, polo);
    if (!pd) { const d2 = unit(sub(tob, rod)), f2 = unit(sub(polo, mul(d2, dot(polo, d2)))); pd = pieRel(d2, f2, ap?.pie ?? 0); }
    c.rodilla[k] = rod; c.tobillo[k] = tob; c.pieDir[k] = pd; c.punta[k] = sum(tob, pd, L.pie);
  }
  for (const k of ['bc', 'bl'] as const) {
    if (fkB[k]) continue;
    const raiz = c.hombro[k];
    let obj: V3, polo: V3;
    if (mez) { const x = mez.ik[k]!; obj = x.o; polo = x.polo(unit(sub(obj, raiz))); }
    else { const ap = miembro(p, k) as Apoyo; obj = resolver(ap.o, ctx, c, raiz[2]); polo = poloV(ap.polo, m, k === 'bc' ? sT : mul(sT, -1), 'b', unit(sub(obj, raiz))); }
    const [codo, mun] = ik(raiz, obj, L.brazo, L.antebrazo, polo);
    c.codo[k] = codo; c.muneca[k] = mun;
  }
  return c;
}
function juntaDe(c: Cuerpo, j: Junta): V3 {
  if (j === 'pelvis') return c.P;
  if (j === 'hombros') return c.col[3];
  if (j === 'cabeza') return c.H;
  const [n, k] = j.split(':') as [keyof Cuerpo, string];
  const v = (c[n] as Record<string, V3>)[k];
  if (!v) throw new Error(`Junta ${j} aún sin calcular`);
  return v;
}
function resolver(a: Punto, ctx: Ctx, c: Cuerpo | undefined, z?: number): V3 {
  if (typeof a === 'string') { const v = ctx.pts[a]; if (!v) throw new Error(`Punto ${a} sin definir`); return z !== undefined ? [v[0], v[1], z] : v; }
  if (Array.isArray(a)) return a.length === 3 ? (a as V3) : [a[0], a[1], z ?? 0];
  const d = a.d || [0, 0, 0];
  if ('n' in a) { const v = ctx.pts[a.n]; if (!v) throw new Error(`Punto ${a.n} sin definir`); return [v[0] + d[0], v[1] + d[1], d[2] ? v[2] + d[2] : z ?? v[2]]; }
  if (!c) throw new Error('Junta como punto antes de tener cuerpo');
  return sum(juntaDe(c, a.j), d);
}

// ---------- Tiempo ----------
/** Duración del bucle completo (ms): cada pose se alcanza en d y se mantiene q */
export const duracion = (e: Esquema) => e.poses.reduce((a, p) => a + (p.d ?? 900) + (p.q ?? 0), 0);
const CACHE = new WeakMap<Esquema, { aps: Record<string, number>[]; lado: 1 | -1; geo: Geo; vista?: [number, number, number, number] }>();
function datos(e: Esquema) {
  let r = CACHE.get(e);
  if (!r) {
    const aps: Record<string, number>[] = []; let acc: Record<string, number> = {};
    for (let v = 0; v < 2; v++) e.poses.forEach((p, i) => { acc = { ...acc, ...(p.ap || {}) }; aps[i] = acc; });
    r = { aps, lado: ladoCercano(e.poses[0]), geo: geo(e) }; CACHE.set(e, r);
  }
  return r;
}
/** Estado en el instante t: cuerpo, aparato y pose de referencia */
export function estado(e: Esquema, tms: number) {
  const D = datos(e), ps = e.poses, n = ps.length, tot = duracion(e);
  let t = ((tms % tot) + tot) % tot, i = 1;
  for (; i < n; i++) { const d = (ps[i].d ?? 900) + (ps[i].q ?? 0); if (t < d) break; t -= d; }
  const j = i % n, p1 = ps[j], p0 = ps[i - 1], d = p1.d ?? 900, k = t >= d ? 1 : e.fluido ? Math.max(0, t / d) : suave(Math.max(0, t / d));
  const a0 = D.aps[i - 1], a1 = D.aps[j], ap: Record<string, number> = {};
  for (const key of new Set([...Object.keys(a0), ...Object.keys(a1)])) ap[key] = mezcla(a0[key] ?? a1[key], a1[key] ?? a0[key], k);
  const ctx: Ctx = { pts: D.geo.puntos(ap), lado: D.lado };
  return { cuerpo: entre(p0, p1, k, ctx), ap, pose: k < 0.5 ? p0 : p1, ctx };
}
/** Cuerpo entre dos poses (k de 0 a 1) con el aparato ya en su estado intermedio */
function entre(p0: Pose, p1: Pose, k: number, ctx: Ctx): Cuerpo {
  const B1 = construir(p1, ctx);
  if (k >= 1 || p0 === p1) return B1;
  const B0 = construir(p0, ctx), M0 = marcoPelvis(p0), M1 = marcoPelvis(p1);
  const F = marcoQ(slerp(quat(M0), quat(M1), k));
  const c0 = p0.col || {}, c1 = p1.col || {}, tri = (a: Curva['f'], b: Curva['f']) => [0, 1, 2].map((i) => mezcla(tramo(a, i), tramo(b, i), k));
  const col: Curva = { f: tri(c0.f, c1.f), l: tri(c0.l, c1.l), r: tri(c0.r, c1.r) };
  const h0 = p0.cab || {}, h1 = p1.cab || {}, cab = { f: mezcla(h0.f || 0, h1.f || 0, k), l: mezcla(h0.l || 0, h1.l || 0, k), r: mezcla(h0.r || 0, h1.r || 0, k), n: mezcla(h0.n || 0, h1.n || 0, k) };
  const angH = (B: Cuerpo) => Math.atan2(B.H[1] - B.col[3][1], B.H[0] - B.col[3][0]) / R;
  const h = p0.h === undefined && p1.h === undefined ? undefined : (() => { const a = p0.h ?? angH(B0); return mezcla(a, cerca(p1.h ?? angH(B1), a), k); })();
  const fk: Mezcla['fk'] = {}, ikm: Mezcla['ik'] = {}, pies: Mezcla['pie'] = {};
  for (const s of ['pc', 'pl', 'bc', 'bl'] as Lado[]) {
    const m0 = miembro(p0, s), m1 = miembro(p1, s), pierna = s[0] === 'p';
    if (esArr(m0) && esArr(m1)) {
      const r: number[] = [];
      for (let i = 0; i < 5; i++) { const a = m0[i] ?? 0; r.push(mezcla(a, cerca(m1[i] ?? 0, a), k)); }
      if (m0[5] !== undefined && m1[5] !== undefined) r[5] = mezcla(m0[5], cerca(m1[5], m0[5]), k);
      else if (m0[5] !== undefined || m1[5] !== undefined) pies[s] = unit(mezcla3(B0.pieDir[s as 'pc'], B1.pieDir[s as 'pc'], k));   // solo una fija el pie: se mezclan las direcciones
      fk[s] = r; continue;
    }
    const fin = (B: Cuerpo) => (pierna ? B.tobillo[s as 'pc'] : B.muneca[s as 'bc']), medio = (B: Cuerpo) => (pierna ? B.rodilla[s as 'pc'] : B.codo[s as 'bc']), raiz = (B: Cuerpo) => (pierna ? B.cadera[s as 'pc'] : B.hombro[s as 'bc']);
    // Hacia dónde está doblado en cada pose. En medio, cada doblez acompaña al miembro con el giro más corto y se mezclan:
    // así el codo y la rodilla no dan saltos. Si en una pose está casi recto no cuenta: manda la otra.
    const doblez = (B: Cuerpo) => {
      const a = raiz(B), n = unit(sub(fin(B), a)), v = sub(medio(B), a), q = sub(v, mul(n, dot(v, n)));
      return { n, q: largo(q) < 0.5 ? undefined : unit(q) };
    };
    const d0 = doblez(B0), d1 = doblez(B1), polo = (n: V3): V3 => {
      const q0 = d0.q && llevar(d0.q, d0.n, n), q1 = d1.q && llevar(d1.q, d1.n, n);
      const q = q0 && q1 ? mezcla3(q0, q1, k) : q0 || q1 || mul(delante(n, M1), pierna ? 1 : -1);
      return largo(q) < 0.05 ? q1! : q;
    };
    let o: V3;
    if (!esArr(m0) && !esArr(m1)) {
      const r0 = resolver(m0.o, ctx, B0, raiz(B0)[2]), r1 = resolver(m1.o, ctx, B1, raiz(B1)[2]);
      o = mezcla3(m0.punta && m0.p !== undefined ? sum(r0, dir2(m0.p), -L.pie) : r0, m1.punta && m1.p !== undefined ? sum(r1, dir2(m1.p), -L.pie) : r1, k);
    } else o = mezcla3(fin(B0), fin(B1), k);
    ikm[s] = { o, polo, pie: pierna ? unit(mezcla3(B0.pieDir[s as 'pc'], B1.pieDir[s as 'pc'], k)) : undefined };
  }
  // Posición: la misma junta de ancla en las dos poses si se puede; si no, la pelvis
  const j1 = p1.ancla[0], fija = (j: Junta) => !j.includes(':') || !!fk[j.split(':')[1] as Lado];
  const junta: Junta = j1 === p0.ancla[0] && fija(j1) ? j1 : 'pelvis';
  return construir(p1, ctx, { F, col, cab, h, pecho: mezcla(p0.pecho || 0, p1.pecho || 0, k), fk, ik: ikm, pie: pies, pos: mezcla3(juntaDe(B0, junta), juntaDe(B1, junta), k), junta });
}

// ---------- Dibujo ----------
interface Cam { r: V3; u: V3; d: V3 }
function camara(e: Esquema): Cam {
  const yaw = e.cam?.yaw ?? 0, pitch = e.cam?.pitch ?? 0, cy = Math.cos(yaw * R), sy = Math.sin(yaw * R), cp = Math.cos(pitch * R), sp = Math.sin(pitch * R);
  const r: V3 = [cy, 0, -sy], d: V3 = [sy * cp, sp, cy * cp];
  return { r, d, u: cross(d, r) };
}
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
function colorProf(k: number) {
  const a = [0x26, 0x33, 0x4f], b = [0xaa, 0xb5, 0xc9];
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
type P2 = [number, number];
function casco(ps: P2[]): P2[] {
  const p = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [], hi: P2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function zigzag(a: P2, b: P2, c = '#7c8db5'): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(8, Math.round(l / 3.2)) & ~1;
  const dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  let d = `M${f1(a[0])} ${f1(a[1])}`;
  for (let i = 1; i < n; i++) { const s = i % 2 ? 2.2 : -2.2; d += `L${f1(a[0] + dx * i + nx * s)} ${f1(a[1] + dy * i + ny * s)}`; }
  return `<path d="${d}L${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`;
}
const linea = (a: P2, b: P2, c: string, w: number) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const punto = (p: P2, r: number, c: string) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"/>`;
const poligono = (h: P2[], c: string, borde = '') => `<polygon points="${h.map((v) => `${f1(v[0])},${f1(v[1])}`).join(' ')}" fill="${c}"${borde}/>`;
function extrasFijos(e: Esquema): Prim[] {
  const r: Prim[] = [];
  for (const x of e.extras || []) {
    if (x.tipo === 'pared') r.push(caja(x.x! - 4, 0, -45, x.x!, 185, 45, '#e7e5e4'));
    else if (x.tipo === 'balon' && x.c) r.push({ k: 'bola', c: x.c, r: x.r || 32, color: '#bfdbfe' });
    else if ((x.tipo === 'cojin' || x.tipo === 'poste') && x.caja) r.push({ k: 'caja', a: x.caja[0], b: x.caja[1], c: x.tipo === 'poste' ? OSC : '#fde68a' });
    else if (x.tipo === 'rulo' && Array.isArray(x.a) && Array.isArray(x.b)) r.push({ k: 'lin', a: x.a as V3, b: x.b as V3, w: 2 * (x.r || 7.5), c: '#c4b5fd' });
  }
  return r;
}
interface Trazo { z: number; svg: string }

function escena(e: Esquema, tms: number, cam: Cam) {
  const { cuerpo: c, ap, pose, ctx } = estado(e, tms), D = datos(e);
  const pr = (p: V3): P2 => [dot(p, cam.r), -dot(p, cam.u)], pz = (p: V3) => dot(p, cam.d);
  let fondo = '';
  const puntos: P2[] = [];
  for (const q of D.geo.prims(ap).concat(extrasFijos(e))) {
    if (q.k === 'caja') {
      const cs: P2[] = [];
      for (const x of [q.a[0], q.b[0]]) for (const y of [q.a[1], q.b[1]]) for (const z of [q.a[2], q.b[2]]) cs.push(pr([x, y, z]));
      const h = casco(cs); puntos.push(...h); fondo += poligono(h, q.c);
    } else if (q.k === 'lin') { const a = pr(q.a), b = pr(q.b); puntos.push(a, b); fondo += linea(a, b, q.c, q.w); }
    else if (q.k === 'muelle') { const a = pr(q.a), b = pr(q.b); puntos.push(a, b); fondo += zigzag(a, b); }
    else if (q.k === 'bola') { const m = pr(q.c); puntos.push([m[0] - q.r, m[1] - q.r], [m[0] + q.r, m[1] + q.r]); fondo += `<circle cx="${f1(m[0])}" cy="${f1(m[1])}" r="${f1(q.r)}" fill="${q.color}" stroke="#93c5fd" stroke-width="1.2"/>`; }
    else { const cs: P2[] = []; for (const [x, y] of q.pts) cs.push(pr([x, y, q.z0]), pr([x, y, q.z1])); const h = casco(cs); puntos.push(...h); fondo += poligono(h, q.c, ` stroke="${GRIS}" stroke-width="1.2"`); }
  }
  // Trazos con profundidad: cuerpo, correas, muelles y bandas (de lejos a cerca; lo lejano, más claro)
  // Lo lejano se aclara según cuánto se aparta del plano medio del cuerpo hacia el fondo (no por estar más lejos a lo largo del cuerpo)
  const trazos: Trazo[] = [], ll = dot(c.lat, cam.d), tono = (p: V3) => colorProf(Math.min(1, Math.max(0, (-dot(sub(p, c.P), c.lat) * ll - 2.5) / 9)));
  const seg = (a: V3, b: V3, w: number) => { const m = mezcla3(a, b, 0.5); trazos.push({ z: pz(m), svg: linea(pr(a), pr(b), tono(m), w) }); };
  seg(c.col[0], c.col[1], 13); seg(c.col[1], c.col[2], 13.5 + c.pecho * 0.6); seg(c.col[2], c.col[3], 14 + c.pecho);
  seg(c.cadera.pc, c.cadera.pl, 10); seg(c.hombro.bc, c.hombro.bl, 8.5);
  seg(c.col[3], sum(c.col[3], unit(sub(c.H, c.col[3])), 10), 7);
  for (const k of ['pc', 'pl'] as const) { seg(c.cadera[k], c.rodilla[k], 8); seg(c.rodilla[k], c.tobillo[k], 7); seg(c.tobillo[k], c.punta[k], 5.5); }
  for (const k of ['bc', 'bl'] as const) { seg(c.hombro[k], c.codo[k], 6.5); seg(c.codo[k], c.muneca[k], 5.5); }
  {
    const h = pr(c.H), z = pz(c.H), cv: P2 = [dot(c.cara, cam.r), -dot(c.cara, cam.u)];
    trazos.push({ z, svg: `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="${L.cabeza}" fill="${tono(c.H)}"/>` + (dot(c.cara, cam.d) > -0.6 ? punto([h[0] + cv[0] * 5.5, h[1] + cv[1] * 5.5], 2.1, '#f1f5f9') : '') });
  }
  const finM = (s: 'manos' | 'pies' | 'pc' | 'bc'): V3[] => (s === 'manos' ? [c.muneca.bc, c.muneca.bl] : s === 'pies' ? [c.tobillo.pc, c.tobillo.pl] : s === 'pc' ? [c.tobillo.pc] : [c.muneca.bc]);
  if (pose.correas && ctx.pts.polea) for (const q of finM(pose.correas)) {
    const pol: V3 = [ctx.pts.polea[0], ctx.pts.polea[1], q[2] >= c.P[2] ? 32 : -32];
    trazos.push({ z: pz(q) + 0.5, svg: linea(pr(pol), pr(q), CUERDA, 1.4) + punto(pr(q), 2.3, CUERDA) });
  }
  if (pose.muelles) for (const q of finM(pose.muelles)) {
    const anc = ctx.pts[pose.muelles === 'manos' || pose.muelles === 'bc' ? 'muelleBrazos' : 'muellePiernas'];
    if (!anc) continue;
    const a: V3 = [anc[0], anc[1], q[2] >= c.P[2] ? 30 : -30], l = largo(sub(q, a)), m = sum(a, unit(sub(q, a)), Math.min(l * 0.5, 44));
    trazos.push({ z: pz(q) + 0.5, svg: zigzag(pr(a), pr(m)) + linea(pr(m), pr(q), CUERDA, 1.4) + punto(pr(q), 2.4, CUERDA) });
  }
  for (const x of e.extras || []) {
    if ((x.tipo === 'banda' || x.tipo === 'barra') && x.a && x.b) {
      let a = resolver(x.a, ctx, c), b = resolver(x.b, ctx, c);
      if (x.tipo === 'barra' && x.r) { const n = unit(sub(b, a)); a = sum(a, n, -x.r); b = sum(b, n, x.r); }
      trazos.push({ z: Math.max(pz(a), pz(b)) + 1, svg: x.tipo === 'banda' ? linea(pr(a), pr(b), '#f59e0b', 2.6) : linea(pr(a), pr(b), '#64748b', 4.5) });
    } else if (x.tipo === 'pesa' && x.a) {
      const a = resolver(x.a, ctx, c);
      trazos.push({ z: pz(a) + 1.5, svg: `<circle cx="${f1(pr(a)[0])}" cy="${f1(pr(a)[1])}" r="${f1(x.r || 4.2)}" fill="#0f766e" stroke="#f8fafc" stroke-width="0.8"/>` });
    } else if (x.tipo === 'aro' && x.a && x.b) {
      // Anillo de diámetro a–b en el plano que contiene a–b y n (por defecto la vertical)
      const a = resolver(x.a, ctx, c), b = resolver(x.b, ctx, c), m = mezcla3(a, b, 0.5), r = largo(sub(b, a)) / 2, e1 = unit(sub(b, a));
      const n = x.n || [0, 1, 0], e2 = unit(sub(n, mul(e1, dot(n, e1))));
      const ps = Array.from({ length: 24 }, (_, i) => pr(sum(sum(m, e1, r * Math.cos((i * 15) * R)), e2, r * Math.sin((i * 15) * R))));
      trazos.push({ z: Math.max(pz(a), pz(b)) + 0.5, svg: `<path d="M${ps.map((q) => `${f1(q[0])} ${f1(q[1])}`).join('L')}Z" fill="none" stroke="#d97706" stroke-width="2.4"/>` });
    }
  }
  trazos.sort((a, b) => a.z - b.z);
  const cuerpoPts = [c.P, ...c.col, c.H, ...Object.values(c.rodilla), ...Object.values(c.tobillo), ...Object.values(c.punta), ...Object.values(c.codo), ...Object.values(c.muneca)].map(pr);
  return { fondo, figura: trazos.map((t) => t.svg).join(''), puntos, cuerpoPts };
}

/** Encuadre fijo para todo el bucle (16:10), calculado con unas cuantas muestras */
export function vistaDe(e: Esquema): [number, number, number, number] {
  const D = datos(e);
  if (D.vista) return D.vista;
  const cam = camara(e), tot = duracion(e), pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const s = escena(e, (tot * i) / 24, cam); pts.push(...s.puntos, ...s.cuerpoPts); }
  let x0 = Math.min(...pts.map((p) => p[0])) - 14, y0 = Math.min(...pts.map((p) => p[1])) - 14;
  const x1 = Math.max(...pts.map((p) => p[0])) + 14, y1 = Math.max(...pts.map((p) => p[1])) + 8;
  let w = x1 - x0, h = y1 - y0;
  if (w / h > 1.6) { const extra = w / 1.6 - h; y0 -= extra * 0.7; h += extra; } else { const extra = h * 1.6 - w; x0 -= extra / 2; w += extra; }
  D.vista = [Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)];
  return D.vista;
}
/** Contenido del SVG (sin la etiqueta svg) en el instante t (ms) */
export function esquemaInterior(e: Esquema, tms: number): string {
  const [x, y, w, h] = vistaDe(e), s = escena(e, tms, camara(e));
  const suelo = (e.cam?.pitch ?? 0) < 60 ? `<line x1="${x}" y1="0.8" x2="${x + w}" y2="0.8" stroke="${GRIS}" stroke-width="1.5"/>` : '';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f8fafc"/>${suelo}${s.fondo}${s.figura}`;
}
/** SVG completo del esquema en el instante t (ms) */
export function esquemaSvg(e: Esquema, tms: number, ancho = 320): string {
  const [x, y, w, h] = vistaDe(e);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${ancho}" height="${Math.round((ancho * h) / w)}">${esquemaInterior(e, tms)}</svg>`;
}
/** Para los tests: cuerpo en el instante t */
export const cuerpoEn = (e: Esquema, tms: number) => estado(e, tms).cuerpo;
/** Para los tests: cuánto le falta a cada mano o pie para llegar a su apoyo, pose a pose (cm) */
export function faltaApoyo(e: Esquema): { pose: number; lado: Lado; cm: number }[] {
  const D = datos(e), r: { pose: number; lado: Lado; cm: number }[] = [];
  e.poses.forEach((p, i) => {
    const ctx: Ctx = { pts: D.geo.puntos(D.aps[i]), lado: D.lado }, c = construir(p, ctx);
    for (const k of ['pc', 'pl', 'bc', 'bl'] as Lado[]) {
      const m = miembro(p, k), pierna = k[0] === 'p';
      if (esArr(m)) continue;
      let o = resolver(m.o, ctx, c, (pierna ? c.cadera[k as 'pc'] : c.hombro[k as 'bc'])[2]);
      if (m.punta && m.p !== undefined) o = sum(o, dir2(m.p), -L.pie);
      r.push({ pose: i, lado: k, cm: largo(sub(o, pierna ? c.tobillo[k as 'pc'] : c.muneca[k as 'bc'])) });
    }
  });
  return r;
}
