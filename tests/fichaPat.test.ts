// Fichas de sala: una página A4 por patología, y todo lo que recomiendan pasa por el motor de reglas
import { PATS, TAGS, exById } from '../src/data';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';
import { ALTO_UTIL, CONOCIDOS, TAG_CORTO, altoEstimado, cambiosDe, corto, fichaDe, fichaHtml } from '../src/engine/fichaPat';
import { esc } from '../src/engine/imprimir';
import { efectivo, infracciones, resolver } from '../src/engine/rules';

let mal = 0;
const err = (...x: any[]) => { console.log('MAL', ...x); mal++; };

// Vocabulario en corto: todas las etiquetas, y los ejemplos existen y llevan la etiqueta que ilustran
for (const t of Object.keys(TAGS)) if (!TAG_CORTO[t]) err('etiqueta sin texto corto', t);
for (const [t, x] of Object.entries(TAG_CORTO)) {
  if (!TAGS[t]) err('etiqueta que no está en el vocabulario', t);
  for (const id of x.ej || []) if (!exById(id)?.tags.includes(t)) err('ejemplo sin la etiqueta', t, id);
}
if (new Set(CONOCIDOS).size !== CONOCIDOS.length) err('ejercicios repetidos en CONOCIDOS');
for (const id of CONOCIDOS) if (!exById(id)) err('no existe', id);
if (corto('Rolling Like a Ball (rodar como una pelota)') !== 'Rolling Like a Ball' || corto('Short Box: round back') !== 'Short Box: round back') err('nombre corto');
if (esc(`<b>"a" & 'b'</b>`) !== '&lt;b&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/b&gt;') err('escape');

// Lo que una segunda lectura (22/12/2026) encontró en alternativas que pasaban el motor: el motor decide por etiquetas y estas
// reglas miran la postura. La alternativa a un ejercicio conocido no puede ser, en esas patologías:
const NUNCA: [string[], string, (e: any, tags: string[]) => boolean][] = [
  [['hernia_lumbar', 'protrusion_prolapso'], 'sentado con las piernas recogidas o piernas rectas altas contra el muelle', (e) => (e.posicion === 'sentado' && e.biomecanica?.flexion_cadera_max_deg > 90) || ['cad_leg_springs', 'cad_tower_prep', 'ref_feet_in_straps'].includes(e.id)],
  [['hernia_cervical', 'latigazo'], 'cabeza sin apoyo (sentado en C, roll back o sobre el arco) o puente', (e, t) => t.includes('cabeza_elevada') || (e.posicion === 'sentado' && t.includes('flexion_espinal')) || !!e.biomecanica?.espalda_sobre_arco || /puente|bridg|pelvic curl/i.test(e.nombre)],
  [['protesis_cadera'], 'pierna que se balancea tumbado de lado, o cadera a 90° empujando', (e) => (e.posicion === 'decubito_lateral' && e.movimientos.includes('flex_cadera')) || e.id === 'cad_tower_prep'],
  [['posparto_inicial'], 'piernas en mesa, brazo y pierna en el aire o costado con carga', (e, t) => ['mat_toe_taps', 'fund_dead_bug', 'ref_dead_bug_straps', 'fund_superman', 'fund_hover', 'sc_toe_taps'].includes(e.id) || t.includes('inclinacion_lateral')],
  [['posparto', 'suelo_pelvico', 'embarazo'], 'plancha o hover', (e, t) => e.id === 'fund_hover' || e.posicion === 'plancha' || t.includes('apoyo_manos_carga_alta')],
  [['manguito_subacromial', 'inestabilidad_escapular'], 'brazos por encima de 90° o el peso del tronco en un hombro', (e, t) => t.includes('overhead') || e.id === 'fund_plancha_lateral' || e.id === 'chair_washer_woman'],
  [['femoropatelar'], 'rodilla a más de 60° con carga', (e, t) => t.includes('flexion_rodilla_profunda_carga') || (e.equipo === 'silla' && e.posicion === 'sentado')],
];

let filas = 0;
for (const p of PATS) {
  const c = CASOS_RESUELTOS.find((x) => x.pat === p.id)!, ctx = { trimestre: c.trimestre ?? 2 };
  // Los ejercicios que más se dan nunca se quedan sin alternativa
  for (const id of CONOCIDOS) { const r = resolver(exById(id), [p], ctx); if (r.excl) err(p.id, 'sin alternativa para', id); }
  // Cada fila: el original está excluido y la alternativa pasa el motor
  for (const f of cambiosDe(p.id)) {
    for (const id of f.ids) { const e = efectivo(exById(id)); if (!infracciones(e.tags, e.params, [p]).length) err(p.id, id, 'está permitido y sale como cambio'); }
    const a = efectivo(exById(f.aId), f.variante);
    if (infracciones(a.tags, a.params, [p]).length) err(p.id, f.aId, 'no pasa el motor');
    for (const [pats, que, no] of NUNCA) if (pats.includes(p.id) && no(exById(f.aId), a.tags)) err(p.id, f.ids.join(', '), '→', f.aId, f.variante || '', '·', que);
  }
  const f = fichaDe(p.id), h = fichaHtml(p.id, '1 de enero de 2027');
  filas += f.suelo.length + f.aparatos.length;
  if (altoEstimado(f) > ALTO_UTIL + 8) err(p.id, 'no cabe en una página', Math.round(altoEstimado(f)), 'de', ALTO_UTIL);
  if (f.pt < 10 || f.pt > 12) err(p.id, 'letra fuera de 10–12 pt', f.pt);
  if (f.fases.length !== 3 || f.fases.some((x) => !x.ejercicios.length || !x.criterio)) err(p.id, 'fases incompletas');
  if (!f.banderas.length) err(p.id, 'sin banderas rojas');
  if (p.excluir.tags.length && f.evitar.length !== p.excluir.tags.length) err(p.id, 'faltan exclusiones');
  if (f.cuidado.length !== p.precaucion.length) err(p.id, 'faltan precauciones');
  if (!f.fuentes.length) err(p.id, 'sin fuentes');
  if (/undefined|NaN|\[object|null/.test(h)) err(p.id, 'texto roto');
  for (const t of ['section', 'div', 'ul', 'li', 'p', 'b', 'span', 'h2', 'h3'])
    if ((h.match(new RegExp(`<${t}[ >]`, 'g')) || []).length !== (h.match(new RegExp(`</${t}>`, 'g')) || []).length) err(p.id, 'etiquetas HTML sin cerrar', t);
  for (const b of p.banderas_rojas) if (!h.includes(esc(b))) err(p.id, 'falta la bandera roja', b);
}
console.log('fichas de sala', PATS.length, '· cambios impresos', filas, '· problemas', mal);
if (mal) process.exit(1);
