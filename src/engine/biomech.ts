import { ANT, COLORES } from '../data';

export const G = 9.81;
const R = Math.PI / 180;
export type Counts = Record<string, number>;

/** F = F_rojo × Σ(nᵢ × factorᵢ) × g */
export function fuerzaMuelles(c: Counts, frefKg: number) {
  const kgf = COLORES.reduce((s, col) => s + (c[col.id] || 0) * col.factor * frefKg, 0);
  return { kgf, N: kgf * G };
}

export function segmentos(alturaCm: number, peso: number) {
  const H = alturaCm / 100, f = ANT.longitudes_fraccion_altura;
  return { H, M: peso, Lt: f.muslo * H, Ls: f.pierna * H, pie: f.pie * H,
    brazo: (f.brazo + f.antebrazo + f.mano / 2) * H, l5h: f.l5_a_hombro * H, l5c: f.l5_a_cdm_tronco * H };
}
export type Seg = ReturnType<typeof segmentos>;

export interface Param { k: string; label: string; min?: number; max?: number; step?: number; unidad?: string; opciones?: { v: number | string; l: string }[] }
const ANCLAJE = [{ v: 0.12, l: 'Baja' }, { v: 0.18, l: 'Media' }, { v: 0.24, l: 'Alta' }];

export const PARAMS: Record<string, Param[]> = {
  rodilla_reformer: [{ k: 'flex', label: 'Flexión de rodilla', min: 0, max: 120, unidad: '°' },
    { k: 'pie', label: 'Apoyo en la barra', opciones: [{ v: 'talones', l: 'Talones' }, { v: 'dedos', l: 'Dedos (metatarsos)' }] }],
  palanca_piernas: [{ k: 'cad', label: 'Elevación de las piernas desde el suelo', min: 10, max: 90, unidad: '°' },
    { k: 'rod', label: 'Flexión de rodilla', min: 0, max: 120, unidad: '°' },
    { k: 'n', label: 'Piernas en el aire', opciones: [{ v: 2, l: 'Las dos' }, { v: 1, l: 'Una' }, { v: 0, l: 'Pies apoyados' }] }],
  flexion_tronco: [{ k: 'tronco', label: 'Ángulo del tronco con el suelo', min: 0, max: 90, unidad: '°' }],
  hombro_cadena_cerrada: [{ k: 'desp', label: 'Recorrido del carro', min: 0, max: 40, unidad: ' cm' },
    { k: 'apoyo', label: 'Apoyo', opciones: [{ v: 'pies', l: 'Plancha (pies)' }, { v: 'rodillas', l: 'Rodillas' }] }],
  hombro_straps: [{ k: 'hom', label: 'Ángulo de flexión del hombro', min: 0, max: 180, unidad: '°' }],
  pedal_silla: [{ k: 'anc', label: 'Anclaje del muelle en la Silla', opciones: ANCLAJE }],
  rodilla_sentadilla: [{ k: 'flex', label: 'Flexión de la rodilla de apoyo', min: 0, max: 120, unidad: '°' },
    { k: 'anc', label: 'Anclaje del muelle en la Silla', opciones: ANCLAJE }],
};

export function paramsIniciales(ex: any): Record<string, any> {
  const b = ex.biomecanica || {};
  switch (b.simulador) {
    case 'rodilla_reformer': return { flex: b.flexion_rodilla_inicial_deg ?? 90, pie: b.pie ?? 'talones' };
    case 'palanca_piernas': return { cad: b.angulo_cadera_deg ?? 45, rod: b.flexion_rodilla_deg ?? 0, n: b.piernas ?? 2 };
    case 'flexion_tronco': return { tronco: 30 };
    case 'hombro_cadena_cerrada': return { desp: 20, apoyo: 'pies' };
    case 'hombro_straps': return { hom: b.angulo_hombro_deg ?? 90 };
    case 'pedal_silla': return { anc: 0.18 };
    case 'rodilla_sentadilla': return { flex: b.flexion_rodilla_deg ?? 90, anc: 0.18 };
  }
  return {};
}

