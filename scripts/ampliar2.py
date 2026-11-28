"""Fase 3 completa: Barrel/Spine Corrector, accesorios, ejercicios pendientes y sustituciones cruzadas en todos los ejercicios."""
import json, sys, importlib.util

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))


def R(s):
    return [{'fase': 'inhala' if p.split(':', 1)[0].strip() == 'i' else 'exhala', 'accion': p.split(':', 1)[1].strip()} for p in s.split('|')]


def M(s):
    return [{'color': p.strip().split(' ')[1], 'n': int(p.strip().split(' ')[0])} for p in s.split('+')] if s else None


def E(id, nombre, eq, nivel, bloque, pos, dosis, resp, enfoque, tags, sim=None, muelles=None, variantes=None, claves=None, errores=None):
    e = {'id': id, 'nombre': nombre, 'equipo': eq, 'nivel': nivel, 'bloque': bloque, 'posicion': pos, 'dosis': dosis}
    if muelles:
        e['muelles'] = M(muelles)
    e.update({'respiracion': R(resp), 'enfoque': enfoque, 'tags': tags, 'biomecanica': sim or {'simulador': None},
              'variantes': variantes or [], 'claves': claves or [], 'errores': errores or []})
    return e


N = [
    # ---------- Barrel / Spine Corrector ----------
    E('bar_swan_dive', 'Swan en Ladder Barrel', 'barrel', 2, 'integracion', 'prono', '4 repeticiones',
      'i:extiende la columna alejándote del barril|e:vuelve alargando', ['extensores', 'extensores torácicos', 'glúteo mayor'],
      ['prono', 'extension_espinal', 'overhead'], claves=['Pies anclados en la escalera', 'Extensión repartida, no solo lumbar'], errores=['Bisagra lumbar']),
    E('bar_side_sit_ups', 'Side sit-ups en Ladder Barrel', 'barrel', 2, 'core', 'decubito_lateral', '5 por lado',
      'i:inclina sobre el barril|e:sube en inclinación lateral', ['oblicuos', 'cuadrado lumbar'], ['inclinacion_lateral', 'asimetrico'],
      claves=['Sin rotar el tronco'], errores=['Tirar del cuello']),
    E('bar_grasshopper', 'Grasshopper en Ladder Barrel', 'barrel', 3, 'fuerza', 'prono', '4 repeticiones',
      'i:extiende las caderas|e:flexiona y extiende las rodillas', ['glúteo mayor', 'isquiotibiales', 'extensores'],
      ['prono', 'extension_espinal', 'apoyo_manos_carga_parcial'], claves=['Pubis apoyado'], errores=['Hiperextensión lumbar']),
    E('sc_leg_circles', 'Serie de piernas en Spine Corrector', 'barrel', 1, 'fuerza', 'supino', '6 por sentido',
      'i:abre las piernas|e:círculo y cierra', ['aductores', 'flexores de cadera', 'transverso'], ['supino', 'palanca_larga_piernas', 'control_neutro'],
      sim={'simulador': 'palanca_piernas', 'angulo_cadera_deg': 60, 'flexion_rodilla_deg': 0},
      variantes=[{'id': 'sc_leg_rodillas', 'descripcion': 'Rodillas flexionadas', 'elimina_tags': ['palanca_larga_piernas']}],
      claves=['Sacro sobre el arco', 'Costillas cerradas'], errores=['Arquear la lumbar']),
    E('sc_apertura', 'Apertura torácica en Spine Corrector', 'barrel', 1, 'calentamiento', 'supino', '5 respiraciones',
      'i:abre las costillas sobre el arco|e:suelta los brazos hacia el suelo', ['movilidad torácica', 'respiración'],
      ['supino', 'extension_espinal', 'respiracion'], claves=['Arco bajo la zona dorsal, no lumbar'], errores=['Forzar el cuello']),
    E('sc_teaser', 'Teaser en Spine Corrector', 'barrel', 2, 'core', 'supino', '4 repeticiones',
      'e:sube a la V|i:baja articulando', ['recto abdominal', 'flexores de cadera'], ['supino', 'flexion_espinal_cargada', 'palanca_larga_piernas'],
      sim={'simulador': 'flexion_tronco'}, claves=['El arco asiste el inicio'], errores=['Impulsarse con los brazos']),
    # ---------- Mat con accesorios ----------
    E('mat_side_kick_kneeling', 'Side Kick de rodillas', 'mat', 2, 'fuerza', 'arrodillado', '6 por lado',
      'i:lleva la pierna delante|e:atrás', ['glúteo medio', 'oblicuos', 'serrato'],
      ['rodillas_apoyo', 'apoyo_manos_carga_parcial', 'gluteo_medio', 'asimetrico'], claves=['Hombro sobre la mano'], errores=['Hundirse en el hombro']),
    E('mat_breast_stroke', 'Breast Stroke', 'mat', 2, 'integracion', 'prono', '5 repeticiones',
      'i:brazos adelante y extiende|e:barre los brazos a las caderas y baja', ['extensores torácicos', 'trapecio inferior'],
      ['prono', 'extension_espinal', 'overhead', 'escapula_estabilidad'], claves=['Extensión torácica'], errores=['Elevar los hombros']),
    E('acc_puente_aro', 'Puente con aro entre rodillas', 'mat', 1, 'fuerza', 'supino', '8 repeticiones',
      'e:aprieta el aro y eleva la pelvis|i:baja', ['glúteo mayor', 'aductores', 'transverso'], ['supino', 'control_neutro', 'cadena_cerrada_mmii'],
      claves=['Presión constante del aro'], errores=['Hiperextender la lumbar']),
    E('acc_foam_toracico', 'Extensión torácica en foam roller', 'mat', 1, 'calentamiento', 'supino', '5 respiraciones',
      'i:abre el pecho sobre el rulo|e:vuelve', ['movilidad torácica', 'respiración'], ['supino', 'extension_espinal', 'respiracion'],
      claves=['Rulo bajo las escápulas', 'Manos en la nuca'], errores=['Extender la lumbar']),
    # ---------- Reformer ----------
    E('ref_short_spine', 'Short Spine', 'reformer', 3, 'integracion', 'supino', '4 repeticiones',
      'i:piernas al techo y sube la pelvis|e:articula de vuelta', ['movilidad segmentaria', 'isquiotibiales', 'transverso'],
      ['supino', 'inversion', 'flexion_espinal_cargada'], muelles='1 rojo + 1 azul', claves=['Peso en los hombros, nunca en el cuello'], errores=['Caer de golpe']),
    E('ref_semi_circle', 'Semi-Circle', 'reformer', 3, 'integracion', 'supino', '4 repeticiones',
      'i:baja la pelvis en extensión|e:articula de vuelta', ['extensores', 'flexores de cadera', 'movilidad segmentaria'],
      ['supino', 'extension_espinal'], muelles='1 rojo + 1 azul', claves=['Hombros contra los soportes'], errores=['Bisagra lumbar']),
    E('ref_stomach_massage', 'Stomach Massage (espalda redonda)', 'reformer', 2, 'core', 'sentado', '8 repeticiones',
      'e:empuja el carro|i:vuelve', ['transverso', 'cuádriceps', 'tríceps sural'], ['flexion_espinal_cargada', 'cadena_cerrada_mmii'],
      muelles='2 rojo', variantes=[{'id': 'stomach_flat', 'descripcion': 'Espalda plana', 'elimina_tags': ['flexion_espinal_cargada'], 'anade_tags': ['control_neutro']}],
      claves=['La C se mantiene quieta'], errores=['Balancear el tronco']),
    E('ref_tendon_stretch', 'Tendon Stretch', 'reformer', 3, 'integracion', 'plancha', '5 repeticiones',
      'e:empuja el carro|i:vuelve', ['transverso', 'serrato', 'isquiotibiales'],
      ['apoyo_manos_carga_alta', 'flexion_espinal_cargada', 'presion_intraabdominal_alta'], muelles='1 rojo', claves=['Caderas altas'], errores=['Hundir los hombros']),
    # ---------- Cadillac ----------
    E('cad_monkey', 'Monkey', 'cadillac', 2, 'integracion', 'supino', '4 repeticiones',
      'e:eleva la pelvis tirando de la barra|i:estira las piernas', ['isquiotibiales', 'movilidad segmentaria'],
      ['supino', 'inversion', 'flexion_espinal_cargada'], claves=['Movimiento suave'], errores=['Forzar la flexión lumbar']),
    # ---------- Silla ----------
    E('chair_spine_twist', 'Spine Twist sentado en Silla', 'silla', 1, 'integracion', 'sentado', '4 por lado',
      'e:rota bajando el pedal|i:vuelve', ['oblicuos', 'movilidad torácica'], ['rotacion_espinal', 'apoyo_manos_carga_parcial'],
      muelles='1 azul', claves=['Crecer antes de rotar'], errores=['Inclinarse']),
    E('chair_pull_up', 'Pull Up en Silla', 'silla', 3, 'core', 'plancha', '5 repeticiones',
      'e:eleva las caderas subiendo el pedal|i:baja', ['transverso', 'serrato', 'tríceps'],
      ['apoyo_manos_carga_alta', 'flexion_espinal_cargada', 'presion_intraabdominal_alta'], muelles='2 rojo', claves=['Hombros sobre las manos'], errores=['Hundirse en las escápulas']),
    E('chair_hamstring3', 'Hamstring Stretch 3 en Silla', 'silla', 2, 'integracion', 'de_pie', '5 repeticiones',
      'e:baja el pedal flexionando la cadera|i:sube', ['isquiotibiales', 'transverso'], ['apoyo_manos_carga_parcial'],
      muelles='1 rojo', claves=['Bisagra de cadera con columna larga'], errores=['Redondear la lumbar']),
]
ids = {e['id'] for e in d['ejercicios']}
for e in N:
    assert e['id'] not in ids, e['id']
