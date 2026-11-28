"""Añade a cada ejercicio sus movimientos articulares principales y la familia física del aparato."""
import json, sys
RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))

# Movimientos articulares (motor principal primero). Códigos en engine/fichas.ts
MOV = {
 'mat_hundred': 'flex_tronco flex_hombro_ext estab_lumbar', 'mat_roll_up': 'flex_tronco flex_cadera', 'mat_single_leg_stretch': 'flex_tronco flex_cadera ext_rodilla',
 'mat_toe_taps': 'flex_cadera estab_lumbar', 'mat_shoulder_bridge': 'ext_cadera estab_lumbar', 'mat_swimming': 'ext_tronco ext_cadera flex_hombro',
 'mat_side_kick': 'flex_cadera ext_cadera estab_lateral', 'ref_footwork': 'ext_rodilla ext_cadera flex_plantar', 'ref_feet_in_straps': 'ext_cadera add_cadera circ_cadera',
 'ref_long_stretch': 'flex_hombro_ext estab_lumbar protr_escapula', 'ref_elephant': 'ext_cadera flex_hombro_ext protr_escapula', 'ref_pulling_straps': 'ext_hombro ext_tronco depr_escapula',
 'chair_seated_pumping': 'ext_rodilla ext_cadera flex_plantar', 'chair_going_up_front': 'ext_rodilla ext_cadera estab_pelvis', 'chair_swan_front': 'ext_tronco flex_hombro_ext',
 'fund_costal_oposicion': 'rot_tronco flex_hombro ext_rodilla', 'fund_rotacion_lateral': 'rot_tronco abd_hombro_h', 'fund_porteria': 'ext_tronco depr_escapula',
 'fund_arcos_femur': 'flex_cadera estab_lumbar', 'fund_liberar_cadera': 'ext_rodilla rot_ext_cadera estab_lumbar', 'fund_superman': 'ext_cadera flex_hombro estab_lumbar',
 'fund_gato': 'flex_tronco ext_tronco', 'mat_one_leg_circle': 'circ_cadera estab_lumbar', 'mat_rolling_ball': 'flex_tronco estab_lumbar',
 'mat_double_leg_stretch': 'flex_tronco flex_hombro ext_cadera ext_rodilla', 'mat_criss_cross': 'rot_tronco flex_tronco flex_cadera', 'mat_spine_stretch': 'flex_tronco',
 'mat_open_leg_rocker_prep': 'ext_rodilla estab_lumbar', 'mat_corkscrew_prep': 'circ_cadera rot_tronco estab_lumbar', 'mat_saw': 'rot_tronco flex_tronco',
 'mat_swan_neck_roll': 'ext_tronco rot_cervical', 'mat_rest_position': 'flex_tronco flex_cadera', 'mat_side_up_down': 'abd_cadera rot_ext_cadera estab_lateral',
 'mat_side_circles': 'circ_cadera estab_lateral', 'mat_inner_thigh': 'add_cadera estab_lateral', 'mat_teaser_prep': 'flex_tronco flex_hombro', 'mat_natacion_prep': 'ext_cadera flex_hombro ext_tronco',
 'mat_mermaid': 'incl_tronco abd_hombro', 'mat_seal': 'flex_tronco abd_cadera', 'mat_shoulder_bridge_kick': 'ext_cadera flex_cadera estab_pelvis',
 'mat_leg_pull_front': 'estab_lumbar ext_cadera protr_escapula', 'mat_open_leg_rocker': 'flex_tronco estab_lumbar', 'mat_push_up': 'flex_tronco ext_codo estab_lumbar',
 'mat_scissors': 'flex_cadera ext_cadera flex_tronco', 'ref_bridging': 'ext_cadera ext_rodilla', 'ref_hundred': 'flex_tronco ext_hombro estab_lumbar',
 'ref_short_box_round': 'flex_tronco ext_tronco', 'ref_short_box_flat': 'ext_cadera estab_lumbar', 'ref_knee_stretch': 'ext_cadera estab_lumbar protr_escapula',
 'ref_rowing': 'ext_hombro retr_escapula ext_tronco', 'ref_mermaid': 'incl_tronco abd_hombro', 'ref_scooter': 'ext_cadera ext_rodilla estab_pelvis',
 'ref_arms_supine': 'ext_hombro add_hombro depr_escapula', 'cad_roll_down': 'flex_tronco', 'cad_leg_springs': 'ext_cadera add_cadera estab_lumbar',
 'cad_side_leg_springs': 'add_cadera abd_cadera estab_lateral', 'cad_swan': 'ext_tronco flex_hombro', 'cad_cat_stretch': 'flex_tronco ext_tronco protr_escapula',
 'cad_arm_springs': 'ext_hombro add_hombro estab_lumbar', 'cad_chest_expansion': 'ext_hombro retr_escapula rot_cervical', 'cad_teaser': 'flex_tronco flex_cadera',
 'cad_breathing': 'flex_cadera flex_tronco estab_lumbar', 'cad_tower': 'flex_tronco ext_rodilla', 'chair_mermaid': 'incl_tronco add_hombro',
 'chair_standing_pump': 'ext_cadera ext_rodilla estab_pelvis', 'chair_triceps_press': 'ext_codo depr_escapula', 'chair_spine_stretch': 'flex_tronco protr_escapula',
 'bar_swan_dive': 'ext_tronco ext_cadera', 'bar_side_sit_ups': 'incl_tronco', 'bar_grasshopper': 'ext_cadera flex_rodilla ext_tronco',
 'sc_leg_circles': 'circ_cadera add_cadera estab_lumbar', 'sc_apertura': 'ext_tronco abd_hombro', 'sc_teaser': 'flex_tronco flex_cadera',
 'mat_side_kick_kneeling': 'flex_cadera ext_cadera estab_lateral', 'mat_breast_stroke': 'ext_tronco ext_hombro retr_escapula', 'acc_puente_aro': 'ext_cadera add_cadera',
 'acc_foam_toracico': 'ext_tronco', 'ref_short_spine': 'flex_tronco flex_cadera ext_rodilla', 'ref_semi_circle': 'ext_tronco ext_rodilla',
 'ref_stomach_massage': 'ext_rodilla ext_cadera flex_plantar', 'ref_tendon_stretch': 'flex_cadera flex_tronco protr_escapula', 'cad_monkey': 'flex_tronco ext_rodilla',
 'chair_spine_twist': 'rot_tronco', 'chair_pull_up': 'flex_cadera flex_tronco protr_escapula', 'chair_hamstring3': 'flex_cadera estab_lumbar',
}
FAM = {
 'gravedad': [e['id'] for e in d['ejercicios'] if e['equipo'] == 'mat' and not e['id'].startswith('acc_')],
 'carro_empuje': ['ref_footwork', 'ref_bridging', 'ref_stomach_massage', 'ref_semi_circle'],
 'carro_inestable': ['ref_long_stretch', 'ref_elephant', 'ref_knee_stretch', 'ref_scooter', 'ref_tendon_stretch'],
 'correas': ['ref_feet_in_straps', 'ref_pulling_straps', 'ref_rowing', 'ref_arms_supine', 'ref_hundred', 'ref_short_spine'],
 'caja': ['ref_short_box_round', 'ref_short_box_flat', 'ref_mermaid'],
 'pedal': ['chair_seated_pumping', 'chair_standing_pump', 'chair_triceps_press', 'chair_spine_stretch', 'chair_mermaid', 'chair_spine_twist', 'chair_hamstring3'],
 'pedal_asiste': ['chair_going_up_front', 'chair_swan_front', 'chair_pull_up'],
 'barra_asiste': ['cad_roll_down', 'cad_swan', 'cad_teaser', 'cad_cat_stretch'],
 'barra_resiste': ['cad_breathing', 'cad_tower', 'cad_monkey'],
 'muelles_colgados': ['cad_leg_springs', 'cad_side_leg_springs', 'cad_arm_springs', 'cad_chest_expansion'],
 'barril': ['bar_swan_dive', 'bar_side_sit_ups', 'bar_grasshopper', 'sc_leg_circles', 'sc_apertura', 'sc_teaser'],
 'aro': ['acc_puente_aro'], 'rulo': ['acc_foam_toracico'],
}
fam_de = {i: f for f, ids in FAM.items() for i in ids}
for e in d['ejercicios']:
    assert e['id'] in MOV, e['id']
    assert e['id'] in fam_de, ('familia', e['id'])
    e['movimientos'] = MOV[e['id']].split()
    e['fisica'] = fam_de[e['id']]
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
codes = sorted({c for v in MOV.values() for c in v.split()})
print(len(d['ejercicios']), 'ok ·', ' '.join(codes))
