"""Presión en la familia Teaser y sustitutos en suelo pélvico (pendiente de la revisión del 21/12/2026;
Andoni pidió terminarlo el 22/12/2026). Re-ejecutable.

1. El Teaser de suelo ya llevaba presion_intraabdominal_alta; el Teaser prep, el del Cadillac, el del Spine
   Corrector y el Boomerang son el mismo gesto (tronco flexionado y las dos piernas largas en el aire) y no la
   llevaban. Los que alternan una pierna (Single Leg Stretch, tijeras) se quedan como estaban.
   Tampoco llevaban cabeza_elevada los seis que suben el tronco a la V con la cabeza en el aire (sí la llevaban el
   Teaser III, el de una pierna y el preparatorio del Reformer): en hernia cervical y latigazo el motor los dejaba
   pasar e incluso los proponía como alternativa.
2. Suelo pélvico: lo excluido por presión no pasa a otra flexión cargada, a una inversión ni a rodar, sino a trabajo
   en neutro o en apoyo parcial del mismo aparato siempre que lo hay. Incluye los tres Pike, que se quedaban sin
   alternativa. Sustituye a las del Reformer de scripts/revision_2026_12_presion.py (Hundred preparatorio con la
   cabeza elevada → Dead bug con correas).
3. Los sustitutos generales se recalculan con la regla de siempre (scripts/sustitutos_patron.py), solo en los
   ejercicios cuya lista ya no la cumple tras los cambios de tags del 21 y el 22/12/2026.

Uso (después de revision_2026_12_posparto.py): python3 scripts/revision_2026_12_teaser.py src/data/pilatesbio-data.json
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sustitutos_patron import RIESGO, sustitutos_de  # noqa: E402

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}
T = 'presion_intraabdominal_alta'

# 1 · Familia Teaser
TEASER = ('mat_teaser_prep', 'cad_teaser', 'sc_teaser', 'mat_boomerang')
for i in TEASER:
    if T not in E[i]['tags']: E[i]['tags'].append(T)
CABEZA = ('mat_teaser_prep', 'mat_teaser', 'mat_teaser2', 'cad_teaser', 'sc_teaser', 'ref_teaser_straps')
for i in CABEZA:
    if 'cabeza_elevada' not in E[i]['tags']: E[i]['tags'].append('cabeza_elevada')

# 2 · Suelo pélvico
SP = P['suelo_pelvico'].setdefault('sustituciones', {})
MAPA = {
    'mat_hundred': 'mat_toe_taps', 'mat_double_leg_stretch': 'mat_toe_taps', 'mat_double_straight_leg': 'mat_toe_taps',
    'mat_teaser_prep': 'mat_toe_taps', 'mat_teaser': 'fund_dead_bug', 'mat_teaser2': 'fund_dead_bug', 'mat_teaser3': 'fund_dead_bug',
    'mat_boomerang': 'mat_toe_taps', 'mat_jackknife': 'mat_shoulder_bridge',
    'acc_banda_dls': 'mat_toe_taps', 'acc_pesas_hundred': 'mat_toe_taps', 'acc_pelota_leg_lowers': 'mat_toe_taps',
    'acc_fitball_pase': 'acc_fitball_dead_bug', 'acc_fitball_pike': 'fund_hover', 'acc_rulo_pike': 'fund_hover',
    'ref_hundred': 'ref_dead_bug_straps', 'ref_coordination': 'ref_dead_bug_straps', 'ref_backstroke': 'ref_dead_bug_straps',
    'ref_teaser_straps': 'ref_dead_bug_straps', 'ref_overhead': 'ref_pelvic_curl', 'ref_tendon_stretch': 'ref_elephant',
    'ref_horseback': 'ref_short_box_flat', 'ref_pike': 'ref_knee_stretch_flat',
    'cad_teaser': 'cad_tower_prep', 'cad_long_spine_springs': 'cad_tower_prep',
    'chair_pull_up': 'chair_kneeling_plank',
    'sc_hundred': 'sc_toe_taps', 'sc_double_leg_stretch': 'sc_toe_taps', 'sc_teaser': 'sc_toe_taps', 'bar_horseback': 'sc_toe_taps',
}
MALOS = {'flexion_espinal_cargada', 'inversion', 'rodar_columna', 'palanca_larga_piernas'} | set(P['suelo_pelvico']['excluir']['tags'])
for a, b in MAPA.items():
    assert not MALOS & set(E[b]['tags']), (a, b, MALOS & set(E[b]['tags']))
    SP[a] = {'por': b, 'tipo': 'ejercicio'}

# 3 · Sustitutos generales que ya no cumplen «menos factores de riesgo que el original»
cambios = []
for e in d['ejercicios']:
    ra = set(e['tags']) & RIESGO
    mal = [s for s in e.get('sustitutos', []) if not (len(set(E[s]['tags']) & RIESGO) < len(ra) or (not ra and not set(E[s]['tags']) & RIESGO))]
    if mal:
        antes = e['sustitutos']; e['sustitutos'] = sustitutos_de(e, d['ejercicios'])
        cambios.append(f"  {e['id']}: {antes} -> {e['sustitutos']}")

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('Teaser:', len(TEASER), 'con presión alta y', len(CABEZA), 'con cabeza elevada · suelo pélvico:', len(SP), 'sustituciones · sustitutos recalculados:', len(cambios))
print('\n'.join(cambios))