d['ejercicios'] += N

P = {p['id']: p for p in d['patologias']}
P['hernia_lumbar']['sustituciones'].update({
    'ref_short_spine': {'por': 'ref_bridging', 'tipo': 'ejercicio'}, 'cad_monkey': {'por': 'cad_leg_springs', 'tipo': 'ejercicio'},
    'ref_stomach_massage': {'por': 'stomach_flat', 'tipo': 'variante'}, 'chair_pull_up': {'por': 'chair_triceps_press', 'tipo': 'ejercicio'},
    'sc_teaser': {'por': 'sc_leg_circles', 'tipo': 'ejercicio'}})
P['embarazo']['sustituciones'].update({'bar_swan_dive': {'por': 'sc_apertura', 'tipo': 'ejercicio'}, 'mat_breast_stroke': {'por': 'fund_superman', 'tipo': 'ejercicio'}})

# ---------- sustituciones cruzadas para todos los ejercicios ----------
RIESGO = {'flexion_espinal_cargada', 'flexion_rotacion', 'inversion', 'rodar_columna', 'apoyo_manos_carga_alta', 'presion_intraabdominal_alta',
          'flexion_rodilla_profunda_carga', 'monopodal_carga', 'overhead', 'prono', 'cabeza_elevada', 'palanca_larga_piernas', 'extension_espinal', 'rodillas_apoyo'}
