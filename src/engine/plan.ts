// Planificador mensual: 4 semanas que avanzan de fase (control → fuerza → integración),
// con un núcleo de ejercicios que se repite y progresa sesión a sesión.
import { PATS } from '../data';
import { generar, ordenar, N_POR_DURACION, type Config } from './session';
import { resolver } from './rules';
import { exById } from '../data';
import { modificaciones } from './modificar';
import type { Resuelto } from './rules';

export interface SemanaDef { n: number; nombre: string; objetivo: string; criterio: string; nivel: (max: number) => number; prior: string[]; ajuste: 'facil' | 'base' | 'ritmo' | 'reto' }

export const SEMANAS: SemanaDef[] = [
  { n: 1, nombre: 'Control', objetivo: 'Respiración, neutro y técnica de base, con la versión más sencilla de cada ejercicio.', criterio: 'Sin dolor durante la sesión ni en las 24 h siguientes, y mantiene el neutro en todos los ejercicios.', nivel: () => 1, prior: ['control_neutro', 'respiracion'], ajuste: 'facil' },
  { n: 2, nombre: 'Control y fuerza', objetivo: 'Los mismos patrones con la versión estándar y algo más de carga en cadena cerrada.', criterio: 'Hace las repeticiones completas con buena técnica y sin compensaciones.', nivel: (m) => Math.min(2, m), prior: ['cadena_cerrada_mmii', 'escapula_estabilidad'], ajuste: 'base' },
  { n: 3, nombre: 'Fuerza', objetivo: 'Más carga y más tiempo bajo tensión: pausas isométricas y bajadas lentas.', criterio: 'Mantiene la técnica en las pausas y en la fase lenta, sin aumento de síntomas.', nivel: (m) => m, prior: ['cadena_cerrada_mmii', 'asimetrico'], ajuste: 'ritmo' },
  { n: 4, nombre: 'Integración', objetivo: 'Trabajo asimétrico, equilibrio y menos apoyo, cerca de las exigencias de la vida diaria.', criterio: 'Controla los ejercicios a una pierna y asimétricos sin dolor: listo para el siguiente mes.', nivel: (m) => m, prior: ['asimetrico', 'gluteo_medio', 'monopodal_carga'], ajuste: 'reto' },
];

export interface SesionPlan { items: Resuelto[]; notas: Record<string, string>; repetidos: string[] }
export interface SemanaPlan { def: SemanaDef; sesiones: SesionPlan[] }

/** Indicación de progresión para un ejercicio según la semana */
export function notaProgresion(r: Resuelto, ajuste: SemanaDef['ajuste']): string | undefined {
  const ms = modificaciones(r.base);
  const sin = (v: string) => ms.find((m) => m.variable === v);
  if (ajuste === 'facil') { const m = ms.find((x) => x.variable !== 'Ritmo' && x.variable !== 'Superficie'); return m ? `Versión fácil · ${m.variable}: ${m.facil}` : undefined; }
  if (ajuste === 'ritmo') return `Progresión · Ritmo: ${sin('Ritmo')!.dificil}`;
  if (ajuste === 'reto') { const m = ms.find((x) => ['Base de apoyo', 'Superficie'].includes(x.variable)) || sin('Ritmo'); return m ? `Progresión · ${m.variable}: ${m.dificil}` : undefined; }
  return undefined;
}

export function planMensual(base: Omit<Config, 'nivel' | 'extraPrior' | 'penalizar'> & { nivel: number }, diasPorSemana: number): SemanaPlan[] {
  const pats = base.pats;
  const nucleo = new Set<string>();  // se repite para poder progresar
  const vistos = new Set<string>();
  return SEMANAS.map((def) => {
    const sesiones: SesionPlan[] = [];
    for (let d = 0; d < diasPorSemana; d++) {
      const penalizar = new Set([...vistos].filter((id) => !nucleo.has(id)));
      const c: Config = { ...base, pats, nivel: def.nivel(base.nivel), extraPrior: def.prior, penalizar };
      const nuevos = generar(c).items;
      const n = N_POR_DURACION[base.duracion] || nuevos.length;
      // El núcleo (la mitad de la primera sesión) se mantiene para poder progresar
      const fijos = [...nucleo].map((id) => exById(id)).filter((ex) => ex && ex.nivel <= c.nivel!)
        .map((ex) => resolver(ex, pats, base.ctx).ok).filter((r) => r && !r.sustituidoDe) as Resuelto[];
      const elegidos: Resuelto[] = fijos.slice(0, Math.ceil(n / 2));
      for (const r of nuevos) if (elegidos.length < n && !elegidos.some((e) => e.id === r.id)) elegidos.push(r);
      const items = ordenar(elegidos);
      if (!nucleo.size) items.filter((_, i) => i % 2 === 0).forEach((r) => nucleo.add(r.base.id));
      const repetidos = items.filter((r) => vistos.has(r.id)).map((r) => r.id);
      items.forEach((r) => vistos.add(r.id));
      const notas: Record<string, string> = {};
      for (const r of items) { const nt = def.ajuste === 'base' && repetidos.includes(r.id) ? 'Progresión · versión estándar: quita la ayuda de la semana 1' : notaProgresion(r, def.ajuste); if (nt) notas[r.id] = nt; }
      sesiones.push({ items, notas, repetidos });
    }
    return { def, sesiones };
  });
}

export const patsPorIds = (ids: string[]) => ids.map((id) => PATS.find((p) => p.id === id)).filter(Boolean);
