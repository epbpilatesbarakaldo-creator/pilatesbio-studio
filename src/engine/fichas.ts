import { EX, PATS, TAGS, EQUIPOS, exById } from '../data';
import { resolver } from './rules';

export const MOVS: Record<string, { n: string; plano: string; eje: string; art: string }> = {
  flex_tronco: { n: 'Flexión de tronco', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Columna' },
  ext_tronco: { n: 'Extensión de tronco', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Columna' },
  rot_tronco: { n: 'Rotación de tronco', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Columna' },
  incl_tronco: { n: 'Inclinación lateral de tronco', plano: 'Frontal', eje: 'Anteroposterior', art: 'Columna' },
  rot_cervical: { n: 'Rotación cervical', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Columna cervical' },
  flex_cadera: { n: 'Flexión de cadera', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Cadera' },
  ext_cadera: { n: 'Extensión de cadera', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Cadera' },
  abd_cadera: { n: 'Abducción de cadera', plano: 'Frontal', eje: 'Anteroposterior', art: 'Cadera' },
  add_cadera: { n: 'Aducción de cadera', plano: 'Frontal', eje: 'Anteroposterior', art: 'Cadera' },
  rot_ext_cadera: { n: 'Rotación externa de cadera', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Cadera' },
  circ_cadera: { n: 'Circunducción de cadera', plano: 'Multiplanar', eje: 'Combinación de ejes', art: 'Cadera' },
  ext_rodilla: { n: 'Extensión de rodilla', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Rodilla' },
  flex_rodilla: { n: 'Flexión de rodilla', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Rodilla' },
  flex_plantar: { n: 'Flexión plantar de tobillo', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Tobillo' },
  flex_hombro: { n: 'Flexión de hombro', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Hombro' },
  flex_hombro_ext: { n: 'Hombro sostenido con brazo extendido', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Hombro' },
  ext_hombro: { n: 'Extensión de hombro', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Hombro' },
  abd_hombro: { n: 'Abducción de hombro', plano: 'Frontal', eje: 'Anteroposterior', art: 'Hombro' },
  abd_hombro_h: { n: 'Abducción horizontal de hombro', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Hombro' },
  add_hombro: { n: 'Aducción de hombro', plano: 'Frontal', eje: 'Anteroposterior', art: 'Hombro' },
  protr_escapula: { n: 'Protracción escapular', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Escapulotorácica' },
  retr_escapula: { n: 'Retracción escapular', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Escapulotorácica' },
  depr_escapula: { n: 'Depresión escapular', plano: 'Frontal', eje: 'Anteroposterior', art: 'Escapulotorácica' },
  ext_codo: { n: 'Extensión de codo', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Codo' },
  flex_codo: { n: 'Flexión de codo', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Codo' },
  add_hombro_h: { n: 'Aducción horizontal de hombro', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Hombro' },
  rot_int_hombro: { n: 'Rotación interna de hombro', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Hombro' },
  flex_cervical: { n: 'Flexión craneocervical', plano: 'Sagital', eje: 'Transversal (mediolateral)', art: 'Columna cervical alta' },
  rot_ext_hombro: { n: 'Rotación externa de hombro', plano: 'Transversal', eje: 'Longitudinal (vertical)', art: 'Hombro' },
  estab_lumbar: { n: 'Estabilización lumbopélvica', plano: 'Isométrico: control en los tres planos', eje: '—', art: 'Columna lumbar y pelvis' },
  estab_lateral: { n: 'Estabilización lateral del tronco', plano: 'Isométrico: control frontal', eje: '—', art: 'Tronco' },
  estab_pelvis: { n: 'Estabilización pélvica en apoyo', plano: 'Isométrico: control frontal y transversal', eje: '—', art: 'Pelvis' },
};

export const FISICA: Record<string, { t: string; texto: string }> = {
  gravedad: { t: 'Suelo: gravedad y palancas', texto: 'Sin aparato, la resistencia es la gravedad. La carga depende de la palanca: cuanto más se alejan brazos, piernas o tronco del centro, mayor es el momento que hay que sostener.' },
  carro_empuje: { t: 'Reformer: empujar el carro', texto: 'Los muelles tiran del carro hacia la barra. Alejarlo es trabajo concéntrico contra el muelle y volver es excéntrico, frenando el muelle. Más muelle significa más resistencia.' },
  carro_inestable: { t: 'Reformer: carro como superficie inestable', texto: 'El carro se mueve bajo el apoyo. Con poco muelle se desliza fácilmente y aumenta la demanda de estabilización de core y escápula; con más muelle es más estable pero más pesado de mover.' },
  correas: { t: 'Reformer: correas', texto: 'Las correas transmiten la tensión del muelle a manos o pies. El momento es máximo cuando la correa forma 90° con el segmento y mínimo cuando va alineada con él.' },
  caja: { t: 'Reformer: caja', texto: 'Con la caja sobre el carro, el muelle solo estabiliza el carro. La carga es el peso del propio cuerpo y la palanca del tronco.' },
  pedal: { t: 'Silla: pedal resistido', texto: 'El pedal funciona como palanca: el muelle resiste al bajarlo y lo devuelve al subir. Cuanto más alto se engancha el muelle, mayor resistencia en el punto de contacto.' },
  pedal_asiste: { t: 'Silla: pedal que asiste', texto: 'Aquí el pedal empuja hacia arriba y ayuda al movimiento: más muelle hace el ejercicio más fácil, al contrario que en el pumping.' },
  barra_asiste: { t: 'Cadillac: barra con muelle que asiste', texto: 'La barra push-through con muelle ayuda a volver y permite trabajar rangos que sin ayuda no se controlan. Más muelle, más asistencia.' },
  barra_resiste: { t: 'Cadillac: barra que resiste', texto: 'La barra ofrece resistencia y un punto de agarre en posiciones invertidas: exige control de hombros y abdominales.' },
  muelles_colgados: { t: 'Cadillac: muelles desde la estructura', texto: 'Los muelles tiran del segmento hacia su anclaje. Alejarse del anclaje es concéntrico; volver a él, excéntrico. La dirección del muelle cambia qué grupo trabaja.' },
  barril: { t: 'Barrel y Spine Corrector', texto: 'El arco da apoyo y guía la columna en extensión, flexión o inclinación. La carga es la gravedad y la forma del barril define el rango.' },
  aro: { t: 'Aro', texto: 'El aro añade una resistencia isométrica que activa aductores o abductores mientras se hace el movimiento principal.' },
  rulo: { t: 'Foam roller', texto: 'El rulo eleva un segmento y crea un punto de apoyo para movilizar. Al ser inestable exige control.' },
  banda: { t: 'Banda elástica', texto: 'La resistencia crece con el estiramiento de la banda: es mínima al inicio y máxima al final del recorrido. Acortar el agarre o usar una banda más dura aumenta la carga; la vuelta lenta es el trabajo excéntrico.' },
  fitball: { t: 'Fitball', texto: 'La pelota es una base inestable que obliga a los estabilizadores a trabajar. Cuanto más lejos del centro está el apoyo (pies frente a muslos), mayor es la palanca y la exigencia de control.' },
};

const EXC = ['vuelve', 'regresa', 'baja', 'recoge', 'de vuelta', 'hacia abajo', 'rueda hacia atrás', 'cierra', 'termina'];
const ISO = ['prepara', 'mantiene', 'respira', 'expande', 'transición', 'bombeo', 'ritmada', 'equilibra'];
const CONC_FORZADO = ['pedal', 'contra el muelle', 'baja las piernas', 'baja la pierna contra'];

export type Contraccion = 'Concéntrica' | 'Excéntrica' | 'Isométrica';
export function fases(ex: any): { fase: string; accion: string; tipo: Contraccion; musculos: string }[] {
  const estab = ['transverso', 'multífidos', ...(ex.tags.includes('escapula_estabilidad') ? ['serrato'] : [])].join(', ');
  return ex.respiracion.map((f: any) => {
    const a = f.accion.toLowerCase();
    let tipo: Contraccion = 'Concéntrica';
    if (ISO.some((k) => a.includes(k))) tipo = 'Isométrica';
    else if (EXC.some((k) => a.includes(k)) && !CONC_FORZADO.some((k) => a.includes(k))) tipo = 'Excéntrica';
    // Con muelles que asisten la vuelta (pedal, muelles colgados), subir o volver hacia el anclaje es control excéntrico
    else if (['pedal', 'muelles_colgados'].includes(ex.fisica) && /\bsube\b|vuelve/.test(a)) tipo = 'Excéntrica';
    return { fase: f.fase === 'inhala' ? 'Inhala' : 'Exhala', accion: f.accion, tipo, musculos: tipo === 'Isométrica' ? estab : ex.enfoque.join(', ') };
  });
}

export function planos(ex: any) {
  return (ex.movimientos || []).map((c: string) => ({ c, ...(MOVS[c] || { n: c, plano: '—', eje: '—', art: '—' }) }));
}

export function contraindicaciones(ex: any) {
  const excl: { p: any; motivo: string }[] = [], sust: { p: any; por: string }[] = [], prec: { p: any; txt: string }[] = [];
  for (const p of PATS) {
    const r = resolver(ex, [p], { trimestre: 2 });
    if (r.excl) excl.push({ p, motivo: r.excl.motivos.map((m) => m.split(': ').slice(1).join(': ')).join(', ') });
    else if (r.ok!.sustituidoDe) sust.push({ p, por: r.ok!.nombre });
    else if (r.ok!.precauciones.length) prec.push({ p, txt: r.ok!.precauciones.map((x) => x.txt).join(' ') });
  }
  return { excl, sust, prec };
}

export function escalera(ex: any) {
  const regresiones = [
    ...(ex.variantes || []).filter((v: any) => (v.elimina_tags || []).length).map((v: any) => ({ id: ex.id, nombre: v.descripcion, variante: true, nivel: ex.nivel })),
    ...(ex.sustitutos || []).map((id: string) => exById(id)).filter(Boolean).map((o: any) => ({ id: o.id, nombre: o.nombre, variante: false, nivel: o.nivel })),
  ];
  const enRegresion = new Set(regresiones.map((r: any) => r.id));
  const progresiones = EX.filter((o) => o.id !== ex.id && !enRegresion.has(o.id) && (o.sustitutos || []).includes(ex.id) && o.nivel >= ex.nivel)
    .sort((a, b) => a.nivel - b.nivel).slice(0, 4).map((o) => ({ id: o.id, nombre: o.nombre, variante: false, nivel: o.nivel }));
  return { regresiones, progresiones };
}

const norm = (s: string) => s.toLowerCase();
export function equivalencias(ex: any) {
  const out: { eq: string; o: any; score: number }[] = [];
  for (const eq of Object.keys(EQUIPOS)) {
    if (eq === ex.equipo) continue;
    let best: any = null, bs = 0;
    for (const o of EX.filter((x) => x.equipo === eq && Math.abs(x.nivel - ex.nivel) <= 1
      && (x.movimientos || []).includes((ex.movimientos || [])[0]) && (ex.movimientos || []).includes((x.movimientos || [])[0]))) {
      const s = 2 * (o.bloque === ex.bloque ? 1 : 0)
        + 1.5 * (o.movimientos || []).filter((m: string) => (ex.movimientos || []).includes(m) && !m.startsWith('estab')).length
        + 1 * o.enfoque.filter((f: string) => ex.enfoque.map(norm).includes(norm(f))).length
        + 0.5 * (o.posicion === ex.posicion ? 1 : 0) - 0.5 * Math.abs(o.nivel - ex.nivel)
        + 2 * ['cadena_cerrada_mmii', 'monopodal_carga', 'apoyo_manos_carga_alta', 'prono', 'decubito_lateral'].filter((t) => o.tags.includes(t) && ex.tags.includes(t)).length;
      if (s > bs) { bs = s; best = o; }
    }
    if (best && bs >= 3) out.push({ eq, o: best, score: bs });
  }
  return out.sort((a, b) => b.score - a.score);
}

export const etiquetasRiesgo = (ex: any) => ex.tags.filter((t: string) => TAGS[t]).map((t: string) => TAGS[t]);
