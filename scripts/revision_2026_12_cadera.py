"""Revisión mensual del 14/12/2026 (aprobada por Andoni el 14/12/2026). Re-ejecutable.

Flexión de cadera de más de 90° sin marcar: con prótesis de cadera por abordaje posterior y con
choque femoroacetabular, el motor dejaba pasar inversiones, Elephant, estiramientos de isquios y
Roll Up (y sustituía Knee Stretch por Elephant y Short Spine por Control Balance).

1. Tag flexion_cadera_profunda en los ejercicios que llevan la cadera por encima de 90°:
   inversiones (piernas por encima de la cabeza), Elephant y Washer Woman (pica), estiramientos de
   isquios, Single Straight Leg (pierna hacia la cara), Neck Pull y Roll Up (el tronco llega a los pies).
2. Variantes que se quedan en 90° o menos: Roll Up parcial o half roll back (se rueda hacia atrás
   desde sentado), isquios con la pierna solo hasta la vertical, Hamstring Stretch 3 solo hasta el
   tronco horizontal.
3. Sustituciones explícitas en las dos patologías y precaución para la flexión de columna sentado.
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}
T = 'flexion_cadera_profunda'


def tag(ex_id, t):
    if t not in E[ex_id]['tags']: E[ex_id]['tags'].append(t)


def variante(ex_id, v):
    vs = E[ex_id].setdefault('variantes', [])
    if not any(x['id'] == v['id'] for x in vs): vs.append(v)


# 1 · Tags
PROFUNDA = [
    # inversiones
    'mat_corkscrew', 'mat_jackknife', 'mat_control_balance', 'mat_boomerang', 'mat_bicycle', 'sc_bicycle',
    'ref_long_spine', 'cad_short_spine',
    # pica y bisagra completa
    'ref_elephant', 'chair_washer_woman', 'chair_hamstring3',
    # pierna hacia la cara
    'cad_hamstring_spring', 'mat_single_straight_leg',
    # el tronco llega hacia los pies
    'mat_neck_pull', 'mat_roll_up', 'cad_roll_up_bar', 'sc_roll_up', 'acc_banda_roll_up', 'acc_aro_roll_up',
]
for i in PROFUNDA:
    tag(i, T)

# 2 · Variantes que se quedan en 90°
for v in E['mat_roll_up']['variantes']:
    if v['id'] in ('roll_down_asistido', 'half_roll_back') and T not in v['elimina_tags']:
        v['elimina_tags'].append(T)
variante('cad_hamstring_spring', {'id': 'isquios_muelle_90', 'descripcion': 'Pierna solo hasta la vertical (90°): se estira extendiendo la rodilla, no subiendo más la pierna',
                                  'elimina_tags': [T]})
variante('chair_hamstring3', {'id': 'hamstring3_90', 'descripcion': 'Bisagra solo hasta el tronco horizontal (cadera a 90°), manos en el asiento',
                              'elimina_tags': [T]})

# 3 · Sustituciones y precaución sentado
SUST = {
    'ref_elephant': 'chair_kneeling_plank',      # plancha con rodillas: escápulas y centro con la cadera extendida
    'ref_knee_stretch': 'fund_hover',            # cuadrupedia hover: misma estabilidad de tronco con la cadera a 90°
    'mat_single_straight_leg': 'mat_toe_taps',   # piernas desde mesa (90°)
    'cad_roll_up_bar': 'cad_roll_back',          # rodar hacia atrás desde sentado
    'sc_roll_up': 'cad_roll_back',
    'acc_banda_roll_up': 'cad_roll_back',
    'acc_aro_roll_up': 'cad_roll_back',
    'mat_neck_pull': 'cad_roll_back',
}
PREC = {'tags': ['flexion_espinal'],
        'modificacion': 'Sentado: redondear la columna sin llevar el tronco por delante de la vertical de la pelvis (sentado alto, sobre cojín o cuña)'}
for pid in ('protesis_cadera', 'choque_femoroacetabular'):
    p = P[pid]
    s = p.setdefault('sustituciones', {})
    for ex_id, por in SUST.items():
        assert ex_id in E and por in E, (ex_id, por)
        assert not (set(E[por]['tags']) & set(p['excluir']['tags'])), (pid, por)
        s.setdefault(ex_id, {'por': por, 'tipo': 'ejercicio'})
    if not any(pr['modificacion'] == PREC['modificacion'] for pr in p['precaucion']):
        p['precaucion'].append(dict(PREC))

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('revisión 14/12/2026 · cadera >90°:', len(PROFUNDA), 'ejercicios marcados')