/** El muelle cambia la carga que mide el modelo (no, si va en los brazos de un ejercicio de piernas) */
export const muellesCuentan = (ex: any) => !!ex.muelles?.length && ex.biomecanica?.muelles_en !== 'brazos';
/** Parámetros del simulador que tienen sentido para este ejercicio */
export const paramsDe = (ex: any): Param[] => (PARAMS[ex.biomecanica?.simulador] || []).filter((q) => !(q.k === 'desp' && !ex.muelles?.length));

export interface Grupo { nombre: string; valor: number; rol: 'motor' | 'estabilizador' }
export interface Resultado {
  principal: { label: string; valor: number; unidad: string };
  extras: { label: string; valor: string }[];
  grupos: Grupo[];
  geom: any;
  formula: string;
  idea: string;
}

const kg = (n: number) => `${(n / G).toLocaleString('es-ES', { maximumFractionDigits: 1 })} kgf`;
const cm = (m: number) => `${(m * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })} cm`;

export function simular(ex: any, s: Seg, F: number, p: Record<string, any>): Resultado | null {
  const tipo = ex.biomecanica?.simulador;
  const W = s.M * G;
  switch (tipo) {
    case 'rodilla_reformer': {
      const a = Math.PI - p.flex * R;
      const D = Math.sqrt(s.Lt ** 2 + s.Ls ** 2 - 2 * s.Lt * s.Ls * Math.cos(a));
      const d = (s.Lt * s.Ls * Math.sin(a)) / D;
      const Mk = F * d, Ma = p.pie === 'dedos' ? F * 0.5 * s.pie : 0;
      return {
        principal: { label: 'Momento flexor en la rodilla', valor: Mk, unidad: 'N·m' },
        extras: [{ label: 'Carga de muelles', valor: kg(F) }, { label: 'Brazo de palanca (d)', valor: cm(d) }, { label: 'Fuerza del cuádriceps', valor: kg(Mk / 0.045) }],
        grupos: [
          { nombre: 'Cuádriceps', valor: Mk / 0.045, rol: 'motor' },
          { nombre: 'Tríceps sural', valor: Ma / 0.05, rol: 'motor' },
          { nombre: 'Glúteo e isquios (cocontracción)', valor: F * 0.6, rol: 'estabilizador' },
          { nombre: 'Estabilizadores lumbopélvicos', valor: F * 0.35, rol: 'estabilizador' },
        ],
        geom: { tipo: 'footwork', Lt: s.Lt, Ls: s.Ls, D, d, flex: p.flex },
        formula: 'M = F · d,  d = Lm·Lp·sen α / D,  α = 180° − flexión',
        idea: 'La fuerza del muelle va por la línea pie–cadera. Cuanto más flexionada está la rodilla, más se aleja de esa línea y mayor es el momento. Subir el tope del carro reduce la flexión inicial y protege la articulación femoropatelar.',
      };
    }
    case 'palanca_piernas': {
      if (ex.biomecanica?.muelles_en === 'brazos') F = 0;
      const n = p.n ?? 2, mT = 0.1 * s.M, mS = 0.061 * s.M, th = p.cad * R, sd = (p.cad - p.rod) * R;
      const xT = 0.433 * s.Lt * Math.cos(th), xS = s.Lt * Math.cos(th) + 0.606 * s.Ls * Math.cos(sd);
      const Mg = G * n * (mT * xT + mS * xS);
      const Ms = F > 0 ? F * (s.Lt + s.Ls) * Math.sin(70 * R) : 0;
      const net = Mg - Ms;
      const g: Grupo[] = [
        { nombre: 'Flexores de cadera (psoas ilíaco)', valor: Math.max(0, net) / 0.05, rol: 'motor' },
        { nombre: 'Extensores de cadera (glúteo e isquios)', valor: Math.max(0, -net) / 0.06, rol: 'motor' },
        { nombre: 'Transverso y oblicuos (pelvis neutra)', valor: Math.abs(net) / 0.08, rol: 'estabilizador' },
      ];
      if (ex.tags.includes('flexion_espinal_cargada')) g.push({ nombre: 'Recto abdominal (cabeza y escápulas)', valor: (G * 0.2 * s.M * 0.15 * s.H) / 0.08, rol: 'motor' });
      return {
        principal: { label: F > 0 ? 'Momento neto en la cadera' : 'Momento de las piernas en la cadera', valor: Math.abs(net), unidad: 'N·m' },
        extras: [{ label: 'Peso de las piernas', valor: `${(n * (mT + mS)).toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg` }, { label: 'Momento por gravedad', valor: `${Mg.toFixed(0)} N·m` }, ...(F > 0 ? [{ label: 'Momento de los muelles', valor: `${Ms.toFixed(0)} N·m` }] : [])],
        grupos: g,
        geom: { tipo: 'piernas', Lt: s.Lt, Ls: s.Ls, cad: p.cad, rod: p.rod, H: s.H, straps: F > 0, n },
        formula: 'M = g · Σ mᵢ · xᵢ  (muslo 10 % del peso, pierna y pie 6,1 %)' + (F > 0 ? ';  M neto = M gravedad − F · L pierna · sen 70°' : ''),
        idea: F > 0 ? 'Los muelles tiran de las piernas hacia arriba: compensan la gravedad y el trabajo pasa a los extensores de cadera. Con más muelle, más glúteo e isquios.' : 'Cuanto más bajan las piernas, más palanca. El psoas tira de la lumbar y el core debe frenar la anteversión. Doblar rodillas o subir piernas es la regresión natural.',
      };
    }
    case 'flexion_tronco': {
      const M = G * 0.6 * s.M * s.l5c * Math.cos(p.tronco * R);
      return {
        principal: { label: 'Momento del tronco en L5-S1', valor: M, unidad: 'N·m' },
        extras: [{ label: 'Masa por encima de L5', valor: `${(0.6 * s.M).toFixed(0)} kg` }, { label: 'Brazo horizontal', valor: cm(s.l5c * Math.cos(p.tronco * R)) }],
        grupos: [
          { nombre: 'Recto abdominal y oblicuos', valor: M / 0.08, rol: 'motor' },
          { nombre: 'Flexores de cadera (fijación pélvica)', valor: (M * 0.5) / 0.05, rol: 'motor' },
          { nombre: 'Transverso (presión intraabdominal)', valor: M / 0.12, rol: 'estabilizador' },
        ],
        geom: { tipo: 'tronco', ang: p.tronco, H: s.H },
        formula: 'M = g · 0,60·m · 0,155·H · cos θ',
        idea: 'El punto más exigente es el despegue (tronco casi horizontal) porque el brazo de palanca es máximo. También es cuando el disco recibe más compresión en flexión: por eso el Roll Up se excluye en hernia discal.',
      };
    }
    case 'hombro_cadena_cerrada': {
      // % del peso en las manos medido con plataforma de fuerzas: 64 % en plancha, 49 % con rodillas (Suprak 2011, PMID 20179649)
      const suelo = !ex.muelles?.length;
      const coef = p.apoyo === 'rodillas' ? 0.49 : 0.64, manos = coef * W, ref = 2 * 7 * G, inv = suelo ? 1 : Math.sqrt(ref / Math.max(F, 0.25 * 7 * G));
      if (suelo) return {
        principal: { label: 'Carga sobre las manos', valor: manos / G, unidad: 'kg' },
        extras: [{ label: '% del peso corporal', valor: `${Math.round(coef * 100)} %` }, { label: 'Base', valor: 'Suelo estable' }],
        grupos: [
          { nombre: 'Serrato anterior y escápula', valor: manos * 0.25, rol: 'estabilizador' },
          { nombre: 'Core antiextensión', valor: W * 0.2 * (coef / 0.64), rol: 'estabilizador' },
          { nombre: 'Pectoral y tríceps (sostener el cuerpo)', valor: manos, rol: 'motor' },
        ],
        geom: { tipo: 'plancha', desp: 0, rodillas: p.apoyo === 'rodillas', suelo: true },
        formula: 'Carga en manos = 0,64·m·g en plancha y 0,49·m·g con rodillas (Suprak 2011)',
        idea: 'En el suelo la base no se mueve: la carga depende de cuánto peso va a las manos. Con las rodillas apoyadas baja del 64 % al 49 % del peso corporal; las manos en un banco o en la pared la reducen todavía más.',
      };
      return {
        principal: { label: 'Carga sobre las manos', valor: manos / G, unidad: 'kg' },
        extras: [{ label: 'Resistencia de muelles', valor: kg(F) }, { label: 'Índice de inestabilidad del carro', valor: inv.toFixed(2) }],
        grupos: [
          { nombre: 'Serrato anterior y escápula', valor: manos * 0.25 * inv, rol: 'estabilizador' },
          { nombre: 'Core antiextensión', valor: W * 0.2 * inv * (coef / 0.64), rol: 'estabilizador' },
          { nombre: 'Tríceps y dorsal (mover el carro)', valor: F * 0.8, rol: 'motor' },
        ],
        geom: { tipo: 'plancha', desp: p.desp, rodillas: p.apoyo === 'rodillas' },
        formula: 'Carga en manos = 0,64·m·g en plancha y 0,49·m·g con rodillas (Suprak 2011);  demanda de estabilización ∝ √(F referencia / F muelles)',
        idea: 'Menos muelle es más difícil: el carro se desliza con menos resistencia y el serrato y el core tienen que frenarlo. Más muelle hace el ejercicio más fuerte para los brazos pero más estable.',
      };
    }
    case 'hombro_straps': {
      const M = F * s.brazo * Math.sin(p.hom * R);
      return {
        principal: { label: 'Momento extensor en el hombro', valor: M, unidad: 'N·m' },
        extras: [{ label: 'Tensión de las correas', valor: kg(F) }, { label: 'Longitud del brazo', valor: cm(s.brazo) }],
        grupos: [
          { nombre: 'Dorsal ancho', valor: M / 0.04, rol: 'motor' },
          { nombre: 'Trapecio inferior y romboides', valor: (M * 0.5) / 0.04, rol: 'estabilizador' },
          { nombre: 'Extensores torácicos', valor: (G * 0.3 * s.M * 0.1 * s.H) / 0.05, rol: 'estabilizador' },
        ],
        geom: { tipo: 'straps', hom: p.hom },
        formula: 'M = F · 0,386·H · sen β',
        idea: 'El momento es máximo con el brazo a 90° de la correa. Por debajo de 90° de elevación el trabajo escapular es seguro en inestabilidad de hombro.',
      };
    }
    case 'pedal_silla': {
      const rc = 0.45, Fc = (F * p.anc) / rc;
      if (ex.biomecanica?.pedal_con === 'manos') return {
        principal: { label: 'Fuerza en el pedal', valor: Fc / G, unidad: 'kgf' },
        extras: [{ label: 'Muelles en el anclaje', valor: kg(F) }, { label: 'Relación de palanca', valor: (p.anc / rc).toFixed(2) }],
        grupos: [
          { nombre: 'Tríceps', valor: Fc * 0.9, rol: 'motor' },
          { nombre: 'Dorsal y depresores de la escápula', valor: Fc * 0.5, rol: 'estabilizador' },
          { nombre: 'Core (tronco vertical)', valor: W * 0.05, rol: 'estabilizador' },
        ],
        geom: { tipo: 'silla', anc: p.anc, pose: 'triceps' },
        formula: 'F contacto = F muelle · r anclaje / r contacto  (r contacto ≈ 45 cm)',
        idea: 'Empujar el pedal hacia abajo con las manos es trabajar contra el muelle: anclaje más alto o muelle más fuerte, más carga para el tríceps y para el hombro.',
      };
      if (ex.id === 'chair_swan_front') {
        const Mt = G * 0.45 * s.M * 0.12 * s.H, Msp = Fc * 0.25 * s.H, ext = Math.max(0, Mt - Msp);
        return {
          principal: { label: 'Momento extensor neto del tronco', valor: ext, unidad: 'N·m' },
          extras: [{ label: 'Fuerza en las manos', valor: kg(Fc) }, { label: 'Asistencia del pedal', valor: `${Msp.toFixed(0)} N·m` }],
          grupos: [
            { nombre: 'Extensores torácicos', valor: ext / 0.05, rol: 'motor' },
            { nombre: 'Serrato y tríceps (empujar el pedal)', valor: Fc, rol: 'motor' },
            { nombre: 'Trapecio inferior', valor: Fc * 0.5, rol: 'estabilizador' },
          ],
          geom: { tipo: 'silla', anc: p.anc, pose: 'swan' },
          formula: 'F contacto = F muelle · r anclaje / r contacto;  M neto = M tronco − F contacto · brazo',
          idea: 'El pedal empuja las manos hacia arriba y asiste la extensión: más muelle, extensión más fácil y más trabajo de empuje para brazos.',
        };
      }
      return {
        principal: { label: 'Fuerza en el pedal', valor: Fc / G, unidad: 'kgf' },
        extras: [{ label: 'Muelles en el anclaje', valor: kg(F) }, { label: 'Relación de palanca', valor: (p.anc / rc).toFixed(2) }],
        grupos: [
          { nombre: 'Cuádriceps y glúteo', valor: Fc * 0.9, rol: 'motor' },
          { nombre: 'Tríceps sural', valor: Fc * 0.5, rol: 'motor' },
          { nombre: 'Estabilizadores posturales', valor: W * 0.05, rol: 'estabilizador' },
        ],
        geom: { tipo: 'silla', anc: p.anc, pose: 'pumping' },
        formula: 'F contacto = F muelle · r anclaje / r contacto  (r contacto ≈ 45 cm)',
        idea: 'El pedal es una palanca: cuanto más alto se engancha el muelle, mayor brazo y más resistencia en el pie.',
      };
    }
    case 'rodilla_sentadilla': {
      const rc = 0.45, Fc = (F * p.anc) / rc, We = Math.max(0, W - Fc);
      const tau = 0.45 * p.flex * R, th = p.flex * R - tau;
      const xk = s.Ls * Math.sin(tau), xh = xk - s.Lt * Math.sin(th), cop = 0.038 * s.H;
      const Mk = We * Math.abs(xk - cop), Mh = We * Math.abs(xh - cop);
      return {
        principal: { label: 'Momento en la rodilla de apoyo', valor: Mk, unidad: 'N·m' },
        extras: [{ label: 'Asistencia de los muelles', valor: kg(Fc) }, { label: 'Peso efectivo', valor: kg(We) }, { label: 'Momento en la cadera', valor: `${Mh.toFixed(0)} N·m` }],
        grupos: [
          { nombre: 'Cuádriceps', valor: Mk / 0.045, rol: 'motor' },
          { nombre: 'Glúteo mayor', valor: Mh / 0.06, rol: 'motor' },
          { nombre: 'Glúteo medio (pelvis nivelada)', valor: (We * 0.07) / 0.05, rol: 'estabilizador' },
        ],
        geom: { tipo: 'subida', flex: p.flex, Lt: s.Lt, Ls: s.Ls, H: s.H },
        formula: 'Peso efectivo = m·g − F asistencia;  M rodilla = peso efectivo · distancia horizontal rodilla–apoyo',
        idea: 'Aquí el muelle ayuda: empuja el pie de atrás hacia arriba. Más muelle significa menos carga en la rodilla de apoyo, al revés que en el Footwork.',
      };
    }
  }
  return null;
}

/** % respecto a la configuración de referencia (2 rojos y parámetros iniciales del ejercicio) */
export function relativos(ex: any, s: Seg, frefKg: number, r: Resultado) {
  const ref = simular(ex, s, ex.muelles?.length ? 2 * frefKg * G : 0, paramsIniciales(ex));
  return r.grupos.map((g, i) => {
    const base = ref?.grupos[i]?.valor || 0;
    return { ...g, pct: base > 0 ? (g.valor / base) * 100 : g.valor > 0 ? null : 0 };
  });
}
