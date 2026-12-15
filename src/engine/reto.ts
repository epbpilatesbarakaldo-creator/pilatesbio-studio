// Reto Sculpt de 7 clases: un núcleo de ejercicios con pesas se repite y progresa clase a clase
// (técnica → peso ligero → volumen → tiempo bajo tensión → más peso → menos apoyo → comprobación).
// Cada clase sale del generador (tipo Sculpt), así que el motor de reglas la adapta a las lesiones del alumno.
import { exById } from '../data';
import { generar, ordenar, N_POR_DURACION, type Config } from './session';
import { opcionesSeguras, resolver, type Resuelto } from './rules';
import { modificaciones } from './modificar';
import { notaProgresion } from './plan';

export type AjusteReto = 'tecnica' | 'ligero' | 'volumen' | 'ritmo' | 'peso' | 'apoyo' | 'test';
export interface ClaseRetoDef { n: number; nombre: string; objetivo: string; carga: string; series: string; criterio: string; nivel: (max: number) => number; ajuste: AjusteReto }

export const CLASES_RETO: ClaseRetoDef[] = [
  { n: 1, nombre: 'Técnica', objetivo: 'Aprender los gestos del reto sin peso o con el más ligero, en su versión más sencilla.', carga: 'Sin peso o 0,5 kg', series: '2 series de 10',
    criterio: 'Hace todos los gestos con buena técnica y el semáforo de dolor queda en verde durante la clase y a las 24 h.', nivel: () => 1, ajuste: 'tecnica' },
  { n: 2, nombre: 'Peso ligero', objetivo: 'Los mismos gestos con un peso que permita 12 repeticiones limpias.', carga: 'Peso ligero', series: '2 series de 12',
    criterio: 'Completa las 12 repeticiones sin compensar y sin pasar de su límite de dolor.', nivel: (m) => Math.min(2, m), ajuste: 'ligero' },
  { n: 3, nombre: 'Volumen', objetivo: 'El mismo peso, con una serie más.', carga: 'Mismo peso', series: '3 series de 12',
    criterio: 'Termina las 3 series sin perder la técnica en las últimas repeticiones.', nivel: (m) => Math.min(2, m), ajuste: 'volumen' },
  { n: 4, nombre: 'Tiempo bajo tensión', objetivo: 'Bajadas en 3-4 s y una pausa de 2 s en el punto más difícil.', carga: 'Mismo peso', series: '3 series de 10, bajando en 3-4 s',
    criterio: 'Controla las bajadas lentas y las pausas sin bloquear la respiración ni compensar.', nivel: (m) => m, ajuste: 'ritmo' },
  { n: 5, nombre: 'Más peso', objetivo: 'Subir el peso solo en los ejercicios que en la clase 4 salieron limpios.', carga: '+0,5 kg donde la técnica lo permita', series: '3 series de 8-10',
    criterio: 'Con el peso nuevo mantiene la técnica; si no, vuelve al peso anterior y repite la clase.', nivel: (m) => m, ajuste: 'peso' },
  { n: 6, nombre: 'Menos apoyo', objetivo: 'Versiones con menos apoyo o a una pierna, más cerca de los gestos del día a día.', carga: 'Peso de la clase 5', series: '3 series de 8',
    criterio: 'Controla las versiones con menos apoyo sin dolor y sin perder la alineación.', nivel: (m) => m, ajuste: 'apoyo' },
  { n: 7, nombre: 'Comprobación', objetivo: 'Los mismos ejercicios que la clase 2, para comparar: anota peso y repeticiones.', carga: 'Peso de la clase 5', series: '2 series al máximo de repeticiones limpias',
    criterio: 'Hace más repeticiones limpias, o las mismas con más peso, que en la clase 2 y sin pasar de su límite de dolor.', nivel: (m) => Math.min(2, m), ajuste: 'test' },
];

export const CON_PESO = 'carga_externa';
export const conPeso = (r: Resuelto) => r.tags.includes(CON_PESO);

/** Indicación de la clase para un ejercicio: con pesas, cómo va el peso; sin pesas, la progresión del plan */
export function notaReto(r: Resuelto, a: AjusteReto): string | undefined {
  const carga = modificaciones(r.base).find((m) => m.variable === 'Carga externa');
  if (conPeso(r)) {
    if (a === 'tecnica') return `Técnica · ${carga?.facil || 'Sin peso o con el más ligero'}`;
    if (a === 'ligero') return 'Peso ligero: el que permita 12 repeticiones limpias. Anótalo.';
    if (a === 'volumen') return 'Mismo peso, una serie más.';
    if (a === 'peso') return 'Sube 0,5 kg si en la clase 4 las últimas repeticiones salieron limpias; si no, mantén el peso.';
    if (a === 'test') return 'Comprobación: peso de la clase 5 y máximo de repeticiones limpias. Compáralo con la clase 2.';
  } else if (a === 'tecnica') return notaProgresion(r, 'facil');
  if (a === 'ritmo') return notaProgresion(r, 'ritmo');
  if (a === 'apoyo') return notaProgresion(r, 'reto');
  return undefined;
}

