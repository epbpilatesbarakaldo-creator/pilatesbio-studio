"""Revisión mensual del 14/12/2026 · propuesta 2 (aprobada por Andoni el 14/12/2026). Re-ejecutable.

Límite de flexión de cadera por ángulo, igual que el de rodilla en carga:
- biomecanica.flexion_cadera_max_deg: flexión de cadera máxima APROXIMADA que alcanza el ejercicio
  (por familia de gesto y posición; no es una medición). Solo en los ejercicios donde la cadera se
  flexiona de verdad: gesto de flexión de cadera, sentado, sobre el sacro, cuadrupedia, piernas en
  mesa, sentadilla o el tag flexion_cadera_profunda.
- limites.flexion_cadera_max_deg = 90 en prótesis de cadera posterior y choque femoroacetabular.
- Las variantes que quitan flexion_cadera_profunda fijan el parámetro en 90°.
- tests/tags.test.ts exige que el tag y el ángulo digan lo mismo (>90° ⇔ tag).

Al repasar los ejercicios con este criterio salieron 13 más sin el tag (rodilla al pecho, tijeras que
pasan de la vertical, Hip Twist sobre el sacro, Push Up, que baja rodando hasta el suelo, y subir al asiento de la Silla).
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}
T = 'flexion_cadera_profunda'
K = 'flexion_cadera_max_deg'


def tag(ex_id, t):
    if t not in E[ex_id]['tags']: E[ex_id]['tags'].append(t)


def variante(ex_id, v):
    vs = E[ex_id].setdefault('variantes', [])
    if not any(x['id'] == v['id'] for x in vs): vs.append(v)


# 1 · Tags que faltaban
for i in ('mat_criss_cross', 'sc_single_leg_stretch', 'acc_rulo_sls', 'acc_banda_dls', 'ref_backstroke',  # rodilla al pecho
          'ref_straps_scissors', 'cad_scissors_springs', 'acc_aro_tijeras',                              # tijeras: una pierna pasa la vertical
          'mat_hip_twist',                                                                               # sobre el sacro con piernas arriba
          'mat_push_up',                                                                                 # baja rodando hasta el suelo
          'chair_going_up_front', 'chair_going_up_side', 'chair_mountain_climb'):                         # subir al asiento alto: rodilla a 100°
    tag(i, T)
for i in ('ref_straps_scissors', 'cad_scissors_springs', 'acc_aro_tijeras'):
    variante(i, {'id': i + '_90', 'descripcion': 'Ninguna pierna pasa de la vertical (90°)', 'elimina_tags': [T]})
for v in E['mat_push_up']['variantes']:
    if v['id'] == 'push_up_rodillas' and T not in v['elimina_tags']: v['elimina_tags'].append(T)

# 2 · Ángulo aproximado por familia
INVERSION = 140          # piernas por encima de la cabeza
FAMILIA = {              # flexión profunda con un ángulo típico distinto de 120°
    'mat_rest_position': 130, 'mat_roll_down_pie': 130, 'mat_push_up': 130, 'chair_washer_woman': 130,
    'mat_side_kick': 110, 'mat_side_kick_pedaleo': 110, 'mat_teaser': 110, 'mat_teaser2': 110, 'mat_teaser3': 110,
    'mat_hip_twist': 100,
}


def angulo(e):
    t, m, pos = set(e['tags']), set(e.get('movimientos', [])), e.get('posicion')
    b = e.get('biomecanica') or {}
    if T in t:
        if 'inversion' in t: return INVERSION
        return FAMILIA.get(e['id'], 120)
    rod = max(b.get('flexion_rodilla_deg') or 0, b.get('flexion_rodilla_inicial_deg') or 0)
    if pos in ('de_pie', 'de_pie_unipodal') and 'cadena_cerrada_mmii' in t and rod:
        return rod                                # en sentadilla y zancada la cadera acompaña a la rodilla
    if pos in ('sentado', 'sentado_sacro', 'cuadrupedia'): return 90
    if 'flex_cadera' in m: return 90               # pierna hasta la vertical, mesa o patada al frente controlada
    if pos == 'supino' and rod >= 60: return 90    # footwork y puentes con los pies en la barra
    return None                                   # la cadera apenas se flexiona: no hace falta ángulo


n = 0
for e in d['ejercicios']:
    a = angulo(e)
    b = e.setdefault('biomecanica', {'simulador': None})
    if a is None: b.pop(K, None)
    else: b[K] = a; n += 1
    for v in e.get('variantes', []):
        if T in v.get('elimina_tags', []):
            v.setdefault('parametros', {})[K] = 90

# 3 · Límites de las patologías de cadera
for pid in ('protesis_cadera', 'choque_femoroacetabular'):
    P[pid].setdefault('limites', {})[K] = 90

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('revisión 14/12/2026 · ángulo de cadera en', n, 'ejercicios')
