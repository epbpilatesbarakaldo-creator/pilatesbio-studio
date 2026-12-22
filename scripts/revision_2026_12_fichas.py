"""Datos que faltaban, vistos en la segunda lectura de las fichas de sala (22/12/2026). Re-ejecutable.

Antes de publicar las fichas, otra lectura independiente de las 46 encontró alternativas que cargaban lo que se quería
evitar porque al ejercicio propuesto le faltaba una etiqueta (el motor decide por etiquetas) o porque la variante
prometía algo que no se puede hacer. Cada punto está comprobado con los pasos del ejercicio, con el manual de suelo del
estudio o con un ejercicio hermano que sí llevaba la etiqueta. Las alternativas en sí se fijan en
scripts/revision_2026_12_alternativas.py.

1. Etiquetas:
   - overhead: el brazo pasa de 90° en Superman, las Mermaid y otros con «alarga los brazos» (Dead bug sí la llevaba).
   - cabeza_elevada: el equilibrio en C sin rodar se hace «mirando al ombligo» (manual, pág. 21), que es flexión cervical
     sostenida; pasaba en hernia cervical y latigazo.
   - flexion_espinal_cargada: los dos roll back del Cadillac, igual que el roll back con correas del Reformer.
   - presion_intraabdominal_alta: Short Box con la espalda plana, igual que el mismo ejercicio en el Ladder Barrel.
   - flexion_cadera_profunda: el frog en correas o muelles recoge las rodillas algo por encima de 90° (100°, aproximado).
     El Side Kick del Spine Corrector es el mismo gesto que el de suelo (110°).
   - extension_cadera_final: la pierna pasa por detrás de la línea del cuerpo (Side Kick y extensiones de cadera de pie o
     de rodillas); pasaban en prótesis de cadera por vía anterior.
   - flexion_rodilla_profunda_carga: los tres Thigh Stretch (al inclinarse atrás de rodillas, la rodilla pasa de 90° con el
     peso del cuerpo colgando del cuádriceps) y la Rest Position (sentado sobre los talones); pasaban en femoropatelar y
     menisco.
   Y un dato nuevo, `biomecanica.espalda_sobre_arco`: tumbarse con la espalda sobre el arco del Spine Corrector extiende la
   columna aunque el gesto sea otro (Toe taps, Hundred, Roll up). El motor lo trata como una extensión: fuera en estenosis,
   espondilolistesis y las primeras semanas de posparto, y con la precaución de las demás. No es una etiqueta para no
   cambiar el patrón de columna de esos ejercicios en las escaleras ni en los sustitutos.
2. Variantes:
   - Leg Pull Front: «sobre rodillas o antebrazos» quitaba la presión y la carga, y en antebrazos es la plancha entera.
   - Saw sin flexionar: sentado en alto o con las rodillas dobladas (manual, pág. 44); así tampoco hay flexión.
   - Leg Springs y Feet in Straps: círculos sin cruzar y frog sin pasar de 90°.
   - Side Kick: sin llevar la pierna atrás.
   - Footwork sentado en la Silla: fuera el «rango corto ≤60°». Con los pies en el pedal y sentado, la rodilla no baja
     de unos 60° ni con el pedal abajo: la variante no se puede hacer.
3. Los sustitutos generales se recalculan con la regla de siempre (scripts/sustitutos_patron.py) solo donde el que había
   cambia ahora la dirección de la columna o suma más factores de riesgo que el ejercicio original.

Uso (después de revision_2026_12_teaser.py): python3 scripts/revision_2026_12_fichas.py src/data/pilatesbio-data.json
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sustitutos_patron import RIESGO, compatible, sustitutos_de  # noqa: E402

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
E = {e['id']: e for e in d['ejercicios']}

# 1 · Etiquetas
TAGS = {
    'overhead': 'fund_superman mat_mermaid ref_mermaid chair_mermaid mat_double_leg_stretch sc_double_leg_stretch mat_teaser3 '
                'cad_supine_arm_circles acc_banda_dead_bug acc_fitball_dead_bug acc_fitball_pase',
    'flexion_espinal_cargada': 'cad_roll_down cad_roll_back',
    'presion_intraabdominal_alta': 'ref_short_box_flat',
    'flexion_cadera_profunda': 'ref_feet_in_straps cad_leg_springs sc_side_kick',
    'extension_cadera_final': 'mat_side_kick sc_side_kick mat_side_kick_kneeling mat_side_kick_pedaleo mat_side_scissors mat_side_hot_potato '
                              'mat_grand_rond cad_standing_hip_ext ref_kneeling_hip_ext acc_banda_ext_cadera_pie',
    'flexion_rodilla_profunda_carga': 'mat_thigh_stretch ref_thigh_stretch cad_thigh_stretch mat_rest_position',
}
puestas = 0
for tag, ids in TAGS.items():
    assert tag in d['vocabulario_tags'], tag
    for i in ids.split():
        if tag not in E[i]['tags']: E[i]['tags'].append(tag); puestas += 1
for i, grados in (('ref_feet_in_straps', 100), ('cad_leg_springs', 100), ('sc_side_kick', 110)):
    E[i]['biomecanica']['flexion_cadera_max_deg'] = grados
for i in 'sc_toe_taps sc_hundred sc_roll_up sc_single_leg_stretch sc_criss_cross sc_double_leg_stretch sc_chest_lift sc_teaser'.split():
    E[i]['biomecanica']['espalda_sobre_arco'] = True


# 2 · Variantes
def variante(ex_id, v):
    vs = E[ex_id].setdefault('variantes', [])
    for k, x in enumerate(vs):
        if x['id'] == v['id']: vs[k] = v; return
    vs.append(v)


variante('mat_leg_pull_front', {'id': 'leg_pull_rodillas', 'descripcion': 'Plancha con las rodillas apoyadas',
                                'elimina_tags': ['apoyo_manos_carga_alta', 'presion_intraabdominal_alta'],
                                'anade_tags': ['apoyo_manos_carga_parcial', 'rodillas_apoyo']})
variante('mat_saw', {'id': 'saw_axial', 'descripcion': 'Sentado en alto o con las rodillas dobladas, solo rotación con elongación axial, sin flexionar',
                     'elimina_tags': ['flexion_rotacion', 'flexion_espinal'], 'anade_tags': ['rotacion_espinal']})
variante('mat_rolling_ball', {'id': 'rolling_equilibrio', 'descripcion': 'Mantener el equilibrio sin rodar', 'elimina_tags': ['rodar_columna'],
                              'anade_tags': ['cabeza_elevada']})
SIN_CRUZAR = {'descripcion': 'Frog sin pasar de 90° de cadera y círculos pequeños sin cruzar la línea media',
              'elimina_tags': ['aduccion_cadera', 'flexion_cadera_profunda'], 'parametros': {'flexion_cadera_max_deg': 90}}
variante('cad_leg_springs', {'id': 'leg_springs_sin_cruzar', **SIN_CRUZAR})
variante('ref_feet_in_straps', {'id': 'feet_straps_sin_cruzar', **SIN_CRUZAR})
for i in ('mat_side_kick', 'sc_side_kick'):
    variante(i, {'id': i + '_sin_atras', 'descripcion': 'Solo adelante: la pierna vuelve a la línea del cuerpo, sin ir atrás', 'elimina_tags': ['extension_cadera_final']})
for i in ('chair_seated_pumping', 'chair_footwork_heels', 'chair_footwork_v'):
    E[i]['variantes'] = [v for v in E[i].get('variantes', []) if v['id'] != i + '_rango_corto']

# 3 · Sustitutos generales
cambios = []
riesgo = lambda e: len(set(e['tags']) & RIESGO)
for e in d['ejercicios']:
    if any(not compatible(e, E[s]) or riesgo(E[s]) > riesgo(e) for s in e.get('sustitutos', [])):
        antes = e['sustitutos']; e['sustitutos'] = sustitutos_de(e, d['ejercicios'])
        cambios.append(f"  {e['id']}: {antes} -> {e['sustitutos']}")

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('etiquetas añadidas:', puestas, '· sustitutos recalculados:', len(cambios))
print('\n'.join(cambios))