MANUAL = {  # elecciones clínicas fijadas a mano; el resto se completa por similitud
    'mat_roll_up': ['mat_toe_taps', 'fund_arcos_femur', 'cad_roll_down'],
    'mat_hundred': ['fund_arcos_femur', 'mat_toe_taps'],
    'ref_long_stretch': ['fund_superman', 'ref_knee_stretch', 'mat_leg_pull_front'],
    'chair_going_up_front': ['chair_standing_pump', 'ref_footwork', 'mat_side_up_down'],
    'ref_short_spine': ['ref_bridging', 'cad_leg_springs', 'mat_shoulder_bridge'],
    'cad_monkey': ['cad_leg_springs', 'mat_one_leg_circle', 'mat_spine_stretch'],
    'mat_rolling_ball': ['fund_gato', 'fund_superman'],
    'mat_seal': ['fund_gato', 'mat_mermaid'],
    'mat_open_leg_rocker': ['mat_open_leg_rocker_prep', 'fund_superman'],
}
ex = d['ejercicios']
def sim(a, b):
    s = 2.0 * (a['bloque'] == b['bloque']) + 1.0 * (a['equipo'] == b['equipo']) + 0.5 * (a['posicion'] == b['posicion'])
    s += 1.2 * len({x.lower() for x in a['enfoque']} & {x.lower() for x in b['enfoque']})
    s += 0.6 * len(set(a['tags']) & set(b['tags']) - RIESGO)
    return s
for a in ex:
    ra = set(a['tags']) & RIESGO
    cands = []
    for b in ex:
        if b is a or b['nivel'] > a['nivel']:
            continue
        rb = set(b['tags']) & RIESGO
        estricto = rb < ra if ra else not rb   # sus riesgos son un subconjunto estricto de los del original
        flojo = len(rb) < len(ra) or not ra and not rb
        if not flojo:
            continue
        cands.append((sim(a, b) + (3 if estricto else 0), b['id']))
    cands.sort(reverse=True)
    lista = MANUAL.get(a['id'], []) + [c for _, c in cands if c not in MANUAL.get(a['id'], [])]
    a['sustitutos'] = lista[:3]

todos = {e['id'] for e in ex}
sin = [e['id'] for e in ex if not e['sustitutos']]
for e in ex:
    for s in e['sustitutos']:
        assert s in todos, (e['id'], s)
d['meta']['sustituciones'] = 'Cada ejercicio lleva hasta 3 sustitutos con menos factores de riesgo, del mismo nivel o inferior.'
d['version'] = '1.2.0'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
from collections import Counter
print(len(ex), Counter(e['equipo'] for e in ex), 'sin sustituto:', sin)
