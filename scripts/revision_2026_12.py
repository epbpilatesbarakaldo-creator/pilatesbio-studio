"""Correcciones de la revisión mensual de diciembre de 2026 (aprobadas por Andoni el 07/12/2026). Re-ejecutable.

1. Side Kick: la patada adelante pasa de 90° de flexión de cadera → tag flexion_cadera_profunda
   y variante «hasta 90°» para que el motor lo adapte en prótesis de cadera y choque femoroacetabular.
2. Leg springs en supino (frog y círculos): los círculos cruzan la línea media → tag aduccion_cadera
   (igual que Feet in Straps y Círculos con muelles) y variante sin cruzar la línea media.
3. Footwork: los Footwork de rodilla en carga sin variante de rango corto la reciben (flexión ≤60°),
   como ya tenía el Footwork base, para que no se excluyan sin alternativa en el dolor femoropatelar.
4. Rest Position no es un sustituto: sustituciones por patología hacia ejercicios con trabajo real.
5. Neck Pull en osteoporosis → Y en prono (columna neutra, extensores torácicos).
6. Short spine en Cadillac con hernia lumbar → Puente con pies en la barra (no otra flexión).
7. Textos clínicos sin respaldo: «Isométricos primero» y «el disco queda en descompresión».
"""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}


def tag(ex_id, t):
    if t not in E[ex_id]['tags']: E[ex_id]['tags'].append(t)


def variante(ex_id, v):
    vs = E[ex_id].setdefault('variantes', [])
    if not any(x['id'] == v['id'] for x in vs): vs.append(v)


# 1 · Side Kick
for i in ('mat_side_kick', 'mat_side_kick_pedaleo'):
    tag(i, 'flexion_cadera_profunda')
    variante(i, {'id': i + '_90', 'descripcion': 'Patada adelante solo hasta 90° de flexión de cadera',
                 'elimina_tags': ['flexion_cadera_profunda']})

# 2 · Leg springs (frog y círculos)
tag('cad_leg_springs', 'aduccion_cadera')
variante('cad_leg_springs', {'id': 'leg_springs_sin_cruzar', 'descripcion': 'Círculos sin cruzar la línea media',
                             'elimina_tags': ['aduccion_cadera']})

# 3 · Footwork en rango corto
for e in d['ejercicios']:
    if 'footwork' not in e['nombre'].lower() or 'cadena_cerrada_mmii' not in e['tags']: continue
    if any('rango' in v['id'] or 'tope' in v['descripcion'].lower() for v in e.get('variantes', [])): continue
    b = e.get('biomecanica') or {}
    if e['equipo'] == 'silla':
        variante(e['id'], {'id': e['id'] + '_rango_corto', 'descripcion': 'Rango corto: el pedal no sube del todo (flexión de rodilla ≤60°)',
                           'parametros': {'flexion_rodilla_deg': 60}})
    else:
        clave = 'flexion_rodilla_inicial_deg' if 'flexion_rodilla_inicial_deg' in b else 'flexion_rodilla_deg'
        variante(e['id'], {'id': e['id'] + '_rango_corto', 'descripcion': 'Tope alto: flexión inicial ≤60°', 'parametros': {clave: 60}})


# 4 · Sustituciones por patología en lugar de Rest Position (y 5, 6)
def apto(ex_id, pid):
    return not (set(E[ex_id]['tags']) & set(P[pid]['excluir']['tags']))


CANDIDATOS = ['mat_toe_taps', 'fund_dead_bug', 'mat_shoulder_bridge']
REST = {
    'hernia_lumbar': ['mat_seal', 'mat_boomerang'],
    'hernia_cervical': ['mat_boomerang'], 'artrosis_cervical': ['mat_boomerang'], 'latigazo': ['mat_boomerang'],
    'protrusion_prolapso': ['mat_roll_up', 'mat_rolling_ball', 'mat_teaser_prep', 'mat_seal', 'mat_boomerang'],
    'espondilolistesis': ['mat_boomerang'], 'espondilitis': ['mat_boomerang'], 'oncologico': ['mat_boomerang'],
    'embarazo': ['mat_teaser_prep', 'mat_seal', 'mat_boomerang'],
    'posparto': ['mat_roll_up', 'mat_rolling_ball', 'mat_teaser_prep', 'mat_seal', 'mat_boomerang'],
}
for pid, exs in REST.items():
    s = P[pid].setdefault('sustituciones', {})
    for ex_id in exs:
        assert ex_id in E, ex_id
        if ex_id in s: continue
        por = next(c for c in CANDIDATOS if apto(c, pid))
        s[ex_id] = {'por': por, 'tipo': 'ejercicio'}
P['osteoporosis']['sustituciones']['mat_neck_pull'] = {'por': 'mat_prone_y', 'tipo': 'ejercicio'}
P['hernia_lumbar']['sustituciones']['cad_short_spine'] = {'por': 'cad_bridge_bar', 'tipo': 'ejercicio'}

# 7 · Textos
CAMBIOS = {
    'Isométricos primero; dolor ≤3/10 y que no empeore al día siguiente':
        'Carga progresiva tolerable (isométricos solo si alivian); dolor ≤3/10 y que no empeore a las 24 h',
    'Isométricos primero si el tendón afectado es el de Aquiles':
        'Si es el tendón de Aquiles, carga lenta y progresiva de la flexión plantar; isométricos solo si alivian',
    'Rotar con elongación axial: el disco queda en descompresión y suele tolerarse sin dolor':
        'Rotar con elongación axial y rango corto; suele tolerarse si no reproduce síntomas',
}
n = 0
for p in d['patologias']:
    for pr in p['precaucion']:
        if pr['modificacion'] in CAMBIOS: pr['modificacion'] = CAMBIOS[pr['modificacion']]; n += 1

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('revisión dic 2026 aplicada · textos cambiados', n)
