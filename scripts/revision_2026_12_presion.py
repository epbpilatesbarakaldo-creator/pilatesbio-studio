"""Correcciones de la revisión mensual del 21/12/2026 (aprobadas por Andoni el 21/12/2026). Re-ejecutable.

1. Presión intraabdominal alta: el Hundred en Spine Corrector y los ejercicios de dos piernas largas con
   cabeza elevada (Double Leg Stretch de suelo, corrector y banda, Coordination y Backstroke) cargan la
   presión igual o más que el Hundred, que ya la tenía. Sin el tag, con suelo pélvico el motor daba el
   Hundred en Spine Corrector como seguro y cambiaba el Hundred del Reformer por el Double Leg Stretch.
   Además, en suelo pélvico estos ejercicios se sustituyen por trabajo de centro en neutro (Toe taps, Hundred
   preparatorio en mesa) en lugar de por otra flexión cargada.
2. Short Spine (Reformer) en embarazo: el sustituto era un estiramiento de isquios en la Silla (otro patrón);
   pasa a Pelvic curl en el Reformer (articula la columna sin inversión).
3. Nombre repetido «Pelvic curl con pies en la barra» en Reformer y Cadillac: se nombra el aparato.

Uso: python3 scripts/revision_2026_12_presion.py src/data/pilatesbio-data.json
"""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}

# 1 · presión intraabdominal alta
for i in ('sc_hundred', 'mat_double_leg_stretch', 'sc_double_leg_stretch', 'acc_banda_dls', 'ref_coordination', 'ref_backstroke'):
    if 'presion_intraabdominal_alta' not in E[i]['tags']:
        E[i]['tags'].append('presion_intraabdominal_alta')

# 1b · Suelo pélvico: sin sustitución propia, el motor saltaba de un Hundred a un Teaser, Criss Cross o Roll up
# (otra flexión cargada). Se sustituyen por trabajo de centro en neutro y con la exhalación en el esfuerzo.
SP = P['suelo_pelvico'].setdefault('sustituciones', {})
for i, por in (('mat_hundred', 'mat_toe_taps'), ('mat_double_leg_stretch', 'mat_toe_taps'), ('acc_banda_dls', 'mat_toe_taps'),
               ('acc_pesas_hundred', 'mat_toe_taps'), ('sc_hundred', 'sc_toe_taps'), ('sc_double_leg_stretch', 'sc_toe_taps'),
               ('ref_hundred', 'ref_hundred_prep'), ('ref_coordination', 'ref_hundred_prep'), ('ref_backstroke', 'ref_hundred_prep')):
    SP[i] = {'por': por, 'tipo': 'ejercicio'}

# 2 · Short Spine en embarazo
P['embarazo'].setdefault('sustituciones', {})['ref_short_spine'] = {'por': 'ref_pelvic_curl', 'tipo': 'ejercicio'}

# 3 · nombres
E['ref_pelvic_curl']['nombre'] = 'Pelvic curl con pies en la barra del Reformer'
E['cad_pelvic_curl_bar']['nombre'] = 'Pelvic curl con pies en la barra del Cadillac'

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok')
