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

# 8 · Prótesis de cadera según el abordaje (propuesta 2 aprobada el 07/12/2026)
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}
P = {p['id']: p for p in d['patologias']}
d['vocabulario_tags']['extension_cadera_final'] = 'Extensión de cadera por detrás de la línea del cuerpo (zancadas, splits y estiramientos de psoas)'
for i in ('ref_lunge', 'ref_front_splits', 'ref_reverse_lunge', 'ref_arabesque', 'ref_hip_flexor_kneeling', 'chair_lunge_pedal',
          'bar_hip_flexor_stretch', 'sc_hip_flexor_stretch', 'mat_lunge_static', 'mat_hip_flexor_kneeling', 'acc_rulo_psoas', 'ref_scooter'):
    tag(i, 'extension_cadera_final')

post = P['protesis_cadera']
post['nombre'] = 'Prótesis de cadera (abordaje posterior)'
post['perfil'] = ('Precauciones del abordaje posterior: flexión de más de 90°, aducción y rotación interna. Seguir siempre lo que indique el cirujano: '
                  'si no pone restricciones (la evidencia no muestra más luxaciones sin ellas), trabajar como artrosis de cadera con carga progresiva')
for a in ('protesis de cadera posterior', 'abordaje posterior'):
    if a not in post['alias']: post['alias'].append(a)

if 'protesis_cadera_anterior' not in P:
    ant = {
        'id': 'protesis_cadera_anterior',
        'nombre': 'Prótesis de cadera (abordaje anterior)',
        'region': 'Cadera',
        'perfil': ('Precauciones del abordaje anterior: extensión de cadera por detrás del cuerpo combinada con rotación externa. Seguir siempre lo que indique '
                   'el cirujano: si no pone restricciones, trabajar como artrosis de cadera con carga progresiva'),
        'banderas_rojas': ['Dolor brusco o sensación de luxación', 'Signos de infección o trombosis', 'Hormigueo en la cara anterior del muslo que no mejora'],
        'excluir': {'tags': ['extension_cadera_final', 'impacto'],
                    'motivo': ('Riesgo de luxación anterior con la extensión de cadera por detrás del cuerpo y rotación externa (zancadas, splits, estiramientos de psoas) '
                               'en las primeras semanas o mientras el cirujano lo indique; las actividades de impacto se desaconsejan para proteger el implante')},
        'precaucion': [
            {'tags': ['monopodal_carga'], 'modificacion': 'Con apoyo'},
            {'tags': ['prono'], 'modificacion': 'Sin rotación externa de la pierna operada al extender la cadera'},
            {'tags': ['rodar_columna'], 'modificacion': 'Evitar (manual del estudio)'},
        ],
        'limites': {'dolor_max_eva': 3},
        'sustituciones': {},
        'priorizar': ['gluteo_medio', 'cadena_cerrada_mmii', 'control_neutro'],
        'progresion': 'Respetar las precauciones del cirujano → fuerza de glúteo y cuádriceps → extensión de cadera hasta la línea del cuerpo → equilibrio',
        'alias': ['protesis de cadera anterior', 'abordaje anterior', 'artroplastia de cadera anterior'],
    }
    i = d['patologias'].index(post)
    d['patologias'].insert(i + 1, ant)

# En el abordaje anterior, los estiramientos de psoas se cambian por un puente (extensión hasta la línea del cuerpo)
# y las zancadas por sentadilla en pared (misma cadena cerrada sin llevar la cadera por detrás).
s = P['protesis_cadera_anterior']['sustituciones']
for i in ('ref_lunge', 'ref_hip_flexor_kneeling', 'bar_hip_flexor_stretch', 'sc_hip_flexor_stretch', 'mat_hip_flexor_kneeling', 'acc_rulo_psoas', 'ref_arabesque', 'ref_scooter'):
    s.setdefault(i, {'por': 'mat_shoulder_bridge', 'tipo': 'ejercicio'})
for i in ('ref_front_splits', 'ref_reverse_lunge', 'chair_lunge_pedal', 'mat_lunge_static'):
    s.setdefault(i, {'por': 'fund_sentadilla_pared', 'tipo': 'ejercicio'})

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('prótesis de cadera según abordaje: OK')
