import { CASOS_RESUELTOS } from './casosResueltos';
import { EX, PATS } from './index';
import { resolver } from '../engine/rules';
export interface Caso {
  id: string; titulo: string; paciente: string; pats: string[]; trimestre?: number; nivel: number;
  estructura: { pregunta: string; correcta: string; opciones: string[]; explicacion: string };
  ejercicios: string[];
}

export const CASOS: Caso[] = [
  { id: 'c_hernia', titulo: 'Hernia discal L5-S1', nivel: 2, pats: ['hernia_lumbar'],
    paciente: 'Marta, 42 años, administrativa. Dolor lumbar que se irradia a la nalga y la cara posterior del muslo derecho; empeora sentada y al agacharse. Resonancia: hernia posterolateral L5-S1. Sin pérdida de fuerza.',
    estructura: { pregunta: '¿Qué estructura está lesionada?', correcta: 'columna_lumbar', opciones: ['columna_lumbar', 'pelvis_si', 'piramidal', 'cuadrado_lumbar'],
      explicacion: 'El disco L5-S1 forma parte de la columna lumbar. El dolor glúteo puede confundirse con el piramidal, pero aquí la imagen confirma el origen discal.' },
    ejercicios: ['mat_roll_up', 'mat_toe_taps', 'mat_shoulder_bridge', 'mat_criss_cross', 'ref_footwork', 'mat_rolling_ball', 'fund_superman', 'ref_short_spine'] },
  { id: 'c_osteo', titulo: 'Osteoporosis', nivel: 1, pats: ['osteoporosis'],
    paciente: 'Carmen, 68 años. Densitometría con T-score de −2,8 en columna lumbar, sin fracturas. Quiere mejorar postura y equilibrio.',
    estructura: { pregunta: '¿Qué músculo es clave para prevenir caídas en apoyo sobre una pierna?', correcta: 'gluteo_medio', opciones: ['gluteo_medio', 'psoas', 'recto_abdominal', 'dorsal_ancho'],
      explicacion: 'El glúteo medio nivela la pelvis en apoyo monopodal; su déficit aumenta el riesgo de caída.' },
    ejercicios: ['mat_hundred', 'chair_standing_pump', 'ref_pulling_straps', 'mat_spine_stretch', 'fund_porteria', 'mat_saw', 'acc_puente_aro', 'mat_rolling_ball'] },
  { id: 'c_rodilla', titulo: 'Dolor femoropatelar en corredora', nivel: 2, pats: ['femoropatelar'],
    paciente: 'Lucía, 24 años, corredora. Dolor alrededor de la rótula al bajar escaleras y tras estar mucho rato sentada. Valgo dinámico en la sentadilla a una pierna.',
    estructura: { pregunta: '¿Qué músculo explica mejor el valgo dinámico?', correcta: 'gluteo_medio', opciones: ['gluteo_medio', 'isquiosurales', 'piramidal', 'psoas'],
      explicacion: 'Con el glúteo medio inhibido, el fémur cae en aducción y rotación interna.' },
    ejercicios: ['chair_going_up_front', 'ref_footwork', 'mat_side_up_down', 'mat_shoulder_bridge', 'mat_rest_position', 'ref_knee_stretch', 'ref_scooter', 'mat_side_kick'] },
  { id: 'c_embarazo', titulo: 'Embarazo de 22 semanas', nivel: 2, pats: ['embarazo'], trimestre: 2,
    paciente: 'Ane, 33 años, 22 semanas de embarazo sin complicaciones y con autorización de su ginecóloga. Practicaba Pilates antes.',
    estructura: { pregunta: '¿Qué músculo hay que proteger por la distensión de la línea alba?', correcta: 'recto_abdominal', opciones: ['recto_abdominal', 'multifidos', 'piramidal', 'supraespinoso'],
      explicacion: 'Los rectos se separan al distenderse la línea alba: se evita la flexión cargada.' },
    ejercicios: ['mat_swimming', 'fund_superman', 'mat_hundred', 'mat_side_kick', 'mat_mermaid', 'mat_rolling_ball', 'ref_footwork', 'mat_roll_up'] },
  { id: 'c_protesis', titulo: 'Prótesis de cadera', nivel: 1, pats: ['protesis_cadera'],
    paciente: 'José, 71 años. Prótesis total de cadera derecha por abordaje posterior hace 4 meses. Camina sin bastón.',
    estructura: { pregunta: '¿Qué articulación se ha intervenido?', correcta: 'femur_cadera', opciones: ['femur_cadera', 'pelvis_si', 'femoropatelar', 'columna_lumbar'],
      explicacion: 'La prótesis sustituye la cabeza femoral y el acetábulo.' },
    ejercicios: ['mat_rolling_ball', 'mat_one_leg_circle', 'fund_arcos_femur', 'mat_side_up_down', 'ref_feet_in_straps', 'mat_shoulder_bridge', 'chair_standing_pump', 'mat_inner_thigh'] },
  { id: 'c_hombro', titulo: 'Síndrome subacromial en nadador', nivel: 2, pats: ['manguito_subacromial'],
    paciente: 'Iñigo, 50 años, nadador. Dolor en la cara lateral del hombro derecho al elevar el brazo entre 60 y 120°.',
    estructura: { pregunta: '¿Qué tendón suele estar implicado?', correcta: 'supraespinoso', opciones: ['supraespinoso', 'infraespinoso', 'serrato', 'dorsal_ancho'],
      explicacion: 'El supraespinoso pasa bajo el acromion: el arco doloroso entre 60 y 120° es típico.' },
    ejercicios: ['ref_long_stretch', 'mat_leg_pull_front', 'ref_rowing', 'ref_arms_supine', 'cad_arm_springs', 'mat_push_up', 'chair_triceps_press', 'mat_swimming'] },
  { id: 'c_posparto', titulo: 'Posparto con diástasis', nivel: 1, pats: ['posparto', 'suelo_pelvico'],
    paciente: 'Leire, 35 años, 4 meses tras un parto vaginal. Separación de rectos de dos dedos a la altura del ombligo y pérdidas de orina al toser.',
    estructura: { pregunta: '¿Qué estructura explica las pérdidas al toser?', correcta: 'suelo_pelvico', opciones: ['suelo_pelvico', 'diafragma', 'psoas', 'gluteo_mayor'],
      explicacion: 'Al toser sube la presión y el suelo pélvico debe contraerse antes para mantener la continencia.' },
    ejercicios: ['mat_hundred', 'fund_costal_oposicion', 'mat_toe_taps', 'mat_leg_pull_front', 'mat_double_leg_stretch', 'fund_superman', 'mat_seal', 'acc_puente_aro'] },
  { id: 'c_estenosis', titulo: 'Estenosis de canal lumbar', nivel: 1, pats: ['estenosis'],
    paciente: 'Pedro, 74 años. Dolor y hormigueo en ambas piernas al caminar más de 10 minutos, que mejora al sentarse o inclinarse hacia delante.',
    estructura: { pregunta: '¿Dónde está el problema?', correcta: 'columna_lumbar', opciones: ['columna_lumbar', 'piramidal', 'femur_cadera', 'isquiosurales'],
      explicacion: 'Es una claudicación neurógena: el canal lumbar se estrecha de pie y en extensión.' },
    ejercicios: ['mat_swan_neck_roll', 'bar_swan_dive', 'mat_spine_stretch', 'ref_footwork', 'fund_porteria', 'mat_shoulder_bridge', 'cad_roll_down', 'mat_natacion_prep'] },
];

