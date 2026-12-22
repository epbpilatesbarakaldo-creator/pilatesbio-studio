// Auditoría de etiquetas de riesgo: la posición, los movimientos y el nombre de cada ejercicio
// implican ciertos tags. Si falta uno, el motor de reglas dejaría pasar algo peligroso.
import { EX, PATS } from '../src/data';
import EN from '../src/data/ensenar.json';
import { resolver } from '../src/engine/rules';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const INVERSION = /rollover|roll over|jackknife|jack knife|corkscrew|boomerang|control balance|tower|short spine|long spine|overhead|rocker con|teaser.*over|bicycle|scissors \(invert|candle|vela|pike.*inver|airplane|hip circles invert/;
let mal = 0;
const reglas: [string, (e: any, t: Set<string>, m: Set<string>, n: string) => boolean, string][] = [
  ['supino', (e, t) => e.posicion === 'supino' && !t.has('supino'), 'posición supina sin tag supino'],
  ['prono', (e, t) => /^prono/.test(e.posicion) && !t.has('prono'), 'posición prona sin tag prono'],
  ['lateral', (e, t) => e.posicion === 'decubito_lateral' && !t.has('decubito_lateral'), 'decúbito lateral sin tag'],
  ['rodillas', (e, t) => ['arrodillado', 'cuadrupedia'].includes(e.posicion) && !t.has('rodillas_apoyo') && !t.has('cuadrupedia'), 'de rodillas sin rodillas_apoyo/cuadrupedia'],
  ['plancha', (e, t) => e.posicion === 'plancha' && !t.has('apoyo_manos_carga_alta') && !t.has('apoyo_manos_carga_parcial'), 'plancha sin apoyo de manos'],
  ['unipodal', (e, t) => e.posicion === 'de_pie_unipodal' && !t.has('monopodal_carga'), 'unipodal sin monopodal_carga'],
  ['flexion supino', (e, t, m) => e.posicion === 'supino' && m.has('flex_tronco') && !t.has('flexion_espinal_cargada') && !t.has('inversion') && !t.has('flexion_espinal'), 'flexión de tronco en supino sin flexión cargada'],
  ['extension', (e, t, m) => m.has('ext_tronco') && /^prono/.test(e.posicion) && !t.has('extension_espinal'), 'extensión en prono sin extension_espinal'],
  ['rotacion', (e, t, m) => m.has('rot_tronco') && !t.has('rotacion_espinal') && !t.has('flexion_rotacion'), 'rotación sin tag de rotación'],
  ['lateral incl', (e, t, m) => m.has('incl_tronco') && !t.has('inclinacion_lateral'), 'inclinación sin tag'],
  ['inversion', (e, t, m, n) => INVERSION.test(n) && !t.has('inversion') && !/prep|pendulo|pequeno|muelles de piernas/.test(n) && e.equipo !== 'silla', 'nombre de inversión sin tag inversion'],
  ['cadena cerrada', (e, t, m) => e.fisica === 'carro_empuje' && m.has('ext_rodilla') && m.has('ext_cadera') && !t.has('cadena_cerrada_mmii') && !t.has('apoyo_manos_carga_alta'), 'empuje del carro con piernas sin cadena_cerrada_mmii'],
  ['rodilla en carga', (e, t, m) => t.has('cadena_cerrada_mmii') && (m.has('ext_rodilla') || (m.has('flex_rodilla') && /^de_pie/.test(e.posicion))) && e.biomecanica?.flexion_rodilla_deg == null && e.biomecanica?.flexion_rodilla_inicial_deg == null, 'rodilla en carga sin ángulo: el motor no aplicaría el límite de flexión'],
  ['impacto', (e, t, m, n) => /jump|salto/.test(n) && !t.has('impacto'), 'salto sin tag impacto'],
  // Revisión 14/12/2026: inversiones, pica y estiramientos de isquios llevan la cadera por encima de 90°;
  // sin el tag pasaban en prótesis de cadera (abordaje posterior) y choque femoroacetabular.
  ['angulo cadera', (e, t, m) => ((e.biomecanica?.flexion_cadera_max_deg ?? 0) > 90) !== t.has('flexion_cadera_profunda'), 'el ángulo de cadera (>90°) y el tag flexion_cadera_profunda no coinciden'],
  ['cadera sin angulo', (e, t, m) => (m.has('flex_cadera') || ['sentado', 'sentado_sacro', 'cuadrupedia'].includes(e.posicion) || t.has('flexion_cadera_profunda')) && e.biomecanica?.flexion_cadera_max_deg == null, 'cadera flexionada sin flexion_cadera_max_deg: el motor no aplicaría el límite de cadera'],
  ['cadera >90', (e, t, m, n) => (t.has('inversion') || /elephant|washer|hamstring stretch|estiramiento de isquios|roll up|neck pull|single straight leg/.test(n)) && !t.has('flexion_cadera_profunda'), 'inversión, pica o estiramiento de isquios sin flexion_cadera_profunda'],
  // Bloque Sculpt (15/12/2026): el peso en manos o tobillos se declara con carga_externa y el nombre lo dice
  ['pesas', (e, t, m, n) => /mancuerna|tobillera|\bpesas?\b/.test(n) !== t.has('carga_externa'), 'nombre con pesas o tobilleras y tag carga_externa no coinciden'],
  // Segunda lectura de las fichas (22/12/2026): el mismo gesto lleva la misma etiqueta en todos los aparatos
  ['brazo arriba', (e, t, m, n) => /superman|mermaid|sirenita|dead bug/.test(n) && !t.has('overhead'), 'brazo por encima de 90° sin overhead'],
  ['roll back', (e, t, m, n) => e.posicion === 'sentado' && /roll ?(back|down)/.test(n) && !t.has('flexion_espinal_cargada'), 'roll back sentado sin flexión cargada'],
  ['short box plana', (e, t, m, n) => /short box/.test(n) && /flat|plana/.test(n) && !t.has('presion_intraabdominal_alta'), 'bisagra atrás sentado sin presion_intraabdominal_alta'],
  ['pierna atras', (e, t, m, n) => /side kick/.test(n) && !t.has('extension_cadera_final'), 'la pierna va atrás sin extension_cadera_final'],
  ['thigh stretch', (e, t, m, n) => /thigh stretch|rest position/.test(n) && !t.has('flexion_rodilla_profunda_carga'), 'rodilla a más de 90° con el peso del cuerpo sin la etiqueta'],
  ['arco', (e, t) => e.id.startsWith('sc_') && t.has('supino') && /(espalda|lumbar|supino) sobre el arco/i.test(pasosDe(e.id)) && !t.has('extension_espinal') && !e.biomecanica?.espalda_sobre_arco,
    'espalda sobre el arco sin extension_espinal ni espalda_sobre_arco: pasaría en estenosis'],
  ['tobillo', (e, t, m) => m.has('flex_plantar') && e.fisica !== 'gravedad' && !t.has('carga_tobillo') && e.posicion !== 'supino', 'flexión plantar con resistencia sin carga_tobillo'],
];
const pasosDe = (id: string): string => { const x = (EN as any)[id]; return [...(x?.pasos || []), x?.cue || ''].join(' ') + ' ' + ((EX as any[]).find((e) => e.id === id)?.claves || []).join(' '); };
for (const e of EX as any[]) {
  const t = new Set<string>(e.tags), m = new Set<string>(e.movimientos), n = norm(e.nombre + ' ' + e.id.replace(/_/g, ' '));
  for (const [id, f, txt] of reglas) if (f(e, t, m, n)) { console.log(`TAG ${e.id}: ${txt}`); mal++; }
}
// Variantes que prometían lo que no se puede hacer: sentado en la Silla con los pies en el pedal la rodilla no baja de unos 60°,
// y la plancha en antebrazos sigue siendo la plancha entera (misma presión)
for (const e of EX as any[]) for (const v of e.variantes || []) {
  if (e.equipo === 'silla' && e.posicion === 'sentado' && (v.parametros?.flexion_rodilla_deg ?? 90) < 80) { console.log(`VARIANTE ${v.id}: rango que no se alcanza sentado en la Silla`); mal++; }
  if ((v.elimina_tags || []).includes('presion_intraabdominal_alta') && /antebrazo/i.test(v.descripcion)) { console.log(`VARIANTE ${v.id}: en antebrazos la presión es la misma`); mal++; }
}
// Tumbarse sobre el arco no pasa donde la extensión está excluida
for (const p of PATS as any[]) if (p.excluir.tags.includes('extension_espinal')) for (const e of EX as any[]) {
  const r = resolver(e, [p], { trimestre: 2 }).ok;
  if (r && r.params.espalda_sobre_arco) { console.log(`ARCO ${p.id}: ${e.id} -> ${r.id}`); mal++; }
}
console.log('ejercicios auditados', EX.length, '· problemas', mal);
if (mal) process.exit(1);
