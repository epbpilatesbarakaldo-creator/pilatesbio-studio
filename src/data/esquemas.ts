// Poses clave de los esquemas animados (engine/esquema.ts). Mundo en cm: x a la derecha, y hacia arriba con el
// suelo en 0 (la colchoneta arriba en 3), z hacia quien mira. Ángulos vistos de lado: 0 derecha, 90 arriba.
// Cada esquema sigue los pasos de «Enseñar» del ejercicio. «pc»/«bc» son la pierna y el brazo cercanos (o los de
// arriba si está tumbado de lado o de frente); «pl»/«bl», los lejanos.
import type { Apoyo, Esquema, Pose, V3 } from '../engine/esquema';

type P = Partial<Pose>;
const M = 3;                                  // altura de la colchoneta
const YS = M + 6.5;                           // pelvis tumbada boca arriba o boca abajo
const YC = 66 + 6.5;                          // pelvis tumbada en la mesa del cadillac

// ---------- Piernas y brazos frecuentes ----------
const MESA = [90, 0, 0, 90, 55];              // cadera y rodilla a 90°
const TOQUE = [46, 0, 0, 90, 62];             // la misma rodilla; baja por la cadera hasta tocar con la punta
const LARGA = [-3, 0, 0, 0, 20];              // pierna larga apoyada (supino)
const PRONO_P = [0, 0, 0, 0, 90];             // pierna larga en prono, empeine apoyado
const BRAZOS = [-4, 6, 0, 0];                 // brazos largos junto al cuerpo (supino)
const CRUZADAS = [80, 40, 90, 130, 30];       // sentado con piernas cruzadas: rodillas fuera, espinillas cruzadas delante
const pieSuelo = (x: number, dx = 60): Apoyo => ({ o: [x + dx, M + 3], p: 0 });
const nuca = (z: number): Apoyo => ({ o: { j: 'cabeza', d: [-2, -6, z] }, polo: 'fuera' });
const pelvisMano = (z: number): Apoyo => ({ o: { j: 'pelvis', d: [6, 9, z] }, polo: 'fuera' });
const frente = (z: number): Apoyo => ({ o: { j: 'cabeza', d: [-2, -8, z] }, polo: 'fuera' });

// ---------- Posiciones base (cabeza a la izquierda salvo que se diga) ----------
/** Supino con rodillas dobladas y pies apoyados */
const sup = (x: number, e: P = {}, y = YS): Pose => ({ t: 180, fr: 'cw', cab: { f: 10 }, ancla: ['pelvis', [x, y]], pc: pieSuelo(x), bc: BRAZOS, d: 900, ...e });
/** Supino apoyado en los hombros (para puentes): la pelvis sube con t > 180 */
const supH = (xh: number, t: number, e: P = {}, y = YS): Pose => ({ t, fr: 'cw', h: 172, ancla: ['hombros', [xh, y]], pc: pieSuelo(xh + 50), bc: { o: [xh + 52, y - 3.5], polo: 'fuera' }, d: 900, ...e });
/** Prono, frente apoyada */
const pro = (x: number, e: P = {}): Pose => ({ t: 180, fr: 'ccw', cab: { f: -10 }, ancla: ['pelvis', [x, YS]], pc: PRONO_P, bc: [176, 10, 0, 0], d: 900, ...e });
/** Cuadrupedia con la rodilla cercana en x */
const cuad = (x: number, e: P = {}): Pose => ({ t: 167, fr: 'ccw', ancla: ['rodilla:pc', [x, M + 5]], pc: [77, 0, 0, 90, 90], bc: { o: [x - 46, M + 2.8] }, d: 900, ...e });
/** Tumbado sobre el lado derecho mirando a quien mira, brazo de abajo bajo la cabeza */
const lat = (x: number, y = M, e: P = {}): Pose => ({ t: 177, fr: 'z', cab: { l: -6 }, ancla: ['pelvis', [x, y + 20]], pc: [0, -8, 0, 0, 70], pl: [0, 4, 0, 0, 70], bc: [0, 14, 0, 0], bl: [180, 0, 0, 0], d: 900, ...e });
/** Sentado de lado sobre la cadera derecha, piernas dobladas hacia la derecha y mano derecha en el suelo */
const sentadoLado = (e: P = {}): Pose => ({ t: 115, fr: 'z', ancla: ['rodilla:pl', [184, M + 5]], pc: [0, 58, 0, 90, 90], pl: [0, -62, 0, 90, 90], bl: { o: [112, M + 2.8], polo: 'b' }, bc: [0, 20, 0, 0], d: 900, ...e });
/** Plancha lateral sobre la rodilla de abajo y la mano: cabeza, pelvis y rodillas en línea */
const rodillaLado = (t: number, e: P = {}): Pose => ({ t, fr: 'z', ancla: ['rodilla:pl', [184, M + 5]], pc: [0, -4, 0, 90, 90], pl: [0, 0, 0, 90, 90], bl: { o: [112, M + 2.8], polo: 'b' }, bc: [0, 20, 0, 0], d: 1200, ...e });
/** De pie mirando a la derecha */
const pie = (x: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['tobillo:pc', [x, M + 3]], pc: [0, 0, 0, 0, 0, 0], bc: [0, 6, 0, 0], d: 900, ...e });
/** De pie de frente */
const pieF = (x: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['tobillo:pl', [x, M + 3]], pc: [0, 0, 0, 0, 0], bc: [0, 10, 0, 0], d: 900, ...e });
/** Sentado en la colchoneta mirando a la derecha, piernas largas */
const sen = (x: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', [x, M + 9]], pc: [90, 0, 0, 0, 0], bc: [0, 12, 0, 0], d: 900, ...e });
/** De rodillas erguido mirando a la derecha */
const rod = (x: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['rodilla:pc', [x, M + 5]], pc: [0, 0, 0, 90, 90], bc: [0, 6, 0, 0], d: 900, ...e });
/** Supino en el suelo con la cabeza a la derecha (ejercicios con los pies en el pedal de la silla) */
const supD = (x: number, e: P = {}): Pose => ({ t: 0, fr: 'ccw', cab: { f: 10 }, ancla: ['pelvis', [x, YS]], pc: { o: 'pedal', p: 112, punta: true }, bc: BRAZOS, d: 1000, ...e });
const circulo = (n: number, f: (a: number) => Pose): Pose[] => Array.from({ length: n }, (_, i) => f((360 * i) / n));
const R = Math.PI / 180;