// ---------- Casos interactivos derivados de los casos resueltos (uno por patología) ----------

const cubiertas = new Set(CASOS.flatMap((c) => c.pats));
for (const r of CASOS_RESUELTOS) {
  if (cubiertas.has(r.pat)) continue;
  const pat = PATS.find((p) => p.id === r.pat);
  const buenos = r.fases.map((f) => f.ejercicios[1]).concat(r.fases[2].ejercicios[3]).filter(Boolean);
  const malos: string[] = [], dudosos: string[] = [];
  for (const e of EX) {
    if (e.nivel > 2 || buenos.includes(e.id)) continue;
    const x = resolver(e, [pat], { trimestre: r.trimestre ?? 2 });
    if (x.excl || (x.ok!.sustituidoDe && x.ok!.id !== e.id)) malos.push(e.id);
    else if (x.ok!.precauciones.length) dudosos.push(e.id);
  }
  const extra = [...malos.slice(0, 3), ...dudosos].slice(0, 4);
  const nivel = Math.min(2, Math.max(...r.fases[1].ejercicios.map((id) => EX.find((e) => e.id === id)?.nivel ?? 1)));
  CASOS.push({ id: 'c_' + r.id, titulo: r.titulo, paciente: r.paciente, pats: [r.pat], trimestre: r.trimestre, nivel,
    estructura: r.estructura, ejercicios: [...buenos, ...extra].sort() });
}