export interface ClaseReto { def: ClaseRetoDef; items: Resuelto[]; notas: Record<string, string>; repetidos: string[] }
type Base = Pick<Config, 'equipos' | 'nivel' | 'duracion' | 'pats' | 'ctx'>;

/** Zona que trabaja un ejercicio con pesas: brazos y escápula, o piernas y glúteos */
export const zona = (e: any): 'superior' | 'inferior' => (e.movimientos.some((m: string) => /hombro|codo|escapula/.test(m)) ? 'superior' : 'inferior');

/** Núcleo del reto: ejercicios con pesas de nivel básico, aptos para el alumno y repartidos entre piernas y brazos */
export function nucleoReto(base: Base, cuantos: number, azar = Math.random): { id: string; variante?: string }[] {
  const porId = new Map<string, Resuelto>();
  for (const r of opcionesSeguras(base.pats, base.ctx, (ex) => base.equipos.includes(ex.equipo) && ex.nivel === 1 && ex.tags.includes(CON_PESO)))
    if (!porId.has(r.id)) porId.set(r.id, r);   // la versión base va primero si es apta; si no, su primera variante apta
  const orden = [...porId.values()].map((r) => ({ r, s: r.puntos + azar() })).sort((a, b) => b.s - a.s).map((x) => x.r);
  // Un ejercicio por gesto principal (no dos sentadillas), alternando piernas y brazos
  const gesto = (r: Resuelto) => r.base.movimientos.find((m: string) => !m.startsWith('estab'));
  const usados = new Set<string>();
  const sacar = (lista: Resuelto[]) => { while (lista.length) { const r = lista.shift()!; if (!usados.has(gesto(r))) { usados.add(gesto(r)); return r; } } return undefined; };
  const sup = orden.filter((r) => zona(r.base) === 'superior'), inf = orden.filter((r) => zona(r.base) === 'inferior');
  const out: Resuelto[] = [];
  while (out.length < cuantos && (sup.length || inf.length)) {
    const r = (out.length % 2 === 0 ? sacar(inf) || sacar(sup) : sacar(sup) || sacar(inf));
    if (r) out.push(r);
  }
  return out.map((r) => ({ id: r.id, variante: r.variante }));
}

export function retoSculpt(base: Base): ClaseReto[] {
  const n = N_POR_DURACION[base.duracion] ?? 9;
  const vistos = new Set<string>();
  // Ejercicios con pesas que se repiten en todas las clases para poder subir la carga
  const nucleo = nucleoReto(base, Math.round(n * 0.55));
  let clase2: Resuelto[] = [];
  return CLASES_RETO.map((def) => {
    let items: Resuelto[];
    if (def.ajuste === 'test' && clase2.length) items = clase2;
    else {
      const nivel = def.nivel(base.nivel);
      const enNucleo = new Set(nucleo.map((x) => x.id));
      const c: Config = { ...base, nivel, tipo: 'sculpt', penalizar: new Set([...vistos].filter((id) => !enNucleo.has(id))) };
      const fijos = nucleo.map((x) => ({ ex: exById(x.id), v: x.variante })).filter(({ ex }) => ex && ex.nivel <= nivel)
        .map(({ ex, v }) => resolver(ex, base.pats, base.ctx, v).ok).filter((r): r is Resuelto => !!r && (!r.sustituidoDe || !!r.variante));
      const elegidos: Resuelto[] = [...fijos];
      // Con el núcleo de pesas ya puesto, el resto de la clase se llena primero con aparatos y suelo sin pesas
      const nuevos = generar(c).items;
      const resto = [...nuevos.filter((r) => !conPeso(r)), ...nuevos.filter(conPeso)];
      for (const r of resto) if (elegidos.length < n && !elegidos.some((e) => e.id === r.id)) elegidos.push(r);
      items = ordenar(elegidos);
      if (def.ajuste === 'ligero') clase2 = items;
    }
    const repetidos = items.filter((r) => vistos.has(r.id)).map((r) => r.id);
    items.forEach((r) => vistos.add(r.id));
    const notas: Record<string, string> = {};
    for (const r of items) { const nt = notaReto(r, def.ajuste); if (nt) notas[r.id] = nt; }
    return { def, items, notas, repetidos };
  });
}

/** Fechas de las 7 clases desde el inicio: 2 por semana (lunes y jueves) o 3 (lunes, miércoles y viernes) */
export function fechasReto(inicio: string, porSemana: number): Date[] {
  const pasos = porSemana >= 3 ? [0, 2, 4, 7, 9, 11, 14] : [0, 3, 7, 10, 14, 17, 21];
  const [y, m, d] = inicio.split('-').map(Number);
  return pasos.map((p) => new Date(y, (m || 1) - 1, (d || 1) + p));
}

/** Próximo lunes (o el mismo día si ya es lunes), en formato AAAA-MM-DD */
export function proximoLunes(hoy = new Date()): string {
  const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + ((8 - hoy.getDay()) % 7));
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}
