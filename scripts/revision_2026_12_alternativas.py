"""Alternativas para los ejercicios más conocidos (22/12/2026, para las fichas de sala). Re-ejecutable.

En las fichas de sala se imprime «en lugar de esto, haz esto». Al prepararlas salió que, en 13 patologías, el motor
dejaba sin alternativa ejercicios que se dan todas las semanas (Single Leg Stretch, Swan, Hundred en Reformer…) y en
algunas proponía una floja (de otro aparato o que carga lo mismo que se quiere evitar). Aquí se fija una alternativa por
ejercicio y patología con tres criterios: que el motor la deje pasar, el mismo aparato siempre que se pueda y el mismo
objetivo (centro en neutro, cadena posterior, movilidad) sin lo que la patología excluye.

Una segunda lectura independiente de las 46 fichas (22/12/2026) cambió las que cargaban lo que se quería evitar: están
comentadas en cada mapa. No se tocan las demás que ya había. tests/fichaPat.test.ts exige que ninguno de los ejercicios de
`CONOCIDOS` (src/engine/fichaPat.ts) se quede sin alternativa en ninguna patología.

Uso (después de revision_2026_12_fichas.py, el último): python3 scripts/revision_2026_12_alternativas.py src/data/pilatesbio-data.json
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}

# Inversiones → puente o Tower preparatorio (pelvis apoyada), en el mismo aparato
INVERSION = {'ref_short_spine': 'ref_bridging', 'cad_monkey': 'cad_tower_prep', 'cad_tower': 'cad_tower_prep'}

# Disco lumbar: centro en neutro. Nada sentado con las piernas recogidas (Stomach Massage) ni las piernas rectas y altas contra
# el muelle (Tower preparatorio, Leg Springs), que tensan el ciático: puente en neutro o brazos con la espalda apoyada
DISCO = {'ref_stomach_massage': 'ref_footwork', 'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_arm_arcs',
         'cad_tower': 'cad_bridge_bar', 'cad_monkey': 'cad_bridge_bar',
         'sc_roll_up': 'mat_toe_taps', 'sc_hundred': 'mat_toe_taps', 'sc_teaser': 'mat_toe_taps', 'bar_short_box': 'bar_short_box_flat'}

# Cuello: cabeza siempre apoyada. El puente pide precaución con el cuello (manual, págs. 51 y 73): Footwork en su lugar
CUELLO = {'mat_roll_up': 'mat_toe_taps', 'mat_rolling_ball': 'fund_arcos_femur',
          'mat_single_leg_stretch': 'mat_toe_taps', 'mat_double_leg_stretch': 'fund_dead_bug', 'mat_criss_cross': 'fund_costal_oposicion',
          'mat_teaser_prep': 'mat_toe_taps', 'mat_teaser': 'fund_dead_bug', 'mat_teaser2': 'fund_dead_bug', 'mat_teaser3': 'fund_dead_bug',
          'mat_double_straight_leg': 'mat_toe_taps', 'mat_scissors': 'mat_toe_taps',
          'ref_hundred': 'ref_dead_bug_straps', 'ref_teaser_straps': 'ref_dead_bug_straps', 'ref_backstroke': 'ref_dead_bug_straps',
          'ref_coordination': 'ref_dead_bug_straps', 'ref_overhead': 'ref_footwork',
          'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_leg_springs',
          'sc_roll_up': 'mat_toe_taps', 'sc_hundred': 'mat_toe_taps', 'sc_teaser': 'mat_toe_taps', **INVERSION, 'ref_short_spine': 'ref_footwork'}

# Con la extensión excluida no se tumba a nadie sobre el arco del Spine Corrector: el mismo ejercicio en el suelo
ARCO = {'sc_hundred': 'mat_hundred', 'sc_roll_up': 'mat_roll_up', 'sc_single_leg_stretch': 'mat_single_leg_stretch',
        'sc_double_leg_stretch': 'mat_double_leg_stretch', 'sc_criss_cross': 'mat_criss_cross', 'sc_chest_lift': 'mat_chest_lift',
        'sc_teaser': 'mat_teaser_prep', 'sc_toe_taps': 'mat_toe_taps', 'bar_short_box_tree': 'bar_short_box_flat'}

# Extensión lumbar excluida: cadena posterior y espalda alta en neutro
SIN_EXTENSION = {'mat_swan_neck_roll': 'fund_superman', 'mat_swimming': 'fund_superman',
                 'ref_pulling_straps': 'ref_standing_row', 'ref_swan': 'ref_chest_expansion', 'cad_swan': 'cad_seated_rowing',
                 'chair_swan_front': 'chair_scapular_push', 'sc_swan': 'sc_bridge', 'bar_swan_dive': 'bar_side_leg_lift', **ARCO}
# Estenosis: empeora de pie, así que el trabajo de espalda alta va sentado; y sin inclinar la lumbar de lado sobre el barril
ESTENOSIS = {**SIN_EXTENSION, 'ref_pulling_straps': 'ref_rowing', 'ref_swan': 'ref_rowing', 'bar_swan_dive': 'sc_bridge'}

# Cadera a 90° como máximo: el tronco trabaja con las piernas apoyadas, y en vez de la Tower preparatoria (que llega
# justo a 90°) el pelvic curl con los pies en la barra, que abre la cadera
CADERA90 = {'mat_double_leg_stretch': 'mat_chest_lift', 'mat_teaser': 'mat_chest_lift', 'mat_rolling_ball': 'mat_chest_lift',
            'ref_stomach_massage': 'ref_footwork', 'ref_stomach_flat': 'ref_footwork', 'cad_teaser': 'cad_roll_back',
            'chair_pull_up': 'chair_kneeling_plank', **INVERSION, 'cad_monkey': 'cad_pelvic_curl_bar', 'cad_tower': 'cad_pelvic_curl_bar'}
# Side Kick: con prótesis el manual pide cojín debajo o evitarlo (pág. 55), y con choque la pierna que va adelante cae hacia dentro
CHOQUE = {**CADERA90, 'mat_side_kick': 'mat_side_up_down', 'sc_side_kick': 'mat_side_up_down'}
PROTESIS = {**CADERA90, **{i: 'acc_banda_puente_abd' for i in ('mat_side_kick', 'sc_side_kick', 'mat_side_developpe', 'mat_side_scissors')}}

# Hombro (manguito e inestabilidad escapular): empujes con poca carga, brazos por debajo de 90° y nada con el peso del
# tronco en un solo hombro
HOMBRO = {'mat_leg_pull_front': 'mat_scapular_push_up', 'mat_push_up': 'acc_fitball_pared', 'mat_side_bend': 'acc_banda_pallof',
          'ref_long_stretch': 'ref_standing_row', 'chair_pull_up': 'chair_scapular_push'}

# Thigh Stretch: el cuádriceps con el pie apoyado y poca flexión
MUSLO = {i + '_thigh_stretch': 'fund_sentadilla_pared' for i in ('mat', 'ref', 'cad')}

MAPAS = {
    'hernia_lumbar': DISCO, 'protrusion_prolapso': DISCO,
    'hernia_cervical': CUELLO, 'latigazo': CUELLO,
    'artrosis_cervical': {**INVERSION, 'mat_rolling_ball': 'fund_arcos_femur'},
    # El equilibrio en C mantiene la espalda en la flexión en la que se fija la columna (espondilitis) o que carga las
    # vértebras (sarcopenia, a menudo con osteoporosis)
    'espondilitis': {**INVERSION, 'mat_rolling_ball': 'fund_superman'}, 'sarcopenia': {'mat_rolling_ball': 'fund_superman'},
    'oncologico': INVERSION,
    'espondilolistesis': {**SIN_EXTENSION, **INVERSION}, 'estenosis': ESTENOSIS,
    'choque_femoroacetabular': CHOQUE, 'protesis_cadera': PROTESIS,
    'manguito_subacromial': HOMBRO, 'inestabilidad_escapular': HOMBRO,
    # Sentado en la Silla la rodilla no baja de unos 60° ni con el pedal abajo
    'femoropatelar': {'ref_lunge': 'sc_hip_flexor_stretch', 'ref_jump_parallel': 'ref_heel_raises', 'ref_stomach_flat': 'ref_elephant', 'chair_seated_pumping': 'fund_sentadilla_pared',
                      'chair_footwork_heels': 'fund_sentadilla_pared', 'chair_footwork_v': 'fund_sentadilla_pared', **MUSLO},
    'menisco': MUSLO,
    # Osteoporosis: nada de flexión; bisagra de cadera, antirrotación, equilibrio y extensores
    'osteoporosis': {
        'mat_roll_up': 'fund_dead_bug', 'mat_rolling_ball': 'fund_superman', 'mat_single_leg_stretch': 'mat_toe_taps',
        'mat_double_leg_stretch': 'fund_dead_bug', 'mat_criss_cross': 'acc_banda_pallof', 'mat_spine_stretch': 'acc_pica_bisagra',
        'mat_saw': 'variante:saw_axial', 'ref_hundred': 'ref_dead_bug_straps', 'ref_short_box_round': 'ref_short_box_flat',
        'ref_elephant': 'ref_scooter', 'ref_knee_stretch': 'ref_knee_stretch_flat', 'ref_short_spine': 'ref_bridging',
        'ref_stomach_massage': 'ref_footwork',
        'cad_roll_up_bar': 'cad_standing_pull_down', 'cad_teaser': 'cad_leg_springs', 'cad_monkey': 'cad_hamstring_spring',
        'cad_tower': 'cad_tower_prep', 'chair_pull_up': 'chair_kneeling_plank', 'sc_roll_up': 'mat_toe_taps', 'sc_hundred': 'mat_toe_taps',
        'bar_short_box': 'bar_short_box_flat'},
    # Embarazo: costado, cuadrupedia y sentado. Swan con push-through y Pulling Straps tenían el texto libre de estos mismos ejercicios
    'embarazo': {
        'mat_single_leg_stretch': 'fund_superman', 'mat_teaser': 'fund_superman', 'mat_leg_pull_front': 'fund_superman',
        'ref_hundred': 'ref_rowing', 'ref_pulling_straps': 'ref_rowing', 'ref_short_box_round': 'ref_rowing', 'ref_stomach_massage': 'ref_side_footwork',
        'ref_long_stretch': 'fund_superman',
        'cad_roll_up_bar': 'cad_mermaid_bar', 'cad_teaser': 'cad_seated_rowing', 'cad_swan': 'cad_seated_back_ext',
        'cad_monkey': 'cad_cat_stretch', 'cad_tower': 'cad_cat_stretch', 'cad_short_spine': 'cad_cat_stretch', 'chair_pull_up': 'chair_scapular_push',
        'sc_roll_up': 'sc_side_kick', 'sc_hundred': 'sc_side_kick', 'bar_short_box': 'bar_side_stretch_standing'},
    # Posparto, primeras 6 semanas: solo actividad ligera (respiración, movilidad suave, balanceo en cuadrupedia y puente);
    # ni piernas en mesa, ni brazo y pierna en el aire, ni estirar el costado con carga (tira de la cicatriz de la cesárea)
    'posparto_inicial': {
        'mat_hundred': 'fund_respiracion', 'mat_roll_up': 'mat_heel_slides', 'mat_rolling_ball': 'mat_heel_slides',
        'mat_single_leg_stretch': 'mat_heel_slides', 'mat_double_leg_stretch': 'mat_heel_slides',
        'mat_criss_cross': 'mat_hip_rolls', 'mat_teaser': 'fund_basculacion', 'mat_swan_neck_roll': 'mat_quadruped_rocking', 'mat_swimming': 'mat_quadruped_rocking',
        'mat_leg_pull_front': 'mat_quadruped_rocking', 'mat_push_up': 'mat_quadruped_rocking', 'mat_side_bend': 'mat_side_up_down',
        'ref_hundred': 'ref_arm_arcs', 'ref_long_stretch': 'mat_quadruped_rocking', 'ref_pulling_straps': 'ref_rowing', 'ref_swan': 'ref_rowing',
        'ref_short_box_round': 'ref_arm_arcs', 'ref_short_box_flat': 'ref_arm_arcs', 'ref_stomach_massage': 'ref_pelvic_curl',
        'ref_short_spine': 'ref_pelvic_curl', 'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_arm_arcs', 'cad_swan': 'cad_seated_rowing',
        'cad_monkey': 'cad_pelvic_curl_bar', 'cad_tower': 'cad_pelvic_curl_bar', 'cad_short_spine': 'cad_pelvic_curl_bar', 'chair_pull_up': 'mat_quadruped_rocking',
        'chair_swan_front': 'fund_rotacion_lateral', 'sc_roll_up': 'sc_bridge', 'sc_swan': 'sc_bridge', 'sc_hundred': 'sc_bridge', 'sc_toe_taps': 'mat_heel_slides',
        'bar_swan_dive': 'fund_rotacion_lateral', 'bar_short_box': 'mat_heel_slides', 'bar_short_box_tree': 'mat_heel_slides'},
    # Posparto desde las 6 semanas: igual que en suelo pélvico, centro en neutro. Las planchas pasan a Superman (manual, pág. 75)
    # y nada tumbado sobre el arco, que estira y carga la línea alba
    'posparto': {
        'mat_hundred': 'mat_toe_taps', 'mat_single_leg_stretch': 'mat_toe_taps', 'mat_double_leg_stretch': 'mat_toe_taps',
        'mat_criss_cross': 'fund_rotacion_lateral', 'mat_teaser': 'fund_dead_bug', 'mat_leg_pull_front': 'fund_superman',
        'ref_hundred': 'ref_dead_bug_straps', 'ref_short_box_round': 'ref_dead_bug_straps', 'ref_stomach_massage': 'ref_footwork', 'ref_long_stretch': 'fund_superman',
        'ref_short_spine': 'ref_pelvic_curl', 'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_tower_prep', 'cad_monkey': 'cad_tower_prep',
        'cad_tower': 'cad_tower_prep', 'cad_short_spine': 'cad_tower_prep', 'chair_pull_up': 'chair_kneeling_plank', 'sc_roll_up': 'mat_toe_taps', 'sc_hundred': 'mat_toe_taps',
        'bar_short_box': 'mat_toe_taps'},
}

n = 0
def pon(pat, mapa):
    global n
    p = P[pat]; s = p.setdefault('sustituciones', {}); fuera = set(p['excluir']['tags'])
    for a, b in mapa.items():
        if b.startswith('variante:'):
            v = next(x for x in E[a]['variantes'] if x['id'] == b.split(':')[1]); nuevo = {'por': v['id'], 'tipo': 'variante'}
            tags = set(E[a]['tags']) - set(v.get('elimina_tags', [])) | set(v.get('anade_tags', []))
        else: nuevo, tags = {'por': b, 'tipo': 'ejercicio'}, set(E[b]['tags'])
        assert not fuera & tags, (pat, a, b, fuera & tags)
        if s.get(a) != nuevo: s[a] = nuevo; n += 1

for pat, mapa in MAPAS.items(): pon(pat, mapa)

# La protrusión sigue el mismo criterio que la hernia lumbar (mismas exclusiones): se completan las que faltan
H, PR = P['hernia_lumbar'], P['protrusion_prolapso']
assert set(H['excluir']['tags']) == set(PR['excluir']['tags'])
for a, x in H['sustituciones'].items():
    if a not in PR['sustituciones']: PR['sustituciones'][a] = dict(x); n += 1

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('alternativas nuevas o cambiadas:', n)