export const ESQUEMAS: Record<string, Esquema> = {
  // ======================= Los 50 más usados =======================
  mat_toe_taps: { aparato: 'mat', poses: [
    sup(150, { pc: MESA, d: 800, q: 250 }),
    sup(150, { pc: TOQUE, pl: MESA, d: 1000, q: 150 }),
    sup(150, { pc: MESA, q: 250 }),
    sup(150, { pc: MESA, pl: TOQUE, d: 1000, q: 150 }),
  ] },
  ref_bridge_march: (() => {
    const talon: Apoyo = { o: 'talonBarra', p: 80 }, arriba: Apoyo = { o: [235, 96], p: 80 };
    const pu = (e: P): Pose => ({ t: 214, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: talon, bc: [-3, 6, 0, 0], d: 800, ...e });
    return { aparato: 'reformer', poses: [pu({ t: 180, d: 1200, q: 400 }), pu({ d: 1500, q: 400 }), pu({ pc: arriba, pl: talon }), pu({ q: 200 }), pu({ pc: talon, pl: arriba }), pu({ q: 200 })] };
  })(),
  cad_arm_arcs: { aparato: 'cadillac', poses: [
    sup(125, { pc: { o: [186, 69], p: 0 }, bc: [90, 0, 0, 0], muelles: 'manos', d: 1200, q: 300 }, YC),
    sup(125, { pc: { o: [186, 69], p: 0 }, bc: [0, 6, 0, 0], muelles: 'manos', d: 1500, q: 300 }, YC),
  ] },
  chair_going_up_front: { aparato: 'silla', poses: [
    { t: 108, fr: 'ccw', ancla: ['pelvis', [228, 96]], pc: { o: [192, 67], p: 180 }, pl: { o: 'pedal', p: 205, punta: true }, bc: [12, 8, 0, 15], ap: { pedal: 3 }, d: 1000, q: 400 },
    { t: 95, fr: 'ccw', ancla: ['pelvis', [200, 140]], pc: { o: [192, 67], p: 180 }, pl: { o: 'pedal', p: 235, punta: true }, bc: [5, 8, 0, 5], ap: { pedal: 30 }, d: 1600, q: 500 },
  ] },
  ref_arm_arcs: { aparato: 'reformer', poses: [
    { t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: MESA, bc: [90, 4, 0, 0], correas: 'manos', ap: { carro: 0.12 }, d: 1200, q: 300 },
    { t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: MESA, bc: [2, 8, 0, 0], correas: 'manos', ap: { carro: 0.5 }, d: 1500, q: 300 },
  ] },
  cad_tower_prep: (() => {
    const p = (barra: number, e: P = {}): Pose => ({ t: 0, fr: 'ccw', cab: { f: 10 }, ancla: ['pelvis', [170, YC]], pc: { o: { n: 'barra', d: [6, 4, 0] }, p: 180, polo: [-1, 0.4, 0] }, bc: BRAZOS, ap: { barra }, d: 1200, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [p(165), p(146, { d: 1400 })] };
  })(),
  acc_banda_puente_abd: (() => {
    const p = (t: number, abre: number, e: P = {}): Pose => supH(100, t, { pc: { o: [210, M + 3], p: 0, polo: [0, 1, abre] }, pl: { o: [210, M + 3], p: 0, polo: [0, 1, -abre] }, ...e });
    return { aparato: 'mat', cam: { yaw: 28, pitch: 14 }, extras: [{ tipo: 'banda', a: { j: 'rodilla:pc', d: [-4, -4, 0] }, b: { j: 'rodilla:pl', d: [-4, -4, 0] } }], poses: [
      p(180, 0.1, { q: 300 }), p(207, 0.55, { d: 1300, q: 1000 }),
    ] };
  })(),
  cad_side_leg_springs: { aparato: 'cadillac', opc: ['muelleArriba'], poses: [
    lat(140, 66, { pc: [0, 30, 0, 0, 70], muelles: 'pc', d: 1000, q: 300 }),
    lat(140, 66, { pc: [0, -6, 0, 0, 70], muelles: 'pc', d: 1300, q: 300 }),
  ] },
  sc_single_bridge: { aparato: 'barril', poses: [
    supH(33, 180, { pc: { o: [136, 33], p: 70 }, pl: [90, 0, 0, 0, 50], q: 300 }),
    supH(33, 205, { pc: { o: [136, 33], p: 70 }, pl: [65, 0, 0, 0, 50], d: 1300, q: 700 }),
  ] },
  fund_unipodal: { aparato: 'mat', cam: { yaw: 35, pitch: 8 }, poses: [
    pieF(141, { pl: [0, 0, 0, 0, 0], q: 600 }),
    pieF(141, { pc: [40, 0, 0, 75, 20], pl: [0, -3, 0, 0, 0], d: 1000, q: 2000 }),
  ] },
  ref_straps_adductor_stretch: (() => {
    const p = (abd: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: [88, abd, abd / 3, 0, 40], bc: [-3, 8, 0, 0], correas: 'pies', ap: { carro: 0.15 }, d: 1000, q: 300, ...e });
    return { aparato: 'reformer', cam: { yaw: 50, pitch: 14 }, poses: [p(4), p(38, { d: 1500, q: 900 })] };
  })(),
  acc_banda_side_bend_prep: { aparato: 'mat', extras: [{ tipo: 'banda', a: { j: 'muneca:bc' }, b: [200, 4, 0] }], poses: [
    sentadoLado({ bc: [0, 25, 0, 20], q: 300 }),
    rodillaLado(150, { col: { l: [-4, -10, -12] }, bc: [0, 168, 0, 0], d: 1400, q: 600 }),
  ] },
  mat_arm_arcs: { aparato: 'mat', poses: [
    sup(150, { bc: [90, 0, 0, 0], d: 1000, q: 300 }),
    sup(150, { bc: [165, 0, 0, 0], d: 1300, q: 300 }),
  ] },
  sc_bridge: (() => {
    const pie2: Apoyo = { o: [134, 33], p: 70 };
    return { aparato: 'barril', poses: [
      supH(33, 180, { pc: pie2, q: 300 }),
      supH(33, 214, { pc: pie2, col: { f: [0, 16, 14] } }),
      supH(33, 205, { pc: pie2, d: 700, q: 700 }),
      supH(33, 214, { pc: pie2, col: { f: [0, 16, 14] } }),
    ] };
  })(),
  mat_twist: { aparato: 'mat', poses: [
    sentadoLado({ bc: [0, 25, 0, 20], q: 300 }),
    { t: 157, fr: 'z', ancla: ['tobillo:pl', [226, M + 6]], pc: [0, -6, 0, 0, 60], pl: [0, 0, 0, 0, 60], bl: { o: [110, M + 2.8], polo: 'b' }, bc: [0, 95, 0, 0], d: 1300, q: 400 },
    { t: 157, fr: 'z', col: { r: [-6, -14, -20] }, ancla: ['tobillo:pl', [226, M + 6]], pc: [0, -6, 0, 0, 60], pl: [0, 0, 0, 0, 60], bl: { o: [110, M + 2.8], polo: 'b' }, bc: [100, -50, 0, 0], d: 1200, q: 400 },
    { t: 157, fr: 'z', ancla: ['tobillo:pl', [226, M + 6]], pc: [0, -6, 0, 0, 60], pl: [0, 0, 0, 0, 60], bl: { o: [110, M + 2.8], polo: 'b' }, bc: [0, 95, 0, 0], d: 1100, q: 300 },
  ] },
  ref_lunge: { aparato: 'reformer', opc: ['plataforma'], poses: [
    { t: 40, fr: 'cw', ancla: ['pelvis', [178, 98]], pc: { o: [214, 47], p: 0 }, pl: { o: { n: 'carro', d: [-16, 6, 0] }, p: 95 }, bc: { o: 'barra' }, ap: { carro: 0 }, d: 1000, q: 300 },
    { t: 38, fr: 'cw', ancla: ['pelvis', [165, 90]], pc: { o: [214, 47], p: 0 }, pl: { o: { n: 'carro', d: [-16, 6, 0] }, p: 95 }, bc: { o: 'barra' }, ap: { carro: 0.55 }, d: 1500, q: 600 },
  ] },
  ref_mermaid: (() => {
    const p = (carro: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', { n: 'carro', d: [32, 9, 0] }], pc: CRUZADAS, bc: { o: 'barra', polo: 'd' }, bl: [0, 165, 0, 10], ap: { carro }, d: 1000, q: 300, ...e });
    return { aparato: 'reformer', poses: [p(0.05), p(0.6, { col: { l: [8, 14, 16] }, bl: [0, 178, 0, 5], d: 1600, q: 600 })] };
  })(),
  // Manual de suelo, pág. 2: pierna y brazo del mismo lado; el brazo cruza hacia la otra mano y giran las costillas
  fund_costal_oposicion: (() => {
    const T = [0, 88, 0, 0], quieta: Apoyo = { o: [103, M + 3, -72.4], polo: 'u' }, larga: Apoyo = { o: [232, 7], p: 70 };
    const p = (r: number, e: P = {}): Pose => sup(150, { col: { r: [r * 0.1, r * 0.35, r * 0.55] }, cab: { f: 10, r: r * 0.4 }, bc: T, bl: quieta, pl: pieSuelo(150), d: 900, ...e });
    const media = (e: P = {}): Pose => p(10, { pc: { o: [221, 6], p: 40 }, bc: [90, 0, 0, 0], ...e });
    return { aparato: 'mat', cam: { yaw: 40, pitch: 32 }, poses: [p(0, { q: 400 }), media(), p(30, { pc: larga, bc: { o: [102, 27, -39], polo: 'u' }, q: 800 }), media()] };
  })(),
  acc_fitball_equilibrio: (() => {
    const p = (e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [150, 73]], pc: { o: [172, 6, 38], polo: 'f' }, pl: { o: [128, 6, 38], polo: 'f' }, bc: { o: { j: 'pelvis', d: [16, 10, 0] }, polo: 'fuera' }, bl: { o: { j: 'pelvis', d: [-16, 10, 0] }, polo: 'fuera' }, d: 900, q: 500, ...e });
    return { aparato: 'mat', opc: ['sinMat'], extras: [{ tipo: 'balon', c: [150, 32, 0], r: 32 }], poses: [p(), p({ pc: { o: [175, 17, 44], polo: 'f' }, d: 1000, q: 1200 })] };
  })(),
  mat_hip_flexor_kneeling: { aparato: 'mat', extras: [{ tipo: 'cojin', caja: [[114, 3, -14], [142, 8, 14]] }], poses: [
    { t: 90, fr: 'cw', ancla: ['rodilla:pl', [128, 13]], pl: [0, 0, 0, 90, 90], pc: { o: [186, 6], p: 0 }, bc: { o: { j: 'rodilla:pc', d: [-16, 9, 2] } }, bl: { o: { j: 'rodilla:pc', d: [-20, 9, -10] } }, d: 900, q: 500 },
    { t: 90, fr: 'cw', ancla: ['rodilla:pl', [128, 13]], pl: [-18, 0, 0, 72, 90], pc: { o: [186, 6], p: 0 }, bc: { o: { j: 'rodilla:pc', d: [-16, 9, 2] } }, bl: { o: { j: 'rodilla:pc', d: [-20, 9, -10] } }, d: 1400, q: 1000 },
  ] },
  ref_jump_chest_lift: (() => {
    const tabla: Apoyo = { o: { n: 'tabla', d: [-4, 0, 0] }, p: 90 };
    const p = (carro: number, pc: Pose['pc'], d: number, q = 0): Pose => ({ t: 180, fr: 'cw', col: { f: [0, 12, 16] }, cab: { f: 18 }, ancla: ['pelvis', 'cadera'], pc, bc: [25, 6, 0, 0], ap: { carro }, d, q });
    return { aparato: 'reformer', opc: ['tabla'], poses: [
      p(0, tabla, 700, 200), p(0.42, tabla, 420), p(0.5, { o: { n: 'tabla', d: [-14, 2, 0] }, p: 80 }, 260), p(0.42, tabla, 260),
    ] };
  })(),
  cad_side_leg_circles: { aparato: 'cadillac', opc: ['muelleArriba'], cam: { yaw: 18, pitch: 22 }, fluido: true, poses:
    circulo(8, (a) => lat(140, 66, { pc: [16 * Math.cos(a * R), 26 + 9 * Math.sin(a * R), 0, 0, 70], muelles: 'pc', d: 380 })) },
  acc_banda_pallof: (() => {
    const p = (dx: number, e: P = {}): Pose => pie(150, { pl: [0, 6, 0, 0, 0, 0], bc: { o: { j: 'hombros', d: [dx, -16 + dx / 8, 0] }, polo: 'd' }, d: 900, q: 400, ...e });
    return { aparato: 'mat', cam: { yaw: 30, pitch: 15 }, extras: [{ tipo: 'poste', caja: [[157, 0, -96], [163, 125, -90]] }, { tipo: 'banda', a: [160, 108, -92], b: { j: 'muneca:bc' } }], poses: [p(14), p(52, { d: 1100, q: 800 })] };
  })(),
  mat_thigh_stretch: { aparato: 'mat', poses: [
    rod(150, { bc: [90, 0, 0, 0], d: 900, q: 300 }),
    rod(150, { t: 122, pc: [0, 0, 0, 122, 90], bc: [58, 0, 0, 0], d: 1400, q: 500 }),
  ] },
  cad_single_bridge_bar: (() => {
    const pieB: Apoyo = { o: { n: 'barra', d: [-4, 5, 0] }, p: 10 };
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [
      supH(60, 180, { pc: pieB, pl: [90, 0, 0, 0, 50], ap: { barra: 195 }, q: 300 }, YC),
      supH(60, 205, { pc: pieB, pl: [65, 0, 0, 0, 50], d: 1300, q: 700 }, YC),
    ] };
  })(),
  chair_side_plank_knee: { aparato: 'silla', poses: [
    { t: 142, fr: 'z', col: { l: [-6, -8, -6] }, ancla: ['rodilla:pl', [300, 6]], pc: [0, -10, 0, 90, 90], pl: [0, 16, 0, 90, 90], bl: { o: 'pedal', polo: 'b' }, bc: [0, 20, 0, 0], ap: { pedal: 8 }, d: 1000, q: 300 },
    { t: 132, fr: 'z', ancla: ['rodilla:pl', [300, 6]], pc: [0, -6, 0, 90, 90], pl: [0, 0, 0, 90, 90], bl: { o: 'pedal', polo: 'b' }, bc: [0, 20, 0, 0], ap: { pedal: 8 }, d: 1200, q: 1200 },
  ] },
  cad_seated_rotation: (() => {
    const p = (r: number, abd: number, e: P = {}): Pose => ({ t: 90, fr: 'z', col: { r: [r * 0.15, r * 0.35, r * 0.5] }, ancla: ['pelvis', [120, 75]], pc: CRUZADAS, bc: [90, abd, 0, 8], bl: [0, 10, 0, 60], muelles: 'bc', d: 900, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['muelleBajo'], cam: { pitch: 90 }, poses: [p(0, -45), p(40, 70, { d: 1400, q: 600 })] };
  })(),
  sc_toe_taps: (() => {
    const p = (pc: number[], pl: number[], d: number, q: number): Pose => ({ t: 195, fr: 'cw', col: { f: [0, -12, -12] }, h: 178, ancla: ['pelvis', [140, 34.5]], pc, pl, bc: [0, 25, 0, 0], d, q });
    const mesa = [75, 0, 0, 90, 55], baja = [30, 0, 0, 90, 55];
    return { aparato: 'barril', poses: [p(mesa, mesa, 900, 300), p(baja, mesa, 1100, 200), p(mesa, mesa, 900, 300), p(mesa, baja, 1100, 200)] };
  })(),
  chair_footwork_heels: (() => {
    const p = (pedal: number): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', 'borde'], pc: { o: { n: 'pedal', d: [-3, 5, 0] }, p: 70 }, bc: { o: [178, 66.5] }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', poses: [p(17), p(3)] };
  })(),
  chair_footwork_v: (() => {
    const p = (pedal: number): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', 'borde'], pc: { o: { n: 'pedal', d: [0, 0, -5] }, p: -24, punta: true, polo: [0.6, 0.5, 0.6] }, pl: { o: { n: 'pedal', d: [0, 0, 5] }, p: -24, punta: true, polo: [0.6, 0.5, -0.6] }, bc: { o: [178, 66.5] }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', cam: { yaw: 30, pitch: 16 }, poses: [p(17), p(3)] };
  })(),
  chair_bridge_single: (() => {
    const xh = 336, apoyo = (p: number): Apoyo => ({ o: 'pedal', p, punta: true });
    const pu = (t: number, e: P): Pose => ({ t, fr: 'ccw', h: 8, ancla: ['hombros', [xh, YS]], pc: apoyo(112), bc: { o: [xh - 52, M + 3], polo: 'fuera' }, d: 900, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [
      pu(0, { ap: { pedal: 17 }, q: 300 }), pu(-25, { d: 1200, q: 300 }), pu(-25, { pl: MESA }), pu(-25, { pl: MESA, pc: apoyo(150), ap: { pedal: 4 }, d: 700 }),
      pu(-25, { pl: MESA, ap: { pedal: 17 }, d: 700 }), pu(-25, { pl: MESA, pc: apoyo(150), ap: { pedal: 4 }, d: 700 }), pu(-25, { pl: MESA, ap: { pedal: 17 }, d: 700 }), pu(-25, { q: 300 }),
    ] };
  })(),
  chair_supine_frog: (() => {
    const p = (pedal: number, pp: number): Pose => supD(300, { pc: { o: { n: 'pedal', d: [8, 4, -6] }, p: pp, polo: [0.2, 0.6, 1] }, pl: { o: { n: 'pedal', d: [8, 4, 6] }, p: pp, polo: [0.2, 0.6, -1] }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', opc: ['mat'], cam: { yaw: 25, pitch: 20 }, poses: [p(17, 120), p(4, 150)] };
  })(),
  cad_pelvic_curl_bar: (() => {
    const pieB: Apoyo = { o: { n: 'barra', d: [-4, 5, 0] }, p: 10 };
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [
      supH(60, 180, { pc: pieB, ap: { barra: 195 }, d: 800, q: 300 }, YC),
      supH(60, 186, { pc: pieB, d: 700, q: 200 }, YC),
      supH(60, 212, { pc: pieB, col: { f: [0, 16, 14] }, d: 900 }, YC),
      supH(60, 205, { pc: pieB, d: 700, q: 700 }, YC),
      supH(60, 212, { pc: pieB, col: { f: [0, 16, 14] }, d: 900 }, YC),
    ] };
  })(),
  chair_seated_pumping: (() => {
    const p = (pedal: number): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', [188, 70]], pc: { o: 'pedal', p: -24, punta: true }, bc: { o: [172, 66.5] }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', poses: [p(17), p(3)] };
  })(),
  mat_side_plank_forearm: { aparato: 'mat', poses: [
    { t: 146, fr: 'z', ancla: ['pelvis', [150, 21]], pc: { o: [226, 14], p: 0, polo: 'f' }, pl: { o: [230, 7], p: 0, polo: 'f' }, bl: { o: [110, M + 3, 26], polo: 'd' }, bc: [0, 12, 0, 0], d: 900, q: 400 },
    { t: 166, fr: 'z', ancla: ['pelvis', [160, 40]], pc: { o: [226, 14], p: 0, polo: 'f' }, pl: { o: [230, 7], p: 0, polo: 'f' }, bl: { o: [110, M + 3, 26], polo: 'd' }, bc: [0, 12, 0, 0], d: 1300, q: 1500 },
  ] },
  chair_supine_footwork: (() => {
    const p = (pedal: number, pp: number): Pose => supD(305, { pc: { o: 'pedal', p: pp, punta: true }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', opc: ['mat'], poses: [p(17, 112), p(3, 158)] };
  })(),
  ref_side_footwork: (() => {
    const p = (carro: number, e: P = {}): Pose => ({ t: 177, fr: 'z', cab: { l: -10 }, ancla: ['pelvis', { n: 'carro', d: [39, 20, 0] }], pc: { o: [232, 82], pie: 0 }, pl: [70, 4, 0, 105, 50], bc: [0, 14, 0, 0], bl: [150, 0, 0, 110], ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', poses: [p(0), p(0.6, { d: 1300, q: 300 })] };
  })(),
  ref_pulling_straps: (() => {
    const p = (carro: number, bc: number[], e: P = {}): Pose => ({ t: 180, fr: 'ccw', cab: { f: -8 }, ancla: ['pelvis', { n: 'cajaX', d: [82, 6.5, 0] }], pc: [0, 0, 0, 0, 80], bc, correas: 'manos', ap: { carro }, d: 900, q: 300, ...e });
    return { aparato: 'reformer', opc: ['caja'], poses: [p(0.08, [140, 10, 0, 0]), p(0.45, [-8, 12, 0, 0], { d: 1300 }), p(0.5, [-12, 12, 0, 0], { col: { f: [0, -6, -10] }, cab: { f: -4 }, q: 600 })] };
  })(),
  ref_side_plank: { aparato: 'reformer', opc: ['plataforma'], poses: [
    { t: 24, fr: 'z', ancla: ['rodilla:pl', { n: 'carro', d: [10, 5, 0] }], pc: [0, 8, 0, 90, 0], pl: [0, 0, 0, 90, 0], bl: { o: [236, 47], polo: 'b' }, bc: [0, 20, 0, 0], d: 1000, q: 600 },
    { t: 26, fr: 'z', ancla: ['tobillo:pl', { n: 'carro', d: [-20, 4, 0] }], pc: [0, 6, 0, 0, 20], pl: [0, 0, 0, 0, 20], bl: { o: [236, 47], polo: 'b' }, bc: [0, 90, 0, 0], d: 1300, q: 1500 },
  ] },
  chair_scapular_push: (() => {
    const p = (pedal: number, e: P = {}): Pose => ({ t: 148, fr: 'ccw', ancla: ['rodilla:pc', [276, 8]], pc: [58, 0, 0, 90, 90], bc: { o: 'pedal' }, ap: { pedal }, d: 1000, q: 300, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [p(7), p(3, { col: { f: [0, 6, 10] }, d: 1100 })] };
  })(),
  chair_kneeling_plank: { aparato: 'silla', opc: ['mat'], poses: [
    { t: 150, fr: 'ccw', ancla: ['rodilla:pc', [282, 8]], pc: [60, 0, 0, 90, 90], bc: { o: 'pedal' }, ap: { pedal: 10 }, d: 1000, q: 300 },
    { t: 129, fr: 'ccw', ancla: ['rodilla:pc', [282, 8]], pc: [0, 0, 0, 51, 90], bc: { o: 'pedal' }, ap: { pedal: 10 }, d: 1300, q: 400 },
    { t: 129, fr: 'ccw', ancla: ['rodilla:pc', [282, 8]], pc: [0, 0, 0, 51, 90], bc: { o: 'pedal' }, pecho: 3, ap: { pedal: 10 }, d: 1300, q: 200 },
    { t: 129, fr: 'ccw', ancla: ['rodilla:pc', [282, 8]], pc: [0, 0, 0, 51, 90], bc: { o: 'pedal' }, ap: { pedal: 10 }, d: 1300, q: 300 },
  ] },
  chair_supine_single_leg: (() => {
    const p = (pedal: number, pp: number): Pose => supD(300, { pc: { o: 'pedal', p: pp, punta: true }, pl: MESA, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', opc: ['mat'], poses: [p(17, 112), p(3, 158)] };
  })(),
  cad_leg_walking: (() => {
    const p = (a: number, b: number): Pose => sup(100, { pc: [a, 0, 0, 0, 40], pl: [b, 0, 0, 0, 40], muelles: 'pies', d: 650, q: 100 }, YC);
    return { aparato: 'cadillac', poses: [p(68, 52), p(52, 68)] };
  })(),
  chair_side_leg_press: (() => {
    const p = (pedal: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['tobillo:pc', [266, 6]], pc: [0, 0, 0, 0, 0], pl: { o: { n: 'pedal', d: [3, 3, 0] }, polo: 'f', pie: 30 }, bc: [0, 40, 0, 0], ap: { pedal }, d: 1000, q: 300, ...e });
    return { aparato: 'silla', poses: [p(17), p(4, { d: 1100 })] };
  })(),
  mat_mermaid: (() => {
    const p = (e: P): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [150, M + 9]], pc: CRUZADAS, bc: [0, 20, 0, 10], bl: { o: [118, M + 2.8], polo: 'b' }, d: 900, q: 300, ...e });
    return { aparato: 'mat', poses: [p({}), p({ bc: [0, 172, 0, 0], d: 1000 }), p({ col: { l: [-6, -14, -16] }, bc: [0, 180, 0, 0], bl: { o: [100, M + 2.8], polo: 'b' }, d: 1300, q: 600 }), p({ bc: [0, 172, 0, 0], d: 1100, q: 200 })] };
  })(),
  acc_fitball_puente_unipodal: { aparato: 'mat', extras: [{ tipo: 'balon', c: [207, 30, 0], r: 27 }], poses: [
    supH(96, 180, { pc: { o: [186, 54], p: 60 }, pl: [90, 0, 0, 0, 50], q: 300 }),
    supH(96, 202, { pc: { o: [186, 54], p: 60 }, pl: [68, 0, 0, 0, 50], d: 1300, q: 900 }),
  ] },
  ref_stomach_twist: (() => {
    const p = (carro: number, r: number, e: P = {}): Pose => ({ t: 92, fr: 'cw', col: { r: [r * 0.15, r * 0.35, r * 0.5] }, ancla: ['pelvis', { n: 'carro', d: [30, 9, 0] }], pc: { o: { n: 'barra', d: [-2, 3, 0] }, p: 60, punta: true }, bc: [80, 10, 0, 10], ap: { carro }, d: 1000, q: 200, ...e });
    return { aparato: 'reformer', poses: [p(0, 0), p(0.55, 45, { d: 1300, q: 500 })] };
  })(),
  chair_going_up_side: { aparato: 'silla', poses: [
    { t: 90, fr: 'z', ancla: ['pelvis', [232, 92]], pl: { o: [200, 67], polo: [0.5, 0.2, 1], pie: 0 }, pc: { o: 'pedal', polo: 'f', pie: 0 }, bc: [0, 30, 0, 0], ap: { pedal: 3 }, d: 1000, q: 400 },
    { t: 92, fr: 'z', ancla: ['pelvis', [207, 134]], pl: { o: [200, 67], polo: [0.5, 0.2, 1], pie: 0 }, pc: { o: 'pedal', polo: 'f', pie: 0 }, bc: [0, 30, 0, 0], ap: { pedal: 30 }, d: 1600, q: 500 },
  ] },
  chair_swan_front: (() => {
    const p = (f: number[], cab: number, pedal: number, e: P = {}): Pose => ({ t: 0, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [178, 71]], pc: [0, 0, 0, 0, 80], bc: { o: 'pedal', polo: 'b' }, ap: { pedal }, d: 1000, q: 300, ...e });
    return { aparato: 'silla', poses: [p([8, 18, 22], 10, 4), p([-4, -10, -12], -8, 17, { d: 1500, q: 600 })] };
  })(),
  cad_swan: (() => {
    const p = (f: number[], cab: number, barra: number, e: P = {}): Pose => ({ t: 0, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [84, YC]], pc: [0, 0, 0, 0, 85], bc: { o: { n: 'barra', d: [-3, 0, 0] }, polo: 'b' }, ap: { barra }, d: 1000, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraArriba'], poses: [p([0, 2, 4], -6, 178), p([-6, -16, -22], -14, 163, { d: 1500, q: 600 })] };
  })(),

  // ======================= Hoja para casa =======================
  fund_arcos_femur: { aparato: 'mat', poses: [
    sup(150, { bc: pelvisMano(7), bl: pelvisMano(-7), d: 800, q: 300 }),
    sup(150, { pc: MESA, bc: pelvisMano(7), bl: pelvisMano(-7), d: 1100, q: 300 }),
    sup(150, { bc: pelvisMano(7), bl: pelvisMano(-7), d: 1100, q: 300 }),
    sup(150, { pl: MESA, bc: pelvisMano(7), bl: pelvisMano(-7), d: 1100, q: 300 }),
  ] },
  fund_basculacion: (() => {
    const p = (t: number, f: number[], e: P = {}): Pose => sup(150, { t, col: { f }, bc: pelvisMano(7), bl: pelvisMano(-7), d: 1000, q: 300, ...e });
    return { aparato: 'mat', poses: [p(180, [0, 0, 0]), p(172, [0, -16, 8]), p(180, [0, 0, 0]), p(185, [0, 7, -2]), p(180, [0, 0, 0], { q: 1200 })] };
  })(),
  fund_chin_tuck: { aparato: 'mat', poses: [
    sup(150, { bc: { o: { j: 'hombros', d: [-6, 9, 6] }, polo: 'fuera' }, q: 500 }),
    sup(150, { cab: { f: 10, n: 16 }, bc: { o: { j: 'hombros', d: [-6, 9, 6] }, polo: 'fuera' }, d: 1100, q: 1500 }),
  ] },
  fund_clam: (() => {
    const p = (polo: V3, d: number, q: number): Pose => lat(150, M, { pc: { o: { j: 'tobillo:pl', d: [0, 7, 0] }, polo, pie: 0 }, pl: [45, 5, 0, 90, 0], d, q });
    return { aparato: 'mat', cam: { yaw: 12, pitch: 16 }, poses: [p([0, 0, 1], 900, 300), p([0, 0.95, 0.4], 1000, 300), p([0, 0.5, 0.85], 600, 150), p([0, 0.2, 1], 600, 150)] };
  })(),
  fund_dead_bug: { aparato: 'mat', poses: [
    sup(150, { pc: MESA, bc: [90, 0, 0, 0], d: 800, q: 400 }),
    sup(150, { pc: [20, 0, 0, 5, 50], pl: MESA, bc: [90, 0, 0, 0], bl: [170, 0, 0, 0], d: 1300, q: 300 }),
    sup(150, { pc: MESA, bc: [90, 0, 0, 0], d: 1100, q: 300 }),
    sup(150, { pc: MESA, pl: [20, 0, 0, 5, 50], bc: [170, 0, 0, 0], bl: [90, 0, 0, 0], d: 1300, q: 300 }),
  ] },
  fund_gato: { aparato: 'mat', poses: [
    cuad(165, { q: 300 }),
    cuad(165, { t: 144, col: { f: [0, 22, 22] }, cab: { f: 25 }, pc: [54, 0, 0, 90, 90], d: 1300, q: 400 }),
    cuad(165, { d: 1000 }),
    cuad(165, { t: 180, col: { f: [0, -14, -10] }, cab: { f: -15 }, pc: [90, 0, 0, 90, 90], d: 1300, q: 400 }),
  ] },
  fund_liberar_cadera: { aparato: 'mat', poses: [
    sup(150, { q: 300 }),
    sup(150, { pc: { o: [232, 7], p: 75 }, pl: pieSuelo(150), d: 1300, q: 300 }),
    sup(150, { d: 1200, q: 300 }),
  ] },
  fund_plancha_lateral: { aparato: 'mat', poses: [
    { t: 172, fr: 'z', ancla: ['rodilla:pl', [204, M + 5]], pc: [0, 2, 0, 90, 90], pl: [0, 26, 0, 90, 90], bl: { o: [110, M + 3, 26], polo: 'd' }, bc: [0, 12, 0, 0], d: 900, q: 400 },
    { t: 152, fr: 'z', ancla: ['rodilla:pl', [204, M + 5]], pc: [0, -4, 0, 90, 90], pl: [0, 0, 0, 90, 90], bl: { o: [110, M + 3, 26], polo: 'd' }, bc: [0, 12, 0, 0], d: 1300, q: 1600 },
  ] },
  fund_porteria: { aparato: 'mat', cam: { yaw: 22, pitch: 35 }, poses: [
    pro(150, { bc: [0, 90, 90, 90], q: 400 }),
    pro(150, { col: { f: [0, -8, -12] }, cab: { f: -6 }, bc: [-10, 90, 90, 90], d: 1300, q: 700 }),
  ] },
  fund_respiracion: (() => {
    const cost = (z: number): Apoyo => ({ o: { j: 'hombros', d: [22, -2, z] }, polo: 'fuera' });
    return { aparato: 'mat', poses: [sup(150, { bc: cost(13), bl: cost(-13), d: 1700, q: 300 }), sup(150, { bc: cost(15), bl: cost(-15), pecho: 3.5, d: 1300, q: 200 })] };
  })(),
  fund_rotacion_lateral: (() => {
    const p = (r: number, abd: number, e: P = {}): Pose => lat(150, M, { col: { r: [r * 0.15, r * 0.35, r * 0.5] }, cab: { l: -6, r: r * 0.6 }, pc: [90, -6, 0, 90, 0], pl: [90, 8, 0, 90, 0], bc: [90, abd, 0, 0], bl: [90, 0, 0, 0], d: 900, q: 300, ...e });
    return { aparato: 'mat', cam: { yaw: -90, pitch: 12 }, poses: [p(0, 0), p(55, 150, { d: 1500, q: 600 })] };
  })(),
  fund_sentadilla_pared: { aparato: 'mat', extras: [{ tipo: 'pared', x: 104 }], poses: [
    { t: 90, fr: 'cw', ancla: ['pelvis', [112, 82]], pc: { o: [150, 6], p: 0 }, bc: [0, 8, 0, 0], d: 900, q: 300 },
    { t: 90, fr: 'cw', ancla: ['pelvis', [112, 66]], pc: { o: [150, 6], p: 0 }, bc: [0, 8, 0, 0], d: 1400, q: 500 },
  ] },
  fund_superman: { aparato: 'mat', poses: [
    cuad(165, { q: 300 }),
    cuad(165, { pl: { o: [237, 9], p: -10 }, d: 1000, q: 300 }),
    cuad(165, { pl: [-13, 0, 0, 0, 80], bc: [180, 0, 0, 0], bl: { o: [119, M + 2.8] }, d: 1200, q: 900 }),
  ] },
  fund_talones: { aparato: 'mat', extras: [{ tipo: 'pared', x: 200 }], poses: [
    { t: 90, fr: 'cw', ancla: ['punta:pc', [164, M + 2.8]], pc: [0, 0, 0, 0, 0, 0], bc: { o: [195, 128] }, bl: [0, 8, 0, 0], d: 900, q: 300 },
    { t: 90, fr: 'cw', ancla: ['punta:pc', [164, M + 2.8]], pc: [0, 0, 0, 0, 0, -38], bc: { o: [195, 136] }, bl: [0, 8, 0, 0], d: 900, q: 200 },
    { t: 90, fr: 'cw', ancla: ['punta:pc', [164, M + 2.8]], pc: [0, 0, 0, 0, 0, 0], bc: { o: [195, 128] }, bl: [0, 8, 0, 0], d: 3000, q: 300 },
  ] },
  fund_wall_slide: { aparato: 'mat', extras: [{ tipo: 'pared', x: 200 }], poses: [
    pie(168, { bc: { o: [195, 160], polo: 'd' }, q: 300 }),
    pie(168, { bc: { o: [195, 184], polo: 'd' }, d: 1500, q: 400 }),
  ] },
  mat_chest_lift: { aparato: 'mat', poses: [
    sup(150, { bc: nuca(7), bl: nuca(-7), d: 800, q: 300 }),
    sup(150, { cab: { f: 10, n: 12 }, bc: nuca(7), bl: nuca(-7), d: 600, q: 200 }),
    sup(150, { col: { f: [0, 16, 22] }, cab: { f: 20 }, bc: nuca(7), bl: nuca(-7), d: 1100, q: 700 }),
  ] },
  mat_corkscrew_prep: { aparato: 'mat', cam: { yaw: 90, pitch: 18 }, poses: [
    sup(150, { pc: [90, 0, 0, 0, 40], bc: [0, 30, 0, 0], q: 300 }),
    sup(150, { giro: -8, pc: [90, 22, 0, 0, 40], pl: [90, -22, 0, 0, 40], bc: [6, 30, 0, 0], d: 1200, q: 300 }),
    sup(150, { pc: [90, 0, 0, 0, 40], bc: [0, 30, 0, 0], d: 1100, q: 300 }),
    sup(150, { giro: 8, pc: [90, -22, 0, 0, 40], pl: [90, 22, 0, 0, 40], bc: [6, 30, 0, 0], d: 1200, q: 300 }),
  ] },
  mat_criss_cross: { aparato: 'mat', poses: [
    sup(150, { col: { f: [0, 16, 20], r: [0, -8, -12] }, cab: { f: 18 }, pc: [115, 0, 0, 110, 60], pl: [40, 0, 0, 0, 60], bc: nuca(7), bl: nuca(-7), d: 1000, q: 300 }),
    sup(150, { col: { f: [0, 16, 20], r: [0, 8, 12] }, cab: { f: 18 }, pl: [115, 0, 0, 110, 60], pc: [40, 0, 0, 0, 60], bc: nuca(7), bl: nuca(-7), d: 1000, q: 300 }),
  ] },
  mat_dart: { aparato: 'mat', poses: [
    pro(150, { bc: [4, 8, 0, 0], q: 300 }),
    pro(150, { col: { f: [0, -10, -14] }, cab: { f: -2 }, bc: [-22, 6, 0, 0], d: 1300, q: 700 }),
  ] },
  mat_double_leg_stretch: (() => {
    const cur: P = { col: { f: [0, 16, 20] }, cab: { f: 18 } };
    const manos: P = { bc: { o: { j: 'rodilla:pc', d: [4, -6, 0] } }, bl: { o: { j: 'rodilla:pl', d: [4, -6, 0] } } };
    return { aparato: 'mat', poses: [
      sup(150, { ...cur, ...manos, pc: [120, 0, 0, 120, 60], q: 300 }),
      sup(150, { ...cur, pc: [45, 0, 0, 0, 70], bc: [150, 0, 0, 0], d: 1000, q: 200 }),
      sup(150, { ...cur, pc: [45, 0, 0, 0, 70], bc: [70, 70, 0, 0], d: 700 }),
    ] };
  })(),
  mat_heel_slides: { aparato: 'mat', poses: [
    sup(150, { q: 300 }),
    sup(150, { pc: { o: [232, 7], p: 75 }, pl: pieSuelo(150), d: 1200, q: 300 }),
    sup(150, { d: 1100, q: 300 }),
  ] },
  mat_hip_rolls: (() => {
    const p = (giro: number, z: number, e: P = {}): Pose => sup(150, { giro, pc: { o: [208, M + 3, 4 + z], p: 0, polo: [0, 1, z / 4] }, pl: { o: [208, M + 3, -4 + z], p: 0, polo: [0, 1, z / 4] }, bc: [6, 35, 0, 0], d: 1200, q: 300, ...e });
    return { aparato: 'mat', cam: { yaw: 90, pitch: 20 }, poses: [p(0, 0), p(-8, 6), p(0, 0), p(8, -6)] };
  })(),
  mat_hundred: (() => {
    const cur: P = { col: { f: [0, 16, 22] }, cab: { f: 18, n: 6 } };
    const bomba = (b: number): Pose => sup(150, { ...cur, pc: [50, 0, 0, 0, 70], bc: [b, 4, 0, 0], d: 200 });
    return { aparato: 'mat', poses: [
      sup(150, { pc: MESA, bc: [8, 4, 0, 0], d: 800, q: 200 }),
      sup(150, { ...cur, pc: MESA, bc: [40, 4, 0, 0], d: 1000, q: 100 }),
      sup(150, { ...cur, pc: [50, 0, 0, 0, 70], bc: [40, 4, 0, 0], d: 1000 }),
      bomba(48), bomba(33), bomba(48), bomba(33), bomba(48), bomba(33), sup(150, { ...cur, pc: [50, 0, 0, 0, 70], bc: [40, 4, 0, 0], d: 300, q: 300 }),
    ] };
  })(),
  mat_inner_thigh: (() => {
    const p = (abd: number, d: number, q: number): Pose => lat(150, M, { pc: { o: [185, M + 3, 30], polo: [0, 1, 0.3] }, pl: [0, abd, 0, 0, 30], d, q });
    return { aparato: 'mat', cam: { pitch: 25 }, poses: [p(2, 800, 300), p(-16, 900, 300), p(0, 1200, 100)] };
  })(),
  mat_natacion_prep: { aparato: 'mat', poses: [
    pro(150, { q: 300 }),
    pro(150, { bc: [190, 8, 0, 0], bl: [176, 10, 0, 0], cab: { f: -14 }, q: 300 }),
    pro(150, { pl: [-12, 0, 0, 0, 90], pc: PRONO_P, q: 300 }),
    pro(150, { bc: [190, 8, 0, 0], bl: [176, 10, 0, 0], pl: [-12, 0, 0, 0, 90], pc: PRONO_P, cab: { f: -14 }, q: 600 }),
  ] },
  mat_one_leg_circle: { aparato: 'mat', cam: { yaw: 30, pitch: 22 }, fluido: true, poses:
    circulo(8, (a) => sup(150, { pc: [84 + 8 * Math.cos(a * R), 11 * Math.sin(a * R), 0, 8, 50], pl: pieSuelo(150), d: 330 })) },
  mat_open_leg_rocker_prep: (() => {
    const p = (pc: number[], pl: number[], d: number, q: number): Pose => ({ t: 122, fr: 'cw', col: { f: [10, 12, 10] }, cab: { f: 10 }, ancla: ['pelvis', [150, M + 10]], pc, pl, bc: { o: { j: 'tobillo:pc', d: [-4, 0, 0] } }, bl: { o: { j: 'tobillo:pl', d: [-4, 0, 0] } }, d, q });
    const doblada = [132, 0, 0, 60, 60], larga = [132, 0, 0, 0, 60];
    return { aparato: 'mat', poses: [p(doblada, doblada, 900, 400), p(larga, doblada, 1000, 300), p(larga, larga, 1000, 1200), p(doblada, doblada, 1000, 300)] };
  })(),
  mat_pelvic_clock: (() => {
    const p = (t: number, f: number[], giro = 0): Pose => sup(150, { t, giro, col: { f }, d: 800, q: 150 });
    return { aparato: 'mat', poses: [p(180, [0, 0, 0]), p(172, [0, -16, 8]), p(180, [0, 0, 0], 7), p(185, [0, 7, -2]), p(180, [0, 0, 0], -7)] };
  })(),
  mat_piriformis_stretch: (() => {
    const p = (pl: Pose['pl'], e: P = {}): Pose => sup(150, { pc: { o: { j: 'rodilla:pl', d: [2, 4, 5] }, polo: [0.3, 0.4, 1], pie: 0 }, pl, d: 1200, q: 400, ...e });
    return { aparato: 'mat', cam: { yaw: 30, pitch: 20 }, poses: [p(pieSuelo(150), { bc: { o: [150, M + 2.8], polo: 'fuera' } }), p([108, 0, 0, 100, 40], { bc: { o: { j: 'rodilla:pl', d: [-12, 0, -2] }, polo: 'fuera' }, bl: { o: { j: 'rodilla:pl', d: [-12, 0, -14] }, polo: 'fuera' }, q: 1200 })] };
  })(),
  mat_prone_heel_squeeze: { aparato: 'mat', cam: { yaw: 35, pitch: 25 }, poses: [
    pro(150, { pc: [0, 30, 45, 90, 30], q: 300 }),
    pro(150, { pc: [-8, 30, 45, 90, 30], d: 1000, q: 600 }),
  ] },
  mat_prone_leg_lift: { aparato: 'mat', poses: [
    pro(150, { cab: { f: -27 }, bc: frente(5), bl: frente(-5), q: 300 }),
    pro(150, { cab: { f: -27 }, bc: frente(5), bl: frente(-5), pc: [-16, 0, 0, 0, 90], pl: PRONO_P, d: 1000, q: 400 }),
    pro(150, { cab: { f: -27 }, bc: frente(5), bl: frente(-5), d: 1100, q: 300 }),
  ] },
  mat_prone_y: { aparato: 'mat', extras: [{ tipo: 'cojin', caja: [[68, 3, -12], [92, 5, 12]] }], poses: [
    pro(150, { bc: [175, 35, 0, 0], cab: { f: -14 }, q: 300 }),
    pro(150, { bc: [191, 35, 0, 0], cab: { f: -14 }, d: 900, q: 500 }),
  ] },
  mat_quadruped_rocking: { aparato: 'mat', poses: [
    cuad(165, { q: 300 }),
    cuad(165, { t: 172, pc: [122, 0, 0, 130, 90], d: 1300, q: 400 }),
  ] },
  mat_rest_position: { aparato: 'mat', poses: [
    { t: 90, fr: 'cw', ancla: ['rodilla:pc', [190, M + 5]], pc: [69, 0, 0, 159, 90], bc: [0, 8, 0, 0], d: 900, q: 400 },
    { t: 6, fr: 'cw', col: { f: [4, 8, 8] }, cab: { f: 0 }, ancla: ['rodilla:pc', [190, M + 5]], pc: [153, 0, 0, 159, 90], bc: { o: [250, M + 2.8], polo: 'fuera' }, d: 1500, q: 300 },
    { t: 6, fr: 'cw', col: { f: [4, 8, 8] }, cab: { f: 0 }, ancla: ['rodilla:pc', [190, M + 5]], pc: [153, 0, 0, 159, 90], bc: { o: [250, M + 2.8], polo: 'fuera' }, pecho: 3, d: 1400, q: 200 },
    { t: 6, fr: 'cw', col: { f: [4, 8, 8] }, cab: { f: 0 }, ancla: ['rodilla:pc', [190, M + 5]], pc: [153, 0, 0, 159, 90], bc: { o: [250, M + 2.8], polo: 'fuera' }, d: 1400, q: 300 },
  ] },
  mat_roll_down_pie: (() => {
    const p = (t: number, f: number[], cab: number, brazo: number, d: number, q = 0): Pose => pie(150, { t, col: { f }, cab: { f: cab }, pc: [90 - t, 0, 0, 5, 0, 0], bc: [brazo, 6, 0, 0], d, q });
    return { aparato: 'mat', poses: [p(90, [0, 0, 0], 0, 0, 900, 300), p(90, [0, 0, 0], 35, 0, 700), p(88, [0, 18, 30], 35, 40, 900), p(55, [18, 26, 30], 30, 110, 900), p(38, [22, 30, 30], 30, 155, 900, 700), p(70, [12, 26, 30], 30, 90, 1000), p(90, [0, 12, 25], 30, 20, 900)] };
  })(),
  mat_roll_up: (() => {
    const p = (t: number, f: number[], cab: number, brazo: number, y: number, d: number, q = 0): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [150, y]], pc: [177 - t, 0, 0, 0, 20], bc: [brazo, 0, 0, 0], d, q });
    return { aparato: 'mat', poses: [
      p(180, [0, 0, 0], 10, 90, YS, 900, 300), p(180, [0, 14, 22], 22, 78, YS, 800), p(138, [14, 22, 22], 20, 100, M + 8, 1000), p(78, [12, 22, 24], 20, 150, M + 9, 1000, 600),
      p(138, [14, 22, 22], 20, 100, M + 8, 1000), p(180, [0, 14, 22], 22, 78, YS, 1000),
    ] };
  })(),
  mat_rolling_ball: (() => {
    const p = (t: number, x: number, y: number, d: number, q = 0): Pose => ({ t, fr: 'cw', col: { f: [15, 20, 20] }, cab: { f: 25 }, ancla: ['pelvis', [x, y]], pc: [140, 0, 0, 160, 20], bc: { o: { j: 'tobillo:pc', d: [2, 14, 0] } }, bl: { o: { j: 'tobillo:pl', d: [2, 14, 0] } }, d, q });
    return { aparato: 'mat', poses: [p(115, 150, M + 10, 900, 400), p(170, 157, M + 8, 450), p(230, 170, 23, 450, 150), p(170, 157, M + 8, 450)] };
  })(),
  mat_saw: (() => {
    const cruz = [0, 90, 0, 0];
    const p = (t: number, f: number[], r: number, bc: Pose['bc'], bl: Pose['bl'], d: number, q = 0): Pose => sen(150, { t, col: { f, r: [r * 0.15, r * 0.35, r * 0.5] }, pc: [180 - t, 28, 20, 0, 0], bc, bl, d, q });
    // Gira hacia la derecha y la mano izquierda (lejana) busca el pie derecho; la derecha se alarga atrás
    return { aparato: 'mat', cam: { yaw: 50, pitch: 30 }, poses: [
      p(90, [0, 0, 0], 0, cruz, cruz, 900, 300), p(90, [0, 0, 0], -40, cruz, cruz, 1000, 200),
      p(62, [10, 22, 26], -45, [-30, 90, 0, 0], { o: { j: 'punta:pc', d: [-8, -2, -12] }, polo: 'fuera' }, 1200, 600), p(90, [0, 0, 0], -40, cruz, cruz, 1000, 200),
    ] };
  })(),
  mat_scapular_push_up: { aparato: 'mat', poses: [
    cuad(165, { t: 171, pc: [81, 0, 0, 90, 90], col: { f: [0, -5, -6] }, q: 300 }),
    cuad(165, { t: 160, pc: [70, 0, 0, 90, 90], col: { f: [0, 5, 9] }, d: 1000, q: 400 }),
  ] },
  mat_seal: (() => {
    const p = (t: number, x: number, y: number, rot: number, d: number, q = 0): Pose => ({ t, fr: 'cw', col: { f: [15, 20, 20] }, cab: { f: 25 }, ancla: ['pelvis', [x, y]], pc: [140, 32, rot, 150, 20], bc: { o: { j: 'tobillo:pc', d: [0, 3, -5] }, polo: 'fuera' }, bl: { o: { j: 'tobillo:pl', d: [0, 3, 5] }, polo: 'fuera' }, d, q });
    return { aparato: 'mat', cam: { yaw: 35, pitch: 15 }, poses: [p(115, 150, M + 10, 40, 700, 100), p(115, 150, M + 10, 10, 200), p(115, 150, M + 10, 40, 200), p(115, 150, M + 10, 10, 200), p(115, 150, M + 10, 40, 200), p(170, 157, M + 8, 40, 450), p(230, 170, 23, 40, 450, 150), p(170, 157, M + 8, 40, 450)] };
  })(),
  mat_shoulder_bridge: { aparato: 'mat', poses: [
    supH(100, 180, { q: 300 }),
    supH(100, 186, { d: 700, q: 200 }),
    supH(100, 214, { col: { f: [0, 16, 14] } }),
    supH(100, 206, { d: 700, q: 900 }),
    supH(100, 214, { col: { f: [0, 16, 14] } }),
  ] },
  mat_side_circles: { aparato: 'mat', cam: { yaw: 18, pitch: 26 }, fluido: true, poses:
    circulo(8, (a) => lat(150, M, { pc: [12 * Math.cos(a * R), 14 + 7 * Math.sin(a * R), 0, 0, 70], d: 330 })) },
  mat_side_kick: { aparato: 'mat', cam: { pitch: 60 }, poses: [
    lat(150, M, { pc: [0, 12, 0, 0, 70], q: 300 }),
    lat(150, M, { pc: [65, 12, 0, 0, 20], d: 900, q: 150 }),
    lat(150, M, { pc: [-22, 12, 0, 0, 80], d: 1100, q: 150 }),
    lat(150, M, { pc: [0, 12, 0, 0, 70], d: 700, q: 200 }),
  ] },
  mat_side_up_down: { aparato: 'mat', poses: [
    lat(150, M, { pc: [0, 4, 0, 0, 70], q: 300 }),
    lat(150, M, { pc: [0, 34, 0, 0, 70], d: 900, q: 200 }),
    lat(150, M, { pc: [0, 24, 0, 0, 70], d: 500, q: 150 }),
    lat(150, M, { pc: [0, 14, 0, 0, 70], d: 500, q: 150 }),
    lat(150, M, { pc: [0, 4, 0, 0, 70], d: 500, q: 200 }),
  ] },
  mat_single_leg_stretch: (() => {
    const cur: P = { col: { f: [0, 16, 20] }, cab: { f: 18 } };
    return { aparato: 'mat', poses: [
      sup(150, { ...cur, pc: [120, 0, 0, 120, 60], pl: [45, 0, 0, 0, 70], bc: { o: { j: 'rodilla:pc', d: [4, -6, 0] } }, bl: { o: { j: 'rodilla:pc', d: [-6, -10, 0] } }, d: 900, q: 300 }),
      sup(150, { ...cur, pl: [120, 0, 0, 120, 60], pc: [45, 0, 0, 0, 70], bl: { o: { j: 'rodilla:pl', d: [4, -6, 0] } }, bc: { o: { j: 'rodilla:pl', d: [-6, -10, 0] } }, d: 900, q: 300 }),
    ] };
  })(),
  mat_spine_stretch: { aparato: 'mat', poses: [
    sen(150, { pc: [90, 22, 10, 0, 0], bc: [80, 0, 0, 0], q: 300 }),
    sen(150, { col: { f: [6, 24, 30] }, cab: { f: 22 }, pc: [90, 22, 10, 0, 0], bc: [140, 0, 0, 0], d: 1400, q: 600 }),
    sen(150, { col: { f: [0, 10, 14] }, cab: { f: 14 }, pc: [90, 22, 10, 0, 0], bc: [105, 0, 0, 0], d: 900 }),
  ] },
  mat_spine_twist: (() => {
    const p = (r: number, d: number, q: number): Pose => sen(150, { col: { r: [r * 0.15, r * 0.35, r * 0.5] }, cab: { r: r * 0.3 }, bc: [0, 90, 0, 0], d, q });
    return { aparato: 'mat', cam: { yaw: 20, pitch: 65 }, poses: [p(0, 900, 300), p(-35, 800, 100), p(-50, 400, 300), p(0, 900, 300)] };
  })(),
  mat_squat: { aparato: 'mat', poses: [
    { t: 90, fr: 'cw', ancla: ['pelvis', [148, 90]], pc: { o: [150, 6], p: 0 }, bc: [0, 6, 0, 0], d: 900, q: 300 },
    { t: 58, fr: 'cw', ancla: ['pelvis', [123, 58]], pc: { o: [150, 6], p: 0 }, bc: [75, 0, 0, 0], d: 1300, q: 400 },
  ] },
  mat_standing_side_bend: { aparato: 'mat', poses: [
    pieF(141, { pl: [0, 0, 0, 0, 0], q: 300 }),
    pieF(141, { pl: [0, 0, 0, 0, 0], bc: [0, 172, 0, 0], bl: [0, 10, 0, 0], d: 1000, q: 200 }),
    pieF(141, { pl: [0, 0, 0, 0, 0], col: { l: [-6, -12, -14] }, bc: [0, 180, 0, 0], bl: [0, 10, 0, 0], d: 1300, q: 600 }),
    pieF(141, { pl: [0, 0, 0, 0, 0], bc: [0, 172, 0, 0], bl: [0, 10, 0, 0], d: 1100, q: 200 }),
  ] },
  mat_swan_neck_roll: (() => {
    const manos: P = { bc: { o: { j: 'hombros', d: [4, -7, 18] }, polo: 'b' }, bl: { o: { j: 'hombros', d: [4, -7, -18] }, polo: 'b' } };
    const arriba = (r: number, d: number, q: number): Pose => pro(150, { ...manos, col: { f: [0, -12, -16] }, cab: { f: -10, r }, bc: { o: [104, M + 2.8, 18], polo: [0.8, 0.3, 1] }, bl: { o: [104, M + 2.8, -18], polo: [0.8, 0.3, -1] }, d, q });
    return { aparato: 'mat', poses: [
      pro(150, { bc: { o: [104, M + 2.8, 18], polo: [0.8, 0.3, 1] }, bl: { o: [104, M + 2.8, -18], polo: [0.8, 0.3, -1] }, q: 300 }), arriba(0, 1300, 300), arriba(40, 700, 300), arriba(-40, 1000, 300), arriba(0, 700, 200),
    ] };
  })(),
  mat_swan_prep: { aparato: 'mat', poses: [
    pro(150, { col: { f: [-12, -16, -18] }, cab: { f: 22 }, bc: { o: [84, M + 2.8], polo: 'f' }, q: 300 }),
    pro(150, { col: { f: [-14, -20, -22] }, cab: { f: 26 }, bc: { o: [84, M + 2.8], polo: 'f' }, d: 1300, q: 700 }),
  ] },
  mat_teaser_prep: (() => {
    const v = (t: number, pc: Pose['pc'], pl: Pose['pl'], d: number, q = 0): Pose => ({ t, fr: 'cw', col: { f: [6, 8, 8] }, cab: { f: 10 }, ancla: ['pelvis', [150, M + 10]], pc, pl, bc: [70, 0, 0, 0], d, q });
    const apoyado: Apoyo = { o: [208, M + 3], p: 0 };
    return { aparato: 'mat', poses: [
      sup(150, { q: 400 }), v(120, apoyado, apoyado, 1500, 400), v(120, [120, 0, 0, 90, 50], apoyado, 900, 400), v(120, [120, 0, 0, 90, 50], [120, 0, 0, 90, 50], 900, 700), v(120, apoyado, apoyado, 900, 200),
    ] };
  })(),
  mat_thread_needle: (() => {
    const p = (r: number, bc: number[], e: P = {}): Pose => cuad(165, { col: { r: [r * 0.15, r * 0.35, r * 0.5] }, cab: { r: r * 0.6 }, bc, bl: { o: [119, M + 2.8] }, d: 1100, q: 300, ...e });
    return { aparato: 'mat', cam: { yaw: -55, pitch: 20 }, poses: [p(0, [77, 0, 0, 0]), p(50, [80, 120, 0, 0]), p(4, [78, 0, 0, 42], { d: 900, q: 0 }), p(-30, [80, -40, 0, 0], { t: 176, pc: [86, 0, 0, 90, 90], d: 1400, q: 600 })] };
  })(),
  mat_wall_arm_circles: { aparato: 'mat', cam: { yaw: 35, pitch: 10 }, extras: [{ tipo: 'pared', x: 112 }], poses: [
    pie(127, { q: 300 }),
    pie(127, { bc: [90, 0, 0, 0], d: 800 }),
    pie(127, { bc: [170, 0, 0, 0], d: 800, q: 200 }),
    pie(127, { bc: [100, 80, 0, 0], d: 900 }),
    pie(127, { bc: [5, 40, 0, 0], d: 900, q: 200 }),
  ] },
  mat_wall_roll_down: (() => {
    const p = (f: number[], cab: number, brazo: number, d: number, q = 0): Pose => ({ t: 90, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [118, 84]], pc: { o: [150, 6], p: 0 }, bc: [brazo, 6, 0, 0], d, q });
    return { aparato: 'mat', extras: [{ tipo: 'pared', x: 110 }], poses: [p([0, 0, 0], 0, 0, 900, 300), p([0, 0, 0], 30, 0, 700), p([0, 25, 35], 30, 60, 1000), p([25, 40, 40], 30, 120, 1000, 600), p([0, 25, 35], 30, 60, 1000), p([0, 0, 0], 0, 0, 1000)] };
  })(),
  // ======================= Tanda 2 (21/12/2026): casos resueltos y Generador =======================
  // ---------- Reformer en supino (cabeza en el reposacabezas, hombros contra las hombreras) ----------
  ref_footwork: (() => {
    const talon: Apoyo = { o: 'talonBarra', p: 80 }, dedos: Apoyo = { o: { n: 'barra', d: [2, 3, 0] }, p: 55, punta: true }, arco: Apoyo = { o: { n: 'barra', d: [3, 9, 0] }, p: 72, punta: true };
    const p = (pc: Apoyo, carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc, bc: [-3, 6, 0, 0], ap: { carro }, d: 1000, q: 200, ...e });
    return { aparato: 'reformer', poses: [
      p(talon, 0, { q: 300 }), p(talon, 0.44, { d: 1100 }), p(talon, 0, { d: 1000 }),
      p(dedos, 0, { d: 700 }), p(dedos, 0.72, { d: 1100 }), p(dedos, 0, { d: 1000 }),
      p(arco, 0, { d: 700 }), p(arco, 0.6, { d: 1100 }), p(arco, 0, { d: 1000 }), p(talon, 0, { d: 700 }),
    ] };
  })(),
  ref_footwork_v: (() => {
    const v = (z: number): Apoyo => ({ o: { n: 'barra', d: [2, 3, z] }, p: 55, punta: true, polo: [0.3, 1, z > 0 ? 0.8 : -0.8] });
    const p = (carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: v(4), pl: v(-4), bc: [-3, 6, 0, 0], ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: 30, pitch: 16 }, poses: [p(0, { q: 300 }), p(0.7, { d: 1200 })] };
  })(),
  ref_footwork_unipodal: (() => {
    const p = (carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: { o: 'talonBarra', p: 80 }, pl: MESA, bc: [-3, 6, 0, 0], ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', poses: [p(0, { q: 300 }), p(0.44, { d: 1200 })] };
  })(),
  ref_running: (() => {
    const baja: Apoyo = { o: { n: 'barra', d: [2, 3, 0] }, p: 95, punta: true }, sube: Apoyo = { o: { n: 'barra', d: [2, 3, 0] }, p: 25, punta: true };
    const p = (pc: Apoyo, pl: Apoyo, d: number, q = 0): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc, pl, bc: [-3, 6, 0, 0], ap: { carro: 0.58 }, d, q });
    return { aparato: 'reformer', poses: [
      { ...p({ o: { n: 'barra', d: [2, 3, 0] }, p: 55, punta: true }, { o: { n: 'barra', d: [2, 3, 0] }, p: 55, punta: true }, 900, 300), ap: { carro: 0 } },
      p({ o: { n: 'barra', d: [2, 3, 0] }, p: 60, punta: true }, { o: { n: 'barra', d: [2, 3, 0] }, p: 60, punta: true }, 1100, 200),
      p(baja, sube, 450, 120), p(sube, baja, 450, 120), p(baja, sube, 450, 120), p(sube, baja, 450, 120),
      p({ o: { n: 'barra', d: [2, 3, 0] }, p: 60, punta: true }, { o: { n: 'barra', d: [2, 3, 0] }, p: 60, punta: true }, 600, 200),
    ] };
  })(),
  ref_bridging: (() => {
    const talon: Apoyo = { o: 'talonBarra', p: 80 };
    const pu = (t: number, carro: number, e: P = {}): Pose => ({ t, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: talon, bc: [-3, 6, 0, 0], ap: { carro }, d: 1000, ...e });
    return { aparato: 'reformer', poses: [
      pu(180, 0, { q: 300 }), pu(214, 0, { col: { f: [0, 16, 14] }, d: 1300 }), pu(214, 0, { q: 200 }),
      pu(214, 0.34, { d: 1100, q: 150 }), pu(214, 0, { d: 1000, q: 150 }), pu(214, 0.34, { d: 1100, q: 150 }), pu(214, 0, { d: 1000, q: 150 }),
      pu(205, 0, { col: { f: [0, 16, 14] }, d: 900 }), pu(180, 0, { d: 900, q: 200 }),
    ] };
  })(),
  ref_feet_in_straps: (() => {
    const rana = [105, 32, 45, 110, 40], larga = [50, 8, 30, 0, 40], abierta = [54, 34, 30, 0, 40];
    const p = (pc: number[], carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc, bc: [-3, 8, 0, 0], correas: 'pies', ap: { carro }, d: 1100, q: 200, ...e });
    return { aparato: 'reformer', cam: { yaw: 22, pitch: 10 }, poses: [
      p(rana, 0.1, { q: 300 }), p(larga, 0.48, { d: 1200 }), p(rana, 0.1), p(larga, 0.48, { d: 1200 }), p(abierta, 0.44, { d: 1000 }), p(larga, 0.48, { d: 900 }),
    ] };
  })(),
  ref_arms_supine: (() => {
    const p = (bc: number[], carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: MESA, bc, correas: 'manos', ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: 20, pitch: 38 }, poses: [
      p([90, 4, 0, 0], 0.1, { q: 300 }), p([0, 8, 0, 0], 0.5, { d: 1300 }), p([90, 4, 0, 0], 0.1), p([90, 72, 0, 0], 0.34, { d: 1200 }), p([90, 4, 0, 0], 0.1, { d: 1000 }),
    ] };
  })(),
  ref_jump_parallel: (() => {
    const tabla: Apoyo = { o: { n: 'tabla', d: [-4, 0, 0] }, p: 90 };
    const p = (carro: number, pc: Apoyo, d: number, q = 0): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc, bc: [-3, 6, 0, 0], ap: { carro }, d, q });
    return { aparato: 'reformer', opc: ['tabla'], poses: [
      p(0, tabla, 700, 250), p(0.42, tabla, 420), p(0.62, { o: { n: 'tabla', d: [-10, 0, 0] }, p: 70 }, 280), p(0.42, tabla, 280), p(0, tabla, 500, 150),
    ] };
  })(),
  ref_jump_tobillos: (() => {
    const tabla: Apoyo = { o: { n: 'tabla', d: [-2, 0, 0] }, p: 40, punta: true }, aire: Apoyo = { o: { n: 'tabla', d: [-6, 0, 0] }, p: 20, punta: true };
    const p = (carro: number, pc: Apoyo, d: number, q = 0): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc, bc: [-3, 6, 0, 0], ap: { carro }, d, q });
    return { aparato: 'reformer', opc: ['tabla'], poses: [
      p(0.97, tabla, 900, 300), p(1.03, aire, 220), p(0.97, tabla, 220), p(1.03, aire, 220), p(0.97, tabla, 220), p(1.03, aire, 220), p(0.97, tabla, 220, 300),
    ] };
  })(),
  // ---------- Reformer de pie, de rodillas y sentado ----------
  ref_side_splits: (() => {
    const p = (x: number, y: number, carro: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [x, y]], pc: { o: [214, 47], polo: 'f', pie: 0 }, pl: { o: { n: 'carro', d: [12, 6, 0] }, polo: 'f', pie: 0 }, bc: [0, 80, 0, 0], ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', opc: ['plataforma'], cam: { yaw: 12, pitch: 8 }, poses: [p(185, 129, 0), p(172, 124, 0.6, { d: 1500, q: 500 })] };
  })(),
  ref_front_splits: (() => {
    const p = (x: number, y: number, carro: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', [x, y]], pc: { o: [214, 47], p: 0 }, pl: { o: { n: 'carro', d: [-16, 6, 0] }, p: 95 }, bc: [80, 8, 0, 0], ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', opc: ['plataforma'], poses: [p(172, 118, 0), p(165, 87, 0.55, { d: 1600, q: 600 })] };
  })(),
  ref_scooter: (() => {
    const p = (x: number, y: number, carro: number, e: P = {}): Pose => ({ t: 42, fr: 'cw', ancla: ['pelvis', [x, y]], pc: { o: [214, 47], p: 0 }, pl: { o: { n: 'carro', d: [-16, 6, 0] }, p: 100 }, bc: { o: 'barra' }, cab: { f: 4 }, ap: { carro }, d: 1100, q: 300, ...e });
    return { aparato: 'reformer', opc: ['plataforma'], poses: [p(178, 96, 0), p(176, 95, 0.45, { d: 1300, q: 400 })] };
  })(),
  ref_elephant: (() => {
    const p = (x: number, y: number, t: number, carro: number, e: P = {}): Pose => ({ t, fr: 'cw', cab: { f: 8 }, ancla: ['pelvis', [x, y]], pc: { o: { n: 'carro', d: [-14, 6, 0] }, p: 0 }, bc: { o: 'barra' }, ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', poses: [p(151, 137.5, -33, 0), p(148, 132.5, -30, 0.4, { d: 1400, q: 400 })] };
  })(),
  ref_knee_stretch: (() => {
    const p = (x: number, y: number, carro: number, e: P = {}): Pose => ({ t: 50, fr: 'cw', col: { f: [8, 12, 14] }, cab: { f: 40 }, ancla: ['pelvis', [x, y]], pc: { o: { n: 'carro', d: [-12, 6, 0] }, p: 165, polo: 'f' }, bc: { o: 'barra' }, ap: { carro }, d: 900, q: 200, ...e });
    return { aparato: 'reformer', poses: [p(150, 92, 0, { q: 400 }), p(150, 96, 0.35, { t: 46 }), p(150, 92, 0), p(150, 96, 0.35, { t: 46 }), p(150, 92, 0, { q: 300 })] };
  })(),
  ref_down_stretch: (() => {
    const p = (t: number, carro: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', { n: 'carro', d: [32, 47, 0] }], pc: { o: { n: 'carro', d: [-12, 6, 0] }, p: 170, polo: 'f' }, bc: { o: 'barra' }, ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', poses: [p(39, 0, [0, -4, -6], -4), p(11, 0.62, [-4, -8, -10], -10, { d: 1600, q: 600 })] };
  })(),
  ref_chest_expansion: (() => {
    const p = (bc: number[], carro: number, e: P = {}): Pose => ({ t: 90, fr: 'ccw', ancla: ['pelvis', { n: 'carro', d: [-8, 47, 0] }], pc: [0, 0, 0, 90, 90], bc, correas: 'manos', ap: { carro }, d: 1000, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: -20, pitch: 10 }, poses: [
      p([30, 6, 0, 0], 0.05, { q: 300 }), p([-32, 6, 0, 0], 0.34, { d: 1200 }), p([-32, 6, 0, 0], 0.34, { cab: { r: -50 }, d: 700 }), p([-32, 6, 0, 0], 0.34, { cab: { r: 50 }, d: 1000 }),
      p([-32, 6, 0, 0], 0.34, { d: 700 }), p([30, 6, 0, 0], 0.05, { d: 1200 }),
    ] };
  })(),
  ref_rowing: (() => {
    const p = (bc: number[], carro: number, e: P = {}): Pose => ({ t: 90, fr: 'ccw', ancla: ['pelvis', { n: 'carro', d: [23, 9, 0] }], pc: CRUZADAS, bc, correas: 'manos', ap: { carro }, d: 1000, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: -15, pitch: 10 }, poses: [p([80, 10, 0, 10], 0.05, { q: 300 }), p([80, 10, 0, 10], 0.05, { col: { f: [0, -2, -4] }, d: 600 }), p([8, 28, 0, 115], 0.36, { d: 1200, q: 300 })] };
  })(),
  ref_short_box_round: (() => {
    const pie: Apoyo = { o: [213, 46], p: 20 }, manos = [-18, 48, 0, 112];
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', { n: 'cajaCorta', d: [0, 9, 0] }], pc: pie, bc: manos, d: 1100, q: 200, ...e });
    return { aparato: 'reformer', opc: ['cajaCorta', 'correa'], cam: { yaw: 18, pitch: 8 }, poses: [
      p(88, [0, 0, 0], 0, { q: 300 }), p(96, [8, 14, 16], 16), p(140, [10, 16, 18], 18, { d: 1500, q: 400 }), p(96, [8, 14, 16], 16, { d: 1400 }), p(88, [0, 0, 0], 0, { d: 1000 }),
    ] };
  })(),
  ref_short_box_side: (() => {
    const pie: Apoyo = { o: [213, 46], p: 20 };
    const p = (l: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', col: { l: [l * 0.2, l * 0.35, l * 0.45] }, cab: { l: l * 0.2 }, ancla: ['pelvis', { n: 'cajaCorta', d: [0, 9, 0] }], pc: pie, bc: [168, 12, 0, 0], d: 1200, q: 300, ...e });
    return { aparato: 'reformer', opc: ['cajaCorta', 'correa'], cam: { yaw: 68, pitch: 10 }, poses: [p(0), p(34, { d: 1400, q: 500 }), p(0), p(-34, { d: 1400, q: 500 })] };
  })(),
  ref_short_box_twist: (() => {
    const pie: Apoyo = { o: [213, 46], p: 20 };
    const p = (r: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', col: { r: [r * 0.15, r * 0.35, r * 0.5] }, cab: { r: r * 0.3 }, ancla: ['pelvis', { n: 'cajaCorta', d: [0, 9, 0] }], pc: pie, bc: [90, 88, 0, 0], d: 1100, q: 300, ...e });
    return { aparato: 'reformer', opc: ['cajaCorta', 'correa'], cam: { yaw: 22, pitch: 55 }, poses: [p(0), p(48, { d: 1300, q: 400 }), p(0), p(-48, { d: 1300, q: 400 })] };
  })(),
  // ---------- Suelo y accesorios ----------
  fund_puente_unipodal: { aparato: 'mat', poses: [
    supH(100, 180, { q: 300 }),
    supH(100, 206, { d: 1200, q: 300 }),
    supH(100, 206, { pl: [8, 0, 0, 95, 30], d: 700, q: 400 }),
    supH(100, 206, { pl: [4, 0, 0, 0, 70], d: 800, q: 1200 }),
    supH(100, 206, { pl: [8, 0, 0, 95, 30], d: 800 }),
    supH(100, 206, { d: 600, q: 200 }),
    supH(100, 180, { d: 1100, q: 300 }),
  ] },
  acc_tob_puente_marcha: (() => {
    const sube = [62, 0, 0, 95, 30];
    return { aparato: 'mat', extras: [{ tipo: 'pesa', a: { j: 'tobillo:pc' }, r: 4 }, { tipo: 'pesa', a: { j: 'tobillo:pl' }, r: 4 }], poses: [
      supH(100, 180, { q: 300 }), supH(100, 206, { d: 1200, q: 300 }),
      supH(100, 206, { pc: sube, d: 800, q: 200 }), supH(100, 206, { d: 700, q: 150 }), supH(100, 206, { pl: sube, d: 800, q: 200 }), supH(100, 206, { d: 700, q: 150 }),
      supH(100, 180, { d: 1100, q: 300 }),
    ] };
  })(),
  acc_puente_aro: (() => {
    const p = (t: number, e: P = {}): Pose => supH(100, t, { pc: { o: [208, M + 3, 14], p: 0, polo: [0, 1, 0.8] }, pl: { o: [208, M + 3, -14], p: 0, polo: [0, 1, -0.8] }, ...e });
    return { aparato: 'mat', cam: { yaw: 28, pitch: 14 }, extras: [{ tipo: 'aro', a: { j: 'rodilla:pc', d: [0, 0, -4] }, b: { j: 'rodilla:pl', d: [0, 0, 4] } }], poses: [
      p(180, { q: 300 }), p(207, { col: { f: [0, 14, 12] }, d: 1200 }), p(207, { d: 500, q: 900 }), p(200, { col: { f: [0, 14, 12] }, d: 900 }), p(180, { d: 900, q: 200 }),
    ] };
  })(),
  acc_banda_remo: (() => {
    const p = (bc: number[], e: P = {}): Pose => sen(140, { bc, d: 1000, q: 250, ...e });
    return { aparato: 'mat', cam: { yaw: 20, pitch: 12 }, extras: [{ tipo: 'banda', a: { j: 'punta:pc' }, b: { j: 'muneca:bc' } }, { tipo: 'banda', a: { j: 'punta:pl' }, b: { j: 'muneca:bl' } }], poses: [
      p([70, 10, 0, 0], { q: 300 }), p([66, 12, 0, 0], { col: { f: [0, -2, -3] }, d: 600 }), p([-6, 22, 0, 108], { d: 1200, q: 400 }),
    ] };
  })(),
  mat_swimming: (() => {
    const alto: P = { col: { f: [0, -8, -12] }, cab: { f: -6 } };
    const a = (bc: number[], bl: number[], pc: number[], pl: number[], d: number, q = 0): Pose => pro(150, { ...alto, bc, bl, pc, pl, d, q });
    const B1 = [198, 8, 0, 0], B2 = [182, 10, 0, 0], P1 = [-16, 0, 0, 0, 90], P2 = [-5, 0, 0, 0, 90];
    return { aparato: 'mat', poses: [
      pro(150, { q: 300 }), a(B2, B2, P2, P2, 1000, 200),
      a(B1, B2, P2, P1, 320), a(B2, B1, P1, P2, 320), a(B1, B2, P2, P1, 320), a(B2, B1, P1, P2, 320), a(B1, B2, P2, P1, 320), a(B2, B1, P1, P2, 320),
      pro(150, { d: 1000, q: 300 }),
    ] };
  })(),
  fund_hover: (() => {
    const p = (y: number, e: P = {}): Pose => ({ t: 167, fr: 'ccw', ancla: ['pelvis', [165, y]], pc: { o: [207, 8], p: 0, polo: 'f' }, bc: { o: [119, M + 2.8] }, d: 900, q: 300, ...e });
    return { aparato: 'mat', poses: [p(50, { q: 400 }), p(50, { col: { f: [0, 2, 3] }, d: 700, q: 200 }), p(54, { col: { f: [0, 2, 3] }, d: 800, q: 1600 }), p(50, { d: 800 })] };
  })(),
  acc_foam_angels: (() => {
    const p = (bc: number[], e: P = {}): Pose => sup(150, { h: 179, bc, d: 1300, q: 300, ...e }, M + 15 + 6.5);
    return { aparato: 'mat', cam: { yaw: 0, pitch: 68 }, extras: [{ tipo: 'rulo', a: [62, 10.5, 0], b: [156, 10.5, 0], r: 7.5 }], poses: [
      p([-25, 55, 90, 95], { q: 400 }), p([-25, 140, 90, 35], { d: 1600, q: 500 }),
    ] };
  })(),
  acc_banda_rot_ext: (() => {
    const p = (rot: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [150, M + 9]], pc: CRUZADAS, bc: [0, 4, rot, 90], bl: [0, 4, 0, 90], d: 1000, q: 250, ...e });
    return { aparato: 'mat', cam: { yaw: 15, pitch: 38 }, extras: [{ tipo: 'banda', a: { j: 'muneca:bc' }, b: { j: 'muneca:bl' } }], poses: [p(0, { q: 400 }), p(65, { d: 900 }), p(0, { d: 1500 })] };
  })(),
  acc_foam_toracico: (() => {
    const p = (f: number[], cab: number, e: P = {}): Pose => sup(165, { t: 165, col: { f }, cab: { f: cab }, bc: nuca(7), bl: nuca(-7), d: 1300, q: 400, ...e });
    return { aparato: 'mat', extras: [{ tipo: 'rulo', a: [128, 10.5, -30], b: [128, 10.5, 30], r: 7.5 }], poses: [p([0, 2, 4], 8, { q: 400 }), p([0, -4, -12], 2, { d: 1600, q: 900 })] };
  })(),
  acc_banda_extension_toracica: (() => {
    const p = (abd: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [150, M + 9]], pc: CRUZADAS, bc: [88, abd, 0, 0], d: 1000, q: 300, ...e });
    return { aparato: 'mat', cam: { yaw: 25, pitch: 16 }, extras: [{ tipo: 'banda', a: { j: 'muneca:bc' }, b: { j: 'muneca:bl' } }], poses: [p(12, { q: 400 }), p(78, { d: 1100, q: 500 })] };
  })(),
  acc_fitball_extension: (() => {
    const pies: Apoyo = { o: [242, 2], p: -30, punta: true };
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [165, 66]], pc: pies, bc: { o: { j: 'cabeza', d: [2, 2, 9] }, polo: 'fuera' }, bl: { o: { j: 'cabeza', d: [2, 2, -9] }, polo: 'fuera' }, d: 1300, q: 400, ...e });
    return { aparato: 'mat', extras: [{ tipo: 'balon', c: [150, 32, 0], r: 32 }, { tipo: 'pared', x: 248 }], poses: [p(210, [4, 8, 8], 6, { q: 400 }), p(140, [0, 0, 0], -4, { d: 1500, q: 700 })] };
  })(),
  acc_fitball_pared: (() => {
    const p = (t: number, e: P = {}): Pose => ({ t, fr: 'cw', ancla: ['tobillo:pc', [86, M + 3]], pc: [0, 0, 0, 0, 0, 0], bc: { o: [165, 126, 13], polo: [-0.3, -1, 0.6] }, bl: { o: [165, 126, -13], polo: [-0.3, -1, -0.6] }, d: 1300, q: 300, ...e });
    return { aparato: 'mat', extras: [{ tipo: 'pared', x: 230 }, { tipo: 'balon', c: [198, 126, 0], r: 32 }], poses: [p(78), p(70, { d: 1500, q: 400 })] };
  })(),
  acc_pesas_sentadilla: { aparato: 'mat', extras: [{ tipo: 'pesa', a: { j: 'muneca:bc' } }, { tipo: 'pesa', a: { j: 'muneca:bl' } }], poses: [
    { t: 90, fr: 'cw', ancla: ['pelvis', [148, 90]], pc: { o: [150, 6], p: 0 }, bc: [0, 6, 0, 0], d: 900, q: 400 },
    { t: 58, fr: 'cw', ancla: ['pelvis', [123, 58]], pc: { o: [150, 6], p: 0 }, bc: [32, 6, 0, 0], d: 1400, q: 300 },
  ] },
  acc_aro_press: (() => {
    const p = (abd: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [150, M + 9]], pc: CRUZADAS, bc: [72, abd, 0, 22], d: 900, q: 300, ...e });
    return { aparato: 'mat', cam: { yaw: 0, pitch: 10 }, extras: [{ tipo: 'aro', a: { j: 'muneca:bc', d: [-3, 0, 0] }, b: { j: 'muneca:bl', d: [3, 0, 0] } }], poses: [p(20, { q: 400 }), p(9, { d: 900, q: 1500 })] };
  })(),
  acc_pesas_zancada_lateral: { aparato: 'mat', cam: { yaw: 22, pitch: 8 }, extras: [{ tipo: 'pesa', a: { j: 'muneca:bc' } }, { tipo: 'pesa', a: { j: 'muneca:bl' } }], poses: [
    { t: 90, fr: 'z', ancla: ['tobillo:pl', [120, M + 3]], pl: [0, 0, 0, 0, 0], pc: [0, 0, 0, 0, 0], bc: [0, 8, 0, 0], d: 1000, q: 400 },
    { t: 90, fr: 'z', col: { f: [8, 8, 6] }, ancla: ['tobillo:pl', [120, M + 3]], pl: [10, 44, 0, 2, 0], pc: { o: [220, M + 3], polo: 'f', pie: -30 }, bc: [14, 6, 0, 0], d: 1300, q: 500 },
  ] },
  acc_pesas_chest_expansion: (() => {
    const p = (b: number, e: P = {}): Pose => pie(150, { bc: [b, 6, 0, 0], d: 900, q: 250, ...e });
    return { aparato: 'mat', cam: { yaw: 25, pitch: 6 }, extras: [{ tipo: 'pesa', a: { j: 'muneca:bc' } }, { tipo: 'pesa', a: { j: 'muneca:bl' } }], poses: [
      p(12, { q: 400 }), p(-34, { d: 1100 }), p(-34, { cab: { r: -55 }, d: 700 }), p(-34, { cab: { r: 55 }, d: 1000 }), p(-34, { d: 700 }), p(12, { d: 1000 }),
    ] };
  })(),
  acc_banda_respiracion: (() => {
    const mano = (z: number): Apoyo => ({ o: { j: 'hombros', d: [28, 9, z] }, polo: 'fuera' });
    return { aparato: 'mat', cam: { yaw: 30, pitch: 34 }, extras: [{ tipo: 'banda', a: { j: 'muneca:bc' }, b: { j: 'hombros', d: [24, 0, -12] } }, { tipo: 'banda', a: { j: 'muneca:bl' }, b: { j: 'hombros', d: [24, 0, 12] } }], poses: [
      sup(150, { bc: mano(11), bl: mano(-11), d: 1700, q: 300 }), sup(150, { bc: mano(13), bl: mano(-13), pecho: 3.5, d: 1300, q: 200 }),
    ] };
  })(),
  // ---------- Cadillac ----------
  cad_leg_springs: (() => {
    const rana = [105, 30, 45, 110, 40], larga = [52, 8, 30, 0, 40];
    const p = (pc: number[], e: P = {}): Pose => sup(100, { pc, muelles: 'pies', d: 1100, q: 250, ...e }, YC);
    return { aparato: 'cadillac', cam: { yaw: 22, pitch: 10 }, poses: [p(rana, { q: 300 }), p(larga, { d: 1300 }), p(rana), p(larga, { d: 1300 }), p([56, 30, 30, 0, 40], { d: 1000 }), p(larga, { d: 900 })] };
  })(),
  cad_bridge_bar: (() => {
    const pieB: Apoyo = { o: { n: 'barra', d: [-4, 5, 0] }, p: 10 };
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [
      supH(60, 180, { pc: pieB, ap: { barra: 196 }, q: 300 }, YC),
      supH(60, 212, { pc: pieB, col: { f: [0, 16, 14] }, ap: { barra: 189 }, d: 1300 }, YC),
      supH(60, 212, { pc: pieB, ap: { barra: 187 }, d: 600, q: 900 }, YC),
      supH(60, 200, { pc: pieB, col: { f: [0, 16, 14] }, ap: { barra: 192 }, d: 900 }, YC),
      supH(60, 180, { pc: pieB, ap: { barra: 196 }, d: 900, q: 200 }, YC),
    ] };
  })(),
  cad_roll_back: (() => {
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [118, 75]], pc: { o: [33, 76], p: 92 }, bc: [76, 12, 0, 0], muelles: 'manos', d: 1300, q: 300, ...e });
    return { aparato: 'cadillac', extras: [{ tipo: 'barra', a: { j: 'muneca:bc', d: [0, 0, 10] }, b: { j: 'muneca:bl', d: [0, 0, -10] } }], poses: [
      p(92, [0, 0, 0], 0, { q: 400 }), p(84, [8, 14, 16], 16, { d: 900 }), p(42, [10, 16, 18], 18, { d: 1500, q: 400 }), p(84, [8, 14, 16], 16, { d: 1500 }), p(92, [0, 0, 0], 0, { d: 900 }),
    ] };
  })(),
  cad_squat_push: (() => {
    const p = (x: number, y: number, t: number, barra: number, e: P = {}): Pose => ({ t, fr: 'ccw', ancla: ['pelvis', [x, y]], pc: { o: [372, 3], p: 180 }, bc: { o: { n: 'barra' } }, ap: { barra }, d: 1300, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraArriba'], poses: [p(374, 86, 92, 20, { q: 400 }), p(392, 56, 124, -8, { d: 1600, q: 500 })] };
  })(),
  cad_arm_springs: (() => {
    const p = (b: number, e: P = {}): Pose => ({ t: 90, fr: 'ccw', ancla: ['tobillo:pc', [-28, 3]], pc: [0, 0, 0, 0, 0, 180], bc: [b, 10, 0, 0], muelles: 'manos', d: 1100, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['muelleBajo'], poses: [p(-8, { q: 400 }), p(86, { d: 1300, q: 400 })] };
  })(),
  // ---------- Silla ----------
  chair_standing_pump: (() => {
    const p = (pedal: number, e: P = {}): Pose => ({ t: 96, fr: 'ccw', ancla: ['pelvis', [298, 87]], pc: { o: 'pedal', p: 205, punta: true }, pl: { o: [302, M + 3], p: 180 }, bc: [12, 22, 0, 20], ap: { pedal }, d: 1100, q: 300, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [p(17, { q: 400 }), p(3, { d: 1200 })] };
  })(),
  chair_lateral_lunge: (() => {
    const p = (x: number, y: number, pedal: number, e: P = {}): Pose => ({ t: 90, fr: 'z', ancla: ['pelvis', [x, y]], pc: { o: [305, M + 3], polo: 'f', pie: 0 }, pl: { o: { n: 'pedal', d: [0, 3, 0] }, polo: 'f', pie: 0 }, bc: [60, 12, 0, 20], ap: { pedal }, d: 1200, q: 300, ...e });
    return { aparato: 'silla', opc: ['mat'], cam: { yaw: 20, pitch: 8 }, poses: [p(296, 88, 17, { q: 400 }), p(300, 66, 3, { pc: { o: [305, M + 3], polo: 'f', pie: -38 }, d: 1400, q: 500 })] };
  })(),
  chair_mountain_climb: { aparato: 'silla', poses: [
    { t: 124, fr: 'ccw', ancla: ['pelvis', [236, 92]], pc: { o: [192, 67], p: 180, polo: [-0.6, 1, 0] }, pl: { o: 'pedal', p: 205, punta: true }, bc: { o: { j: 'rodilla:pc', d: [2, 5, 3] } }, bl: { o: { j: 'rodilla:pc', d: [6, 7, -5] } }, ap: { pedal: 3 }, d: 1000, q: 400 },
    { t: 100, fr: 'ccw', ancla: ['pelvis', [200, 140]], pc: { o: [192, 67], p: 180 }, pl: { o: 'pedal', p: 235, punta: true }, bc: [150, 10, 0, 10], ap: { pedal: 30 }, d: 1700, q: 500 },
  ] },
  chair_triceps_press: (() => {
    const p = (pedal: number, e: P = {}): Pose => ({ t: 96, fr: 'cw', ancla: ['pelvis', [268, M + 9]], pc: { o: [326, M + 3], p: 0 }, bc: { o: { n: 'pedal', d: [0, 4, 0] }, polo: 'b' }, ap: { pedal }, d: 1100, q: 300, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [p(17, { q: 400 }), p(6, { d: 1200 })] };
  })(),
  chair_spine_twist: (() => {
    const p = (r: number, l: number, pedal: number, e: P = {}): Pose => ({ t: 90, fr: 'z', col: { r: [r * 0.15, r * 0.35, r * 0.5], l: [l * 0.3, l * 0.35, l * 0.35] }, cab: { r: r * 0.3 }, ancla: ['pelvis', [202, 73]], pc: [90, 6, 0, 85, 25], bc: { o: { n: 'pedal', d: [0, 6, 0] }, polo: 'b' }, bl: [0, 12, 0, 20], ap: { pedal }, d: 1200, q: 300, ...e });
    return { aparato: 'silla', cam: { yaw: 25, pitch: 18 }, poses: [p(0, 12, 32, { q: 400 }), p(45, 34, 25, { d: 1400, q: 500 })] };
  })(),
  // ---------- Corrector de columna y Ladder Barrel ----------
  sc_apertura: (() => {
    const p = (abd: number, e: P = {}): Pose => ({ t: 148, fr: 'cw', col: { f: [0, -8, -14] }, cab: { f: -8 }, ancla: ['pelvis', [186, 12]], pc: { o: [240, M + 3], p: 0 }, bc: [90, abd, 0, 12], d: 1500, q: 400, ...e });
    return { aparato: 'barril', cam: { yaw: 30, pitch: 20 }, poses: [p(0, { q: 500 }), p(80, { pecho: 3, d: 1700, q: 800 })] };
  })(),
  sc_swan: (() => {
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [152, 32]], pc: { o: [232, M + 3], p: 0 }, bc: { o: [86, M + 2.8], polo: 'fuera' }, d: 1300, q: 400, ...e });
    return { aparato: 'barril', poses: [p(189, [0, 0, 0], -10, { q: 400 }), p(184, [-6, -14, -18], -12, { d: 1500, q: 700 })] };
  })(),
  bar_swan_dive: (() => {
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [122, 101]], pc: { o: [205, 84], p: 5 }, bc: [176, 10, 0, 0], d: 1400, q: 400, ...e });
    return { aparato: 'barril', opc: ['escalera'], cam: { yaw: 25, pitch: 10 }, poses: [p(194, [10, 16, 20], 10, { q: 400 }), p(176, [-6, -12, -14], -10, { d: 1600, q: 700 })] };
  })(),
  bar_side_sit_ups: (() => {
    const p = (l: number, e: P = {}): Pose => ({ t: 180, fr: 'z', col: { l: [l * 0.25, l * 0.35, l * 0.4] }, cab: { l: l * 0.2 }, ancla: ['pelvis', [122, 107]], pc: { o: [205, 106, -6], polo: 'f', pie: 0 }, pl: { o: [204, 94, 8], polo: 'f', pie: 0 }, bc: [70, -30, 0, 125], bl: [70, -30, 0, 125], d: 1300, q: 300, ...e });
    return { aparato: 'barril', opc: ['escalera'], cam: { yaw: 15, pitch: 12 }, poses: [p(0, { q: 400 }), p(-40, { d: 1400 }), p(34, { d: 1700, q: 500 }), p(0, { d: 1200 })] };
  })(),
  // ---------- Posparto por etapas ----------
  fund_suelo_pelvico: (() => {
    const vientre = (z: number): Apoyo => ({ o: { j: 'pelvis', d: [-5, 9, z] }, polo: 'fuera' });
    return { aparato: 'mat', poses: [
      sup(150, { bc: vientre(8), bl: vientre(-8), pecho: 3, d: 1600, q: 300 }),
      sup(150, { bc: vientre(7), bl: vientre(-7), pecho: 0, d: 1300, q: 2200 }),
    ] };
  })(),
  // ======================= Tanda 3 (22/12/2026): lo que sale en las fichas de sala y más Generador =======================
  // ---------- Suelo y accesorios ----------
  mat_teaser: (() => {
    const p = (t: number, f: number[], cab: number, y: number, brazo: number, d: number, q = 0): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [150, y]], pc: [228 - t, 0, 0, 0, 70], bc: [brazo, 4, 0, 0], d, q });
    return { aparato: 'mat', poses: [
      p(180, [0, 0, 0], 10, YS, 168, 1000, 300), p(180, [0, 14, 20], 20, YS, 120, 800), p(150, [12, 18, 18], 18, M + 8, 118, 900), p(122, [4, 5, 3], 2, M + 10, 116, 1000, 1200),
      p(150, [12, 18, 18], 18, M + 8, 118, 1000), p(180, [0, 14, 20], 20, YS, 120, 900),
    ] };
  })(),
  mat_leg_pull_front: (() => {
    const punta: Apoyo = { o: [228.6, 22.5], p: -100 }, sube = [-16, 0, 0, 0, 0, -12];
    const p = (e: P = {}): Pose => ({ t: 162.5, fr: 'ccw', cab: { f: -6 }, ancla: ['pelvis', [148.6, 47.8]], pc: punta, bc: { o: [105, M + 2.8] }, d: 1000, q: 300, ...e });
    return { aparato: 'mat', poses: [p({ t: 167, cab: { f: 0 }, ancla: ['pelvis', [151, 50]], pc: { o: [191, 22.5], p: -100 }, q: 400 }), p({ d: 1400, q: 1200 }), p({ pc: sube, pl: punta, q: 400 }), p({ q: 200 }), p({ pl: sube, q: 400 }), p({ q: 300 })] };
  })(),
  mat_push_up: (() => {
    const plano: Apoyo = { o: [58, M + 3], p: 0 }, puntas: Apoyo = { o: [71, 22.5], p: -80 }, talones: Apoyo = { o: [63, 19], p: -50 }, cerca: Apoyo = { o: [95, M + 2.8], polo: 'b' };
    const p = (t: number, x: number, y: number, e: P): Pose => ({ t, fr: 'cw', cab: { f: -4 }, ancla: ['pelvis', [x, y]], pc: puntas, bc: { o: [195, M + 2.8], polo: 'd' }, d: 1000, q: 200, ...e });
    const abajo: P = { pc: plano, col: { f: [20, 28, 24] }, cab: { f: 14 }, bc: cerca, d: 1400, q: 200 }, camina: P = { pc: talones, cab: { f: 4 }, bc: { o: [147, M + 2.8], polo: 'd' }, d: 900, q: 0 };
    return { aparato: 'mat', poses: [
      p(90, 58, 90, { pc: plano, cab: { f: 0 }, bc: [0, 6, 0, 0], q: 300 }), p(8, 54, 88, abajo), p(-38, 105, 90, camina),
      p(17.5, 151, 47.8, { d: 1000, q: 300 }), p(5, 154.6, 29.8, { d: 1100 }), p(17.5, 151, 47.8, { d: 900, q: 300 }), p(-38, 105, 90, { ...camina, d: 1000 }), p(8, 54, 88, abajo),
    ] };
  })(),
  mat_side_bend: (() => {
    const arco: P = { t: 148, col: { l: [-8, -14, -14] }, ancla: ['tobillo:pl', [226, M + 7]], pc: [0, -6, 0, 0, 40], pl: [0, 6, 0, 0, 30], bl: { o: [116, M + 2.8], polo: [0, 0, -1] }, bc: [0, 168, 0, 0], d: 1500, q: 700 };
    const baja: P = { t: 152, col: { l: [8, 10, 10] }, ancla: ['tobillo:pl', [226, M + 7]], pc: [0, 17, 0, 0, 40], pl: [0, -17, 0, 0, 30], bl: { o: [116, M + 2.8], polo: [0, 0, -1] }, bc: [0, 60, 0, 0], d: 1300, q: 150 };
    const base = sentadoLado({ bc: [0, 25, 0, 20], bl: { o: [116, M + 2.8], polo: [0, 0, -1] }, q: 300 });
    return { aparato: 'mat', poses: [base, { ...base, ...arco }, { ...base, ...baja }, { ...base, ...arco }] };
  })(),
  acc_pica_bisagra: (() => {
    // La pica toca cabeza, espalda alta y sacro: una mano detrás del cuello y la otra detrás de la cintura
    const p = (t: number, x: number, y: number, cuello: V3, cintura: V3, e: P = {}): Pose => ({ t, fr: 'cw', ancla: ['pelvis', [x, y]], pc: { o: [150, M + 3], p: 0 }, bc: { o: { j: 'hombros', d: cuello }, polo: 'fuera' }, bl: { o: { j: 'pelvis', d: cintura }, polo: 'b' }, d: 1300, q: 400, ...e });
    return { aparato: 'mat', extras: [{ tipo: 'barra', a: { j: 'muneca:bc' }, b: { j: 'muneca:bl' }, r: 25 }], poses: [
      p(90, 149, 89.5, [-10.5, 6, 3], [-10.5, 14, -3]), p(42, 125, 84, [-2.6, 11.8, 3], [3.4, 17.2, -3], { d: 1600, q: 500 }),
    ] };
  })(),
  acc_fitball_descanso: (() => {
    const p = (pecho: number, e: P = {}): Pose => ({ t: 122, fr: 'ccw', col: { f: [12, 26, 26] }, cab: { f: 14 }, ancla: ['pelvis', [161, 58]], pc: { o: [237, M + 2.8], p: -62, punta: true }, bc: { o: [92, 30, 20], polo: 'fuera' }, bl: { o: [92, 30, -20], polo: 'fuera' }, pecho, d: 1800, q: 300, ...e });
    return { aparato: 'mat', extras: [{ tipo: 'balon', c: [130, 35, 0], r: 32 }], poses: [p(0, { q: 500 }), p(4, { d: 1700 })] };
  })(),
  acc_rulo_sacro: (() => {
    const p = (giro: number, e: P = {}): Pose => ({ t: 196, fr: 'cw', giro, col: { r: -giro }, h: 170, ancla: ['pelvis', [150, M + 21.5]], pc: [118, 0, 0, 135, 40], bc: { o: { j: 'rodilla:pc', d: [2, -7, 0] }, polo: 'fuera' }, bl: { o: { j: 'rodilla:pl', d: [2, -7, 0] }, polo: 'fuera' }, d: 1100, q: 200, ...e });
    return { aparato: 'mat', cam: { yaw: 48, pitch: 16 }, extras: [{ tipo: 'rulo', a: [150, 10.5, -30], b: [150, 10.5, 30], r: 7.5 }], poses: [
      p(0, { pc: { o: [206, M + 3], p: 0 }, bc: BRAZOS, bl: BRAZOS, q: 400 }), p(0, { d: 1400, q: 400 }), p(-14), p(0, { q: 0 }), p(14), p(0),
    ] };
  })(),
  // ---------- Reformer ----------
  ref_stomach_massage: (() => {
    const p = (carro: number, e: P = {}): Pose => ({ t: 106, fr: 'cw', col: { f: [12, 16, 18] }, cab: { f: 12 }, ancla: ['pelvis', { n: 'carro', d: [28, 9, 0] }], pc: { o: { n: 'barra', d: [-2, 3, 0] }, p: 60, punta: true }, bc: { o: { n: 'carro', d: [40, 2, 0] }, polo: 'b' }, ap: { carro }, d: 1100, q: 200, ...e });
    return { aparato: 'reformer', cam: { yaw: 12, pitch: 6 }, poses: [p(0, { q: 400 }), p(0.6, { d: 1200, q: 300 })] };
  })(),
  ref_dead_bug_straps: (() => {
    const larga = [28, 0, 0, 4, 50], arriba = [160, 4, 0, 0], frente90 = [90, 4, 0, 0];
    const p = (e: P): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: MESA, pl: MESA, bc: frente90, bl: frente90, correas: 'manos', ap: { carro: 0.16 }, d: 1100, q: 300, ...e });
    return { aparato: 'reformer', poses: [p({ q: 400 }), p({ pc: larga, bl: arriba, d: 1300 }), p({}), p({ pl: larga, bc: arriba, d: 1300 })] };
  })(),
  ref_short_box_flat: (() => {
    const p = (t: number, e: P = {}): Pose => ({ t, fr: 'cw', ancla: ['pelvis', { n: 'cajaCorta', d: [0, 9, 0] }], pc: { o: [213, 46], p: 20 }, bc: [82, 6, 0, 0], d: 1300, q: 300, ...e });
    return { aparato: 'reformer', opc: ['cajaCorta', 'correa'], cam: { yaw: 14, pitch: 6 }, poses: [p(89, { q: 400 }), p(122, { d: 1600, q: 600 })] };
  })(),
  ref_pelvic_curl: (() => {
    const pu = (t: number, e: P = {}): Pose => ({ t, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: { o: 'talonBarra', p: 80 }, bc: [-3, 6, 0, 0], ap: { carro: 0 }, d: 900, ...e });
    return { aparato: 'reformer', poses: [pu(180, { q: 300 }), pu(187, { d: 700, q: 200 }), pu(220, { col: { f: [0, 16, 14] }, d: 1200 }), pu(214, { d: 700, q: 900 }), pu(220, { col: { f: [0, 16, 14] } })] };
  })(),
  ref_standing_row: (() => {
    const p = (bc: number[], carro: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['tobillo:pc', [-62, 3]], pc: [0, 0, 0, 0, 0, 0], bc, correas: 'manos', ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: 14, pitch: 8 }, poses: [p([62, 10, 0, 4], 0.04, { q: 400 }), p([62, 10, 0, 4], 0.04, { col: { f: [0, -2, -4] }, d: 600 }), p([-22, 14, 0, 96], 0.42, { col: { f: [0, -2, -4] }, d: 1200, q: 400 })] };
  })(),
  ref_long_stretch: (() => {
    const p = (x: number, y: number, t: number, carro: number, e: P = {}): Pose => ({ t, fr: 'cw', cab: { f: -4 }, ancla: ['pelvis', [x, y]], pc: { o: { n: 'carro', d: [-14, 17, 0] }, p: -80 }, bc: { o: 'barra' }, ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', poses: [p(200, 111.5, 32, 0, { q: 500 }), p(179.5, 110.4, 31, 0.5, { d: 1400, q: 300 })] };
  })(),
  ref_heel_raises: (() => {
    // Las piernas no se doblan: el carro solo se mueve lo que da el tobillo
    const p = (ang: number, carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: { o: { n: 'barra', d: [2, 3, 0] }, p: ang, punta: true }, bc: [-3, 6, 0, 0], ap: { carro }, d: 900, q: 300, ...e });
    return { aparato: 'reformer', poses: [p(60, 0.814, { q: 300 }), p(92, 0.606, { d: 1100 }), p(38, 0.913, { d: 1100, q: 500 })] };
  })(),
  ref_knee_stretch_flat: (() => {
    const p = (x: number, y: number, t: number, carro: number, e: P = {}): Pose => ({ t, fr: 'cw', cab: { f: -2 }, ancla: ['pelvis', [x, y]], pc: { o: { n: 'carro', d: [-12, 6, 0] }, p: 170, polo: 'f' }, bc: { o: 'barra' }, ap: { carro }, d: 1000, q: 200, ...e });
    return { aparato: 'reformer', poses: [p(150, 92.5, 28, 0, { q: 400 }), p(150.3, 96.3, 25, 0.4, { d: 1100, q: 250 })] };
  })(),
  ref_hundred: (() => {
    const cur: P = { col: { f: [0, 14, 20] }, cab: { f: 18, n: 6 } };
    const p = (bc: number, carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', ancla: ['pelvis', 'cadera'], pc: [48, 0, 0, 0, 70], bc: [bc, 5, 0, 0], correas: 'manos', ap: { carro }, d: 200, ...e });
    return { aparato: 'reformer', poses: [
      p(90, 0.1, { cab: { f: 10 }, pc: MESA, d: 900, q: 300 }), p(40, 0.45, { ...cur, d: 1200, q: 200 }),
      p(48, 0.44, cur), p(33, 0.46, cur), p(48, 0.44, cur), p(33, 0.46, cur), p(48, 0.44, cur), p(33, 0.46, cur), p(48, 0.44, cur), p(33, 0.46, cur), p(40, 0.45, { ...cur, q: 300 }),
    ] };
  })(),
  ref_short_spine: (() => {
    const p = (t: number, f: number[], pc: number[], carro: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, h: 162, ancla: ['hombros', 'hombro'], pc, bc: [-3, 8, 0, 0], correas: 'pies', ap: { carro }, d: 1200, q: 250, ...e });
    return { aparato: 'reformer', cam: { yaw: 14, pitch: 6 }, poses: [
      p(180, [0, 0, 0], [105, 28, 45, 110, 40], 0.12, { q: 400 }), p(180, [0, 0, 0], [58, 6, 20, 0, 50], 0.44), p(254, [18, 26, 24], [96, 4, 10, 0, 50], 0.02, { d: 1600 }),
      p(254, [18, 26, 24], [122, 26, 40, 105, 40], 0.02, { d: 1000 }), p(206, [4, 14, 10], [118, 28, 45, 112, 40], 0.06, { d: 1600, q: 0 }),
    ] };
  })(),
  ref_swan: (() => {
    const p = (f: number[], cab: number, carro: number, e: P = {}): Pose => ({ t: 0, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', { n: 'cajaX', d: [60, 6.5, 0] }], pc: [0, 0, 0, 0, 85], bc: { o: 'barra', polo: [-0.4, -1, 0] }, ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', opc: ['caja'], poses: [p([0, 0, 0], -4, 0, { q: 400 }), p([-6, -14, -18], -12, 0.42, { d: 1600, q: 600 })] };
  })(),
  ref_footwork_prehensil: (() => {
    // Dedos sobre la barra y talón por debajo, como si el pie la abrazara
    const garra: Apoyo = { o: { n: 'barra', d: [1, 7, 0] }, p: 100, punta: true };
    const p = (carro: number, e: P = {}): Pose => ({ t: 180, fr: 'cw', h: 162, ancla: ['hombros', 'hombro'], pc: garra, bc: [-3, 6, 0, 0], ap: { carro }, d: 1100, q: 250, ...e });
    return { aparato: 'reformer', poses: [p(0, { q: 300 }), p(0.5, { d: 1200 })] };
  })(),
  ref_box_t: (() => {
    const p = (bc: number[], carro: number, e: P = {}): Pose => ({ t: 180, fr: 'ccw', cab: { f: -6 }, ancla: ['pelvis', { n: 'cajaX', d: [82, 6.5, 0] }], pc: [0, 0, 0, 0, 80], bc, correas: 'manos', ap: { carro }, d: 1200, q: 300, ...e });
    return { aparato: 'reformer', opc: ['caja'], cam: { yaw: 18, pitch: 42 }, poses: [p([150, 14, 0, 0], 0.06, { q: 400 }), p([-6, 90, 0, 0], 0.36, { col: { f: [0, -6, -10] }, cab: { f: -4 }, d: 1500, q: 700 })] };
  })(),
  // ---------- Cadillac ----------
  cad_roll_down: (() => {
    const p = (t: number, f: number[], cab: number, barra: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [132, 75]], pc: { o: [215, 71], p: 80 }, bc: { o: 'barra', polo: 'd' }, ap: { barra }, d: 1200, q: 200, ...e });
    return { aparato: 'cadillac', opc: ['barraArriba'], poses: [
      p(90, [0, 0, 0], 0, 149, { q: 400 }), p(98, [8, 14, 16], 16, 144), p(138, [10, 16, 18], 18, 180, { d: 1700, q: 500 }), p(98, [8, 14, 16], 16, 144, { d: 1600 }), p(90, [0, 0, 0], 0, 149, { d: 900 }),
    ] };
  })(),
  cad_seated_rowing: (() => {
    const p = (bc: number[], e: P = {}): Pose => ({ t: 90, fr: 'ccw', ancla: ['pelvis', [120, 75]], pc: { o: [36, 71], p: 92 }, bc, muelles: 'manos', d: 1100, q: 250, ...e });
    return { aparato: 'cadillac', opc: ['muelleBajo'], cam: { yaw: -14, pitch: 8 }, poses: [p([80, 10, 0, 4], { q: 400 }), p([80, 10, 0, 4], { col: { f: [0, -2, -4] }, d: 600 }), p([-14, 20, 0, 108], { col: { f: [0, -2, -4] }, d: 1200, q: 400 })] };
  })(),
  cad_mermaid_bar: (() => {
    const p = (l: number[], barra: number, abd: number, e: P = {}): Pose => ({ t: 90, fr: 'z', col: { l }, ancla: ['pelvis', [108, 75]], pc: CRUZADAS, bc: { o: 'barra', polo: 'd' }, bl: [0, abd, 0, 6], ap: { barra }, d: 1300, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [p([0, 0, 0], 176, 20, { q: 400 }), p([0, 0, 0], 176, 165, { d: 900, q: 150 }), p([8, 14, 16], 150, 176, { d: 1500, q: 700 }), p([0, 0, 0], 176, 165, { d: 1300, q: 150 })] };
  })(),
  cad_seated_back_ext: (() => {
    const p = (f: number[], cab: number, barra: number, e: P = {}): Pose => ({ t: 90, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [140, 75]], pc: { o: [57, 71], p: 95 }, bc: { o: 'barra', polo: 'fuera' }, ap: { barra }, d: 1300, q: 400, ...e });
    return { aparato: 'cadillac', opc: ['barraArriba'], poses: [p([0, 2, 4], 0, 150, { q: 400 }), p([-3, -14, -22], -14, 137, { d: 1700, q: 700 })] };
  })(),
  cad_cat_stretch: (() => {
    const p = (t: number, f: number[], cab: number, x: number, barra: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [x, 112.5]], pc: { o: [81, 72], p: 180, polo: 'f' }, bc: { o: 'barra' }, ap: { barra }, d: 1400, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [p(88, [0, 0, 0], 0, 123, 156, { q: 400 }), p(62, [12, 20, 22], 26, 114, 194, { d: 1700, q: 500 }), p(50, [0, -8, -10], -8, 112, 139, { d: 1700, q: 500 })] };
  })(),
  cad_standing_pull_down: (() => {
    const p = (b: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['tobillo:pc', [-62, 3]], pc: [0, 0, 0, 0, 0, 0], bc: [b, 9, 0, 0], muelles: 'manos', d: 1200, q: 300, ...e });
    return { aparato: 'cadillac', poses: [p(94, { q: 400 }), p(94, { col: { f: [0, -2, -3] }, d: 500 }), p(2, { col: { f: [0, -2, -3] }, d: 1400, q: 500 })] };
  })(),
  cad_hamstring_spring: (() => {
    const p = (a: number, e: P = {}): Pose => sup(100, { pc: [a, 0, 0, 0, 20], pl: LARGA, bc: BRAZOS, muelles: 'pc', d: 1300, q: 300, ...e }, YC);
    return { aparato: 'cadillac', poses: [p(56, { q: 300 }), p(100, { d: 1700, q: 900 }), p(84, { d: 1000, q: 200 })] };
  })(),
  cad_roll_up_bar: (() => {
    const p = (t: number, f: number[], cab: number, y: number, brazo: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [118, y]], pc: { o: [35, 71], p: 92 }, bc: [brazo, 10, 0, 0], muelles: 'manos', d: 1100, q: 150, ...e });
    return { aparato: 'cadillac', extras: [{ tipo: 'barra', a: { j: 'muneca:bc', d: [0, 0, 10] }, b: { j: 'muneca:bl', d: [0, 0, -10] } }], poses: [
      p(0, [0, 0, 0], 10, YC, 78, { q: 400 }), p(0, [0, 16, 22], 20, YC, 64, { d: 900 }), p(42, [10, 16, 18], 18, 75, 92, { d: 1200, q: 0 }), p(84, [8, 14, 16], 16, 75, 122, { q: 0 }), p(92, [0, 0, 0], 0, 75, 84, { d: 700, q: 500 }),
      p(84, [8, 14, 16], 16, 75, 122, { d: 800, q: 0 }), p(42, [10, 16, 18], 18, 75, 92, { q: 0 }), p(0, [0, 16, 22], 20, YC, 64, { d: 1200, q: 0 }),
    ] };
  })(),
  cad_teaser: (() => {
    const p = (t: number, f: number[], cab: number, y: number, barra: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [165, y]], pc: [228 - t, 0, 0, 0, 70], bc: { o: 'barra', polo: 'fuera' }, ap: { barra }, d: 1200, q: 200, ...e });
    return { aparato: 'cadillac', opc: ['barraArriba'], poses: [
      p(180, [0, 0, 0], 10, YC, 184, { q: 400 }), p(180, [0, 12, 18], 18, YC, 176, { d: 900, q: 0 }), p(150, [12, 16, 16], 16, 74, 156, { d: 900, q: 0 }), p(124, [4, 6, 5], 3, 76, 140, { d: 1000, q: 1100 }), p(150, [12, 16, 16], 16, 74, 156, { d: 1000, q: 0 }),
    ] };
  })(),
  cad_tower: (() => {
    const pieB: Apoyo = { o: { n: 'barra', d: [6, 4, 0] }, p: 180, polo: [-1, 0.4, 0] };
    const p = (t: number, f: number[], barra: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, h: 8, ancla: ['hombros', [220, YC]], pc: pieB, bc: BRAZOS, ap: { barra }, d: 1300, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['barraAbajo'], poses: [p(0, [0, 0, 0], 165, { q: 400 }), p(0, [0, 0, 0], 146.5), p(-85, [20, 25, 25], 121, { d: 1900, q: 500 }), p(0, [0, 0, 0], 146.5, { d: 2000 })] };
  })(),
  cad_monkey: (() => {
    const p = (t: number, f: number[], cab: number, y: number, barra: number, pp: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [165, y]], pc: { o: { n: 'barra', d: [0, -4, 0] }, p: pp, polo: [-0.6, 1, 0.5] }, pl: { o: { n: 'barra', d: [0, -4, 0] }, p: pp, polo: [-0.6, 1, -0.5] }, bc: { o: { n: 'barra', d: [0, 0, 20] }, polo: 'fuera' }, bl: { o: { n: 'barra', d: [0, 0, -20] }, polo: 'fuera' }, ap: { barra }, d: 1400, q: 400, ...e });
    return { aparato: 'cadillac', opc: ['barraAbajo'], cam: { yaw: 10, pitch: 6 }, poses: [p(180, [0, 8, 10], 12, YC, 178, 100, { q: 400 }), p(152, [14, 20, 20], 20, 78, 143, 150, { d: 1700, q: 600 })] };
  })(),
  cad_thigh_stretch: (() => {
    const p = (t: number, e: P = {}): Pose => ({ t, fr: 'ccw', ancla: ['rodilla:pc', [128, 71]], pc: [0, 0, 0, 180 - t, 90], bc: [t - 4, 8, 0, 0], muelles: 'manos', d: 1300, q: 400, ...e });
    return { aparato: 'cadillac', poses: [p(90, { q: 400 }), p(60, { d: 1600, q: 600 })] };
  })(),
  cad_leg_openings: (() => {
    const p = (abd: number, e: P = {}): Pose => sup(100, { pc: [60, abd, abd * 0.7, 0, 45], bc: [-4, 12, 0, 0], muelles: 'pies', d: 1200, q: 250, ...e }, YC);
    return { aparato: 'cadillac', cam: { yaw: 42, pitch: 14 }, poses: [p(3, { q: 300 }), p(36, { d: 1300, q: 500 })] };
  })(),
  cad_prone_swan_springs: (() => {
    const p = (f: number[], cab: number, bc: number[], e: P = {}): Pose => ({ t: 180, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [150, YC]], pc: [0, 0, 0, 0, 88], bc, muelles: 'manos', d: 1200, q: 300, ...e });
    return { aparato: 'cadillac', opc: ['muelleBajo'], poses: [p([0, 0, 0], -6, [172, 8, 0, 0], { q: 400 }), p([0, -2, -4], -8, [166, 10, 0, 0], { d: 700, q: 200 }), p([-3, -12, -16], -8, [-8, 14, 0, 0], { d: 1500, q: 700 })] };
  })(),
  cad_supine_triceps: (() => {
    const p = (codo: number, e: P = {}): Pose => sup(125, { pc: { o: [186, 69], p: 0 }, bc: [4, 7, 0, codo], muelles: 'manos', d: 1200, q: 300, ...e }, YC);
    return { aparato: 'cadillac', poses: [p(108, { q: 300 }), p(3, { d: 1300, q: 400 })] };
  })(),
  // ---------- Silla ----------
  chair_washer_woman: (() => {
    const p = (t: number, f: number[], cab: number, pedal: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [290, 88]], pc: { o: [300, M + 3], p: 180 }, bc: { o: 'pedal' }, ap: { pedal }, d: 1300, q: 400, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [p(146, [16, 24, 24], 22, 17, { q: 400 }), p(164, [20, 28, 26], 24, 4, { d: 1600, q: 500 })] };
  })(),
  chair_mermaid: (() => {
    const p = (l: number, pedal: number, abd: number, e: P = {}): Pose => ({ t: 90, fr: 'z', col: { l: [l * 0.26, l * 0.36, l * 0.38] }, cab: { l: l * 0.15 }, ancla: ['pelvis', [202, 73]], pc: [90, 6, 0, 85, 25], bc: { o: { n: 'pedal', d: [0, 6, 0] }, polo: 'b' }, bl: [0, abd, 0, 6], ap: { pedal }, d: 1300, q: 300, ...e });
    return { aparato: 'silla', cam: { yaw: 16, pitch: 12 }, poses: [p(12, 32, 20, { q: 400 }), p(12, 32, 165, { d: 900, q: 150 }), p(48, 21, 176, { d: 1500, q: 700 }), p(12, 32, 165, { q: 150 })] };
  })(),
  chair_pull_up: (() => {
    const p = (t: number, f: number[], cab: number, x: number, y: number, pedal: number, e: P = {}): Pose => ({ t, fr: 'ccw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [x, y]], pc: { o: 'pedal', p: 205, punta: true }, bc: { o: [176, 66.5] }, ap: { pedal }, d: 1300, q: 400, ...e });
    return { aparato: 'silla', poses: [p(150, [6, 10, 10], 10, 229, 103, 4, { q: 400 }), p(172, [10, 14, 14], 18, 214, 132, 26, { d: 1700, q: 700 })] };
  })(),
  chair_single_leg_pump: (() => {
    const p = (pedal: number): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', [188, 70]], pc: { o: 'pedal', p: -24, punta: true }, pl: [91, 0, 0, 0, 50], bc: { o: [172, 66.5] }, ap: { pedal }, d: 1100, q: 250 });
    return { aparato: 'silla', poses: [p(17), p(3)] };
  })(),
  chair_bridge_pedal: (() => {
    const xh = 336, apoyo = (p: number): Apoyo => ({ o: 'pedal', p, punta: true });
    const pu = (t: number, pp: number, pedal: number, e: P = {}): Pose => ({ t, fr: 'ccw', h: 8, ancla: ['hombros', [xh, YS]], pc: apoyo(pp), bc: { o: [xh - 52, M + 3], polo: 'fuera' }, ap: { pedal }, d: 1000, ...e });
    return { aparato: 'silla', opc: ['mat'], poses: [
      pu(0, 112, 17, { q: 400 }), pu(0, 150, 4, { d: 1100, q: 150 }), pu(-32, 146, 4, { col: { f: [0, 16, 14] }, d: 1200 }), pu(-26, 146, 4, { d: 600, q: 1000 }), pu(-32, 146, 4, { col: { f: [0, 16, 14] } }), pu(0, 150, 4, { d: 900 }),
    ] };
  })(),
  chair_calf_press: (() => {
    const p = (pp: number, pedal: number, e: P = {}): Pose => ({ t: 90, fr: 'cw', ancla: ['pelvis', [172, 70]], pc: { o: 'pedal', p: pp, punta: true }, bc: { o: [156, 66.5] }, ap: { pedal }, d: 1000, q: 300, ...e });
    return { aparato: 'silla', poses: [p(-2, 18, { q: 300 }), p(-52, 9, { d: 1000, q: 400 })] };
  })(),
  // ---------- Corrector de columna y Ladder Barrel ----------
  bar_short_box_flat: (() => {
    const p = (t: number, e: P = {}): Pose => ({ t, fr: 'cw', ancla: ['pelvis', [126, 102]], pc: { o: [205, 77], p: 30 }, bc: [82, 6, 0, 0], d: 1300, q: 300, ...e });
    return { aparato: 'barril', opc: ['escalera'], poses: [p(89, { q: 400 }), p(122, { d: 1600, q: 600 })] };
  })(),
  bar_short_box: (() => {
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [126, 102]], pc: { o: [205, 77], p: 30 }, bc: [74, 6, 0, 0], d: 1200, q: 200, ...e });
    return { aparato: 'barril', opc: ['escalera'], poses: [p(88, [0, 0, 0], 0, { q: 400 }), p(98, [8, 14, 16], 16), p(160, [10, 16, 16], 16, { d: 1700, q: 500 }), p(98, [8, 14, 16], 16, { d: 1600 }), p(88, [0, 0, 0], 0, { d: 900 })] };
  })(),
  bar_side_leg_lift: (() => {
    const p = (abd: number, e: P = {}): Pose => ({ t: 180, fr: 'z', col: { l: [-4, -9, -9] }, cab: { l: -2 }, ancla: ['pelvis', [122, 107]], pc: [-8, abd, 0, 0, 60], pl: { o: [204, 94, 0], polo: 'f', pie: 0 }, bl: { o: [62, 36, 0], polo: 'b' }, bc: [0, -10, 0, 0], d: 1100, q: 300, ...e });
    return { aparato: 'barril', opc: ['escalera'], cam: { yaw: 12, pitch: 8 }, poses: [p(-2, { q: 400 }), p(34, { d: 1100, q: 400 })] };
  })(),
  bar_side_stretch_standing: (() => {
    const p = (t: number, x: number, l: number[], abd: number, mano: V3, e: P = {}): Pose => ({ t, fr: 'z', col: { l }, ancla: ['pelvis', [x, 86.6]], pc: { o: [56, 3], polo: 'f', pie: 0 }, pl: { o: [36, 3], polo: 'f', pie: 0 }, bc: { o: mano, polo: 'd' }, bl: [0, abd, 0, 4], d: 1300, q: 300, ...e });
    return { aparato: 'barril', opc: ['escalera'], poses: [p(90, 46, [0, 0, 0], 14, [92, 90, 8], { q: 400 }), p(90, 46, [0, 0, 0], 168, [92, 90, 8], { d: 900, q: 150 }), p(68, 47, [16, 22, 24], 176, [134, 99, 8], { ancla: ['pelvis', [47, 84]], pc: { o: [56, 3], polo: 'f', pie: -22 }, pl: { o: [36, 3], polo: 'f', pie: 0 }, d: 1700, q: 800 }), p(90, 46, [0, 0, 0], 168, [92, 90, 8], { d: 1300, q: 150 })] };
  })(),
  sc_hip_flexor_stretch: (() => {
    const suelo: Apoyo = { o: [198, M + 3], p: 0 };
    const p = (e: P): Pose => ({ t: 195, fr: 'cw', col: { f: [0, -12, -12] }, h: 178, ancla: ['pelvis', [140, 34.5]], pc: suelo, pl: suelo, bc: [0, 25, 0, 0], d: 1200, q: 300, ...e });
    const abraza: P = { pc: [112, 0, 0, 128, 40], bc: { o: { j: 'rodilla:pc', d: [2, -7, 0] }, polo: 'fuera' }, bl: { o: { j: 'rodilla:pc', d: [-2, -9, -5] }, polo: 'fuera' } };
    return { aparato: 'barril', poses: [p({ q: 400 }), p({ ...abraza, d: 1300 }), p({ ...abraza, pl: { o: [218, 8], p: 62 }, d: 1500, q: 1400 }), p({ ...abraza })] };
  })(),
  sc_thoracic_ext_seated: (() => {
    const p = (t: number, f: number[], cab: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [190, 12]], pc: { o: [240, M + 3], p: 0 }, bc: nuca(7), bl: nuca(-7), d: 1400, q: 400, ...e });
    return { aparato: 'barril', poses: [p(136, [0, 6, 10], 14, { q: 400 }), p(148, [0, -10, -22], -4, { d: 1700, q: 700 })] };
  })(),
  sc_side_kick: (() => {
    const p = (fl: number, e: P = {}): Pose => ({ t: 178, fr: 'z', col: { l: [-3, -7, -7] }, cab: { l: 6 }, ancla: ['pelvis', [160, 41]], pc: [fl, 12, 0, 0, 60], pl: { o: [240, 14, 0], polo: 'f', pie: 40 }, bl: { o: [82, M + 3, 26], polo: 'b' }, bc: { o: [112, M + 3, 34], polo: 'b' }, d: 1000, q: 150, ...e });
    return { aparato: 'barril', cam: { yaw: -30, pitch: 28 }, poses: [p(0, { q: 300 }), p(62), p(-20, { d: 1200 }), p(0, { d: 700 })] };
  })(),
  sc_hundred: (() => {
    const p = (b: number, e: P = {}): Pose => ({ t: 148, fr: 'cw', col: { f: [0, -9, -13] }, cab: { f: 2 }, ancla: ['pelvis', [188, 12]], pc: [77, 0, 0, 0, 65], bc: [b, 6, 0, 0], d: 200, ...e });
    return { aparato: 'barril', poses: [p(8, { pc: { o: [240, M + 3], p: 0 }, d: 900, q: 400 }), p(20, { d: 1300, q: 200 }), p(28), p(12), p(28), p(12), p(28), p(12), p(28), p(12), p(20, { q: 300 })] };
  })(),
  sc_roll_up: (() => {
    const p = (t: number, f: number[], cab: number, brazo: number, e: P = {}): Pose => ({ t, fr: 'cw', col: { f }, cab: { f: cab }, ancla: ['pelvis', [190, 12]], pc: { o: [240, M + 3], p: 0 }, bc: [brazo, 6, 0, 0], d: 1100, q: 150, ...e });
    return { aparato: 'barril', poses: [p(150, [0, -8, -12], -2, 150, { q: 400 }), p(148, [0, 6, 14], 18, 92, { d: 1000, q: 0 }), p(112, [8, 14, 16], 16, 104, { d: 1100, q: 0 }), p(90, [0, 0, 0], 0, 88, { d: 800, q: 500 }), p(112, [8, 14, 16], 16, 104, { d: 900, q: 0 }), p(148, [0, 6, 14], 18, 92, { d: 1200, q: 0 })] };
  })(),
};
