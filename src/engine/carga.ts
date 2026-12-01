import { Resuelto } from './rules';

const REGION: Record<string, string> = {
  flex_tronco: 'Columna', ext_tronco: 'Columna', rot_tronco: 'Columna', incl_tronco: 'Columna', rot_cervical: 'Cervical',
  flex_cadera: 'Cadera', ext_cadera: 'Cadera', abd_cadera: 'Cadera', add_cadera: 'Cadera', rot_ext_cadera: 'Cadera', circ_cadera: 'Cadera',
  ext_rodilla: 'Rodilla', flex_rodilla: 'Rodilla', flex_plantar: 'Tobillo y pie',
  flex_hombro: 'Hombro', flex_hombro_ext: 'Hombro', ext_hombro: 'Hombro', abd_hombro: 'Hombro', abd_hombro_h: 'Hombro', add_hombro: 'Hombro',
  protr_escapula: 'Hombro', retr_escapula: 'Hombro', depr_escapula: 'Hombro', ext_codo: 'Hombro', flex_codo: 'Hombro', add_hombro_h: 'Hombro', rot_int_hombro: 'Hombro', rot_ext_hombro: 'Hombro', flex_cervical: 'Cervical',
  estab_lumbar: 'Core', estab_lateral: 'Core', estab_pelvis: 'Core',
};
export const REGIONES = ['Cervical', 'Columna', 'Core', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie'];

export function mapaCarga(items: Resuelto[]) {
  const reg: Record<string, number> = Object.fromEntries(REGIONES.map((r) => [r, 0]));
  for (const it of items) {
    const movs: string[] = it.base.movimientos || [];
    const rs = [...new Set(movs.map((m) => REGION[m]).filter(Boolean))];
    if (it.tags.includes('cabeza_elevada')) rs.push('Cervical');
    const peso = it.base.nivel / Math.max(1, rs.length);
    rs.forEach((r) => (reg[r] += peso));
  }
  const total = Object.values(reg).reduce((a, b) => a + b, 0) || 1;
  const regiones = REGIONES.map((r) => ({ r, pct: (100 * reg[r]) / total }));

  const cuenta = (f: (i: Resuelto) => boolean) => items.filter(f).length;
  const mov = (m: string) => (i: Resuelto) => (i.base.movimientos || []).includes(m);
  const tag = (t: string) => (i: Resuelto) => i.tags.includes(t);
  const demandas = [
    { d: 'Flexión de columna', n: cuenta((i) => mov('flex_tronco')(i) || tag('flexion_espinal_cargada')(i)) },
    { d: 'Extensión de columna', n: cuenta(mov('ext_tronco')) },
    { d: 'Rotación e inclinación', n: cuenta((i) => mov('rot_tronco')(i) || mov('incl_tronco')(i)) },
    { d: 'Carga sobre las manos', n: cuenta((i) => tag('apoyo_manos_carga_alta')(i) || tag('apoyo_manos_carga_parcial')(i)) },
    { d: 'Presión intraabdominal alta', n: cuenta(tag('presion_intraabdominal_alta')) },
    { d: 'Cabeza elevada', n: cuenta(tag('cabeza_elevada')) },
    { d: 'Supino', n: cuenta(tag('supino')) },
    { d: 'Bipedestación', n: cuenta((i) => String(i.base.posicion).startsWith('de_pie')) },
  ];
  const n = items.length || 1, D = Object.fromEntries(demandas.map((x) => [x.d, x.n]));
  const alertas: string[] = [];
  if (D['Flexión de columna'] > 2 * Math.max(1, D['Extensión de columna'])) alertas.push('Mucha más flexión que extensión: añade una extensión para compensar.');
  if (D['Extensión de columna'] === 0) alertas.push('No hay ningún ejercicio de extensión de columna.');
  if (D['Rotación e inclinación'] === 0) alertas.push('Falta trabajo de rotación o inclinación lateral.');
  if (D['Carga sobre las manos'] >= 3) alertas.push('Tres o más ejercicios cargan las muñecas: vigila el hombro y la muñeca.');
  if (D['Cabeza elevada'] >= 3) alertas.push('Tres o más ejercicios con la cabeza elevada: riesgo de fatiga cervical.');
  if (D['Supino'] / n > 0.6) alertas.push('Más del 60 % de la clase en supino: añade trabajo en otras posiciones.');
  if (D['Bipedestación'] === 0 && n >= 6) alertas.push('Sin trabajo de pie: añade un ejercicio funcional o de equilibrio.');
  if (regiones.find((x) => x.r === 'Core')!.pct < 8) alertas.push('Poco trabajo específico de estabilización.');
  return { regiones, demandas, alertas };
}
