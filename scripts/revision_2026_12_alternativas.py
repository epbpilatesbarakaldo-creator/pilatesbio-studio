"""Alternativas para los ejercicios más conocidos (22/12/2026, para las fichas de sala). Re-ejecutable.

En las fichas de sala se imprime «en lugar de esto, haz esto». Al prepararlas salió que, en 13 patologías, el motor
dejaba sin alternativa ejercicios que se dan todas las semanas (Single Leg Stretch, Swan, Hundred en Reformer…) y en
algunas proponía una floja (de otro aparato o que carga lo mismo que se quiere evitar). Aquí se fija una alternativa por
ejercicio y patología con tres criterios: que el motor la deje pasar, el mismo aparato siempre que se pueda y el mismo
objetivo (centro en neutro, cadena posterior, movilidad) sin lo que la patología excluye.

No se tocan las que ya había salvo donde se dice. tests/fichaPat.test.ts exige que ninguno de los ejercicios de
`CONOCIDOS` (src/engine/fichaPat.ts) se quede sin alternativa en ninguna patología.

Uso (después de revision_2026_12_teaser.py, el último): python3 scripts/revision_2026_12_alternativas.py src/data/pilatesbio-data.json
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}

# Inversiones y rodar → puente con los pies en la barra, en el mismo aparato
INVERSION = {'ref_short_spine': 'ref_bridging', 'cad_monkey': 'cad_tower_prep', 'cad_tower': 'cad_tower_prep'}

# Disco lumbar: centro en neutro y espalda plana
DISCO = {'cad_roll_up_bar': 'cad_arm_arcs', 'cad_tower': 'cad_tower_prep', 'sc_roll_up': 'sc_toe_taps', 'sc_hundred': 'sc_toe_taps',
         'bar_short_box': 'bar_short_box_flat'}

# Cuello: cabeza siempre apoyada
CUELLO = {'mat_single_leg_stretch': 'mat_toe_taps', 'mat_double_leg_stretch': 'fund_dead_bug', 'mat_criss_cross': 'fund_costal_oposicion',
          'mat_teaser_prep': 'mat_toe_taps', 'mat_teaser': 'fund_dead_bug', 'mat_teaser2': 'fund_dead_bug', 'mat_teaser3': 'fund_dead_bug',
          'ref_hundred': 'ref_dead_bug_straps', 'ref_teaser_straps': 'ref_dead_bug_straps',
          'cad_roll_up_bar': 'cad_roll_back', 'cad_teaser': 'cad_leg_springs',
          'sc_roll_up': 'sc_toe_taps', 'sc_hundred': 'sc_toe_taps', 'sc_teaser': 'sc_toe_taps', **INVERSION}

# Extensión lumbar excluida: cadena posterior y espalda alta en neutro
SIN_EXTENSION = {'mat_swan_neck_roll': 'fund_superman', 'mat_swimming': 'fund_superman',
                 'ref_pulling_straps': 'ref_standing_row', 'ref_swan': 'ref_chest_expansion', 'cad_swan': 'cad_seated_rowing',
                 'chair_swan_front': 'chair_scapular_push', 'sc_swan': 'sc_bridge', 'bar_swan_dive': 'bar_side_leg_lift'}

# Cadera a 90° como máximo: el tronco trabaja con las piernas apoyadas
CADERA90 = {'mat_double_leg_stretch': 'mat_chest_lift', 'mat_teaser': 'mat_chest_lift', 'cad_teaser': 'cad_roll_back',
            'chair_pull_up': 'chair_kneeling_plank', **INVERSION}

MAPAS = {
    'hernia_lumbar': DISCO,
    'hernia_cervical': CUELLO, 'latigazo': CUELLO,
    'artrosis_cervical': INVERSION, 'espondilitis': INVERSION, 'oncologico': INVERSION,
    'espondilolistesis': {**SIN_EXTENSION, **INVERSION}, 'estenosis': SIN_EXTENSION,
    'choque_femoroacetabular': CADERA90, 'protesis_cadera': CADERA90,
    'femoropatelar': {'ref_lunge': 'sc_hip_flexor_stretch', 'ref_jump_parallel': 'ref_heel_raises'},
    # Osteoporosis: nada de flexión; bisagra de cadera, antirrotación, equilibrio y extensores
    'osteoporosis': {
        'mat_roll_up': 'fund_dead_bug', 'mat_rolling_ball': 'fund_superman', 'mat_single_leg_stretch': 'mat_toe_taps',
        'mat_double_leg_stretch': 'fund_dead_bug', 'mat_criss_cross': 'acc_banda_pallof', 'mat_spine_stretch': 'acc_pica_bisagra',
        'mat_saw': 'mat_spine_twist', 'ref_hundred': 'ref_dead_bug_straps', 'ref_short_box_round': 'ref_short_box_flat',
        'ref_elephant': 'ref_scooter', 'ref_knee_stretch': 'ref_knee_stretch_flat', 'ref_short_spine': 'ref_bridging',
        'cad_roll_up_bar': 'cad_standing_pull_down', 'cad_teaser': 'cad_leg_springs', 'cad_monkey': 'cad_hamstring_spring',
        'cad_tower': 'cad_tower_prep', 'chair_pull_up': 'chair_kneeling_plank', 'sc_roll_up': 'sc_toe_taps', 'sc_hundred': 'sc_toe_taps',
        'bar_short_box': 'bar_short_box_flat'},
    # Embarazo: costado, cuadrupedia y sentado. Swan con push-through y Pulling Straps tenían el texto libre de estos mismos ejercicios
    'embarazo': {
        'mat_single_leg_stretch': 'fund_superman', 'mat_teaser': 'fund_superman', 'ref_hundred': 'ref_rowing', 'ref_pulling_straps': 'ref_rowing',
        'cad_roll_up_bar': 'cad_mermaid_bar', 'cad_teaser': 'cad_side_leg_springs', 'cad_swan': 'cad_seated_back_ext',
        'cad_monkey': 'cad_cat_stretch', 'cad_tower': 'cad_cat_stretch', 'chair_pull_up': 'chair_scapular_push',
        'sc_roll_up': 'sc_side_kick', 'sc_hundred': 'sc_side_kick', 'bar_short_box': 'bar_side_stretch_standing'},
    # Posparto, primeras 6 semanas: respiración, movilidad suave y puente
    'posparto_inicial': {
        'mat_hundred': 'fund_respiracion', 'mat_single_leg_stretch': 'mat_heel_slides', 'mat_double_leg_stretch': 'mat_heel_slides',
        'mat_criss_cross': 'mat_hip_rolls', 'mat_teaser': 'mat_toe_taps', 'mat_swan_neck_roll': 'fund_superman', 'mat_swimming': 'fund_superman',
        'mat_leg_pull_front': 'fund_superman', 'mat_push_up': 'fund_superman', 'mat_side_bend': 'mat_side_up_down',
        'ref_hundred': 'ref_arm_arcs', 'ref_long_stretch': 'fund_superman', 'ref_pulling_straps': 'ref_rowing', 'ref_swan': 'ref_mermaid',
        'ref_short_spine': 'ref_pelvic_curl', 'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_arm_arcs', 'cad_swan': 'cad_mermaid_bar',
        'cad_monkey': 'cad_pelvic_curl_bar', 'cad_tower': 'cad_pelvic_curl_bar', 'chair_pull_up': 'chair_mermaid',
        'chair_swan_front': 'chair_mermaid', 'sc_roll_up': 'sc_toe_taps', 'sc_swan': 'sc_bridge', 'sc_hundred': 'sc_toe_taps',
        'bar_swan_dive': 'bar_side_stretch_standing', 'bar_short_box': 'bar_side_stretch_standing'},
    # Posparto desde las 6 semanas: igual que en suelo pélvico, centro en neutro del mismo aparato
    'posparto': {
        'mat_hundred': 'mat_toe_taps', 'mat_single_leg_stretch': 'mat_toe_taps', 'mat_double_leg_stretch': 'mat_toe_taps',
        'mat_criss_cross': 'fund_rotacion_lateral', 'mat_teaser': 'fund_dead_bug', 'ref_hundred': 'ref_dead_bug_straps',
        'ref_short_spine': 'ref_pelvic_curl', 'cad_roll_up_bar': 'cad_arm_arcs', 'cad_teaser': 'cad_tower_prep', 'cad_monkey': 'cad_tower_prep',
        'cad_tower': 'cad_tower_prep', 'chair_pull_up': 'chair_kneeling_plank', 'sc_roll_up': 'sc_toe_taps', 'sc_hundred': 'sc_toe_taps',
        'bar_short_box': 'sc_toe_taps'},
}

n = 0
def pon(pat, mapa):
    global n
    p = P[pat]; s = p.setdefault('sustituciones', {}); fuera = set(p['excluir']['tags'])
    for a, b in mapa.items():
        assert not fuera & set(E[b]['tags']), (pat, a, b, fuera & set(E[b]['tags']))
        nuevo = {'por': b, 'tipo': 'ejercicio'}
        if s.get(a) != nuevo: s[a] = nuevo; n += 1

for pat, mapa in MAPAS.items(): pon(pat, mapa)

# La protrusión sigue el mismo criterio que la hernia lumbar (mismas exclusiones): se completan las que faltan
H, PR = P['hernia_lumbar'], P['protrusion_prolapso']
assert set(H['excluir']['tags']) == set(PR['excluir']['tags'])
for a, x in H['sustituciones'].items():
    if a not in PR['sustituciones']: PR['sustituciones'][a] = dict(x); n += 1

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('alternativas nuevas o cambiadas:', n)
