import ENS from '../data/ensenar.json';
import { FUNDAMENTOS, fundById } from '../data/fundamentos';
import { EX } from '../data';

export interface Ensenar { pasos: string[]; cue: string; errores: { error: string; corregir: string }[]; senal: string }
export const ensenarDe = (id: string): Ensenar | undefined => (ENS as Record<string, Ensenar>)[id];

// Qué fundamentos necesita un ejercicio, deducido de sus características (tags) y su aparato.
const REGLAS: [string, (t: Set<string>, e: any) => boolean][] = [
  ['cervical', (t) => t.has('cabeza_elevada')],
  ['estabilidad_pelvica', (t) => ['palanca_larga_piernas', 'asimetrico', 'gluteo_medio', 'monopodal_carga'].some((x) => t.has(x))],
  ['escapula', (t) => ['apoyo_manos_carga_alta', 'apoyo_manos_carga_parcial', 'escapula_estabilidad', 'overhead'].some((x) => t.has(x))],
  ['articulacion', (t) => ['rodar_columna', 'extension_espinal', 'flexion_espinal', 'flexion_rotacion'].some((x) => t.has(x))],
  ['alineacion_mmii', (t) => ['cadena_cerrada_mmii', 'monopodal_carga', 'carga_tobillo', 'flexion_rodilla_profunda_carga'].some((x) => t.has(x))],
  ['neutro', (t) => t.has('control_neutro') || t.has('palanca_larga_piernas')],
  ['respiracion', (t) => t.has('presion_intraabdominal_alta') || t.has('respiracion')],
];

export function fundamentosDe(ex: any): string[] {
  const t = new Set<string>(ex.tags);
  const r = REGLAS.filter(([, f]) => f(t, ex)).map(([id]) => id);
  return (r.length ? r : ['neutro']).slice(0, 3);
}

export function ejerciciosQueNecesitan(fid: string) {
  return EX.filter((e) => fundamentosDe(e).includes(fid));
}

export { FUNDAMENTOS, fundById };
