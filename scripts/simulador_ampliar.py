"""Amplía el simulador con ejercicios cuya mecánica encaja en los modelos existentes.
Solo se añaden ejercicios en los que el modelo describe bien la carga principal; los que
necesitarían repartos de peso no medidos (Elephant, Knee Stretch, Push-through…) quedan fuera.
Uso: python3 scripts/simulador_ampliar.py src/data/pilatesbio-data.json"""
import json, sys
RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))

NUEVOS = {
    # Palanca de piernas (momento del peso de las piernas en la cadera)
    'mat_scissors':       {'simulador': 'palanca_piernas', 'angulo_cadera_deg': 45, 'flexion_rodilla_deg': 0, 'piernas': 1,
                           'nota': 'La pierna de arriba está casi vertical (sin palanca): manda la que baja.'},
    'ref_hundred':        {'simulador': 'palanca_piernas', 'angulo_cadera_deg': 45, 'flexion_rodilla_deg': 0, 'muelles_en': 'brazos',
                           'nota': 'Las correas van en las manos: el muelle no sostiene las piernas.'},
    'mat_one_leg_circle': {'simulador': 'palanca_piernas', 'angulo_cadera_deg': 70, 'flexion_rodilla_deg': 0, 'piernas': 1},
    'acc_foam_dead_bug':  {'simulador': 'palanca_piernas', 'angulo_cadera_deg': 60, 'flexion_rodilla_deg': 30},
    # Flexión de tronco contra la gravedad
    'mat_criss_cross':    {'simulador': 'flexion_tronco'},
    'acc_fitball_curl':   {'simulador': 'flexion_tronco'},
    'bar_short_box':      {'simulador': 'flexion_tronco'},
    # Empuje de la barra del Reformer (línea de fuerza pie–cadera)
    'ref_running':        {'simulador': 'rodilla_reformer', 'flexion_rodilla_inicial_deg': 30, 'flexion_rodilla_final_deg': 0, 'pie': 'dedos'},
    'ref_bridging':       {'simulador': 'rodilla_reformer', 'flexion_rodilla_inicial_deg': 90, 'flexion_rodilla_final_deg': 0},
    'ref_side_footwork':  {'simulador': 'rodilla_reformer', 'flexion_rodilla_inicial_deg': 90, 'flexion_rodilla_final_deg': 0},
    'ref_stomach_massage':{'simulador': 'rodilla_reformer', 'flexion_rodilla_inicial_deg': 90, 'flexion_rodilla_final_deg': 0, 'pie': 'dedos'},
    # Correas en los brazos
    'ref_rowing_back':    {'simulador': 'hombro_straps', 'angulo_hombro_deg': 90},
    # Peso en las manos en cadena cerrada (en el suelo, sin carro)
    'mat_push_up':        {'simulador': 'hombro_cadena_cerrada'},
    'mat_leg_pull_front': {'simulador': 'hombro_cadena_cerrada'},
    # Pedal de la Silla empujado con las manos
    'chair_triceps_press':{'simulador': 'pedal_silla', 'pedal_con': 'manos'},
}

# Variantes de rango corto para respetar el límite de flexión en carga (p. ej. femoropatelar ≤60°),
# con el mismo criterio que footwork_rango_corto
RANGO_CORTO = {
    'ref_side_footwork': {'id': 'side_footwork_rango_corto', 'descripcion': 'Tope alto: flexión inicial ≤60°', 'parametros': {'flexion_rodilla_inicial_deg': 60}},
    'ref_bridging': {'id': 'bridging_rango_corto', 'descripcion': 'Tope alto o pies más arriba en la barra: flexión inicial ≤60°', 'parametros': {'flexion_rodilla_inicial_deg': 60}},
}
for e in d['ejercicios']:
    v = RANGO_CORTO.get(e['id'])
    if v and not any(x['id'] == v['id'] for x in e.get('variantes') or []):
        e.setdefault('variantes', []).append(v)
fp = next(p for p in d['patologias'] if p['id'] == 'femoropatelar')
for eid, v in RANGO_CORTO.items():
    fp.setdefault('sustituciones', {})[eid] = {'por': v['id'], 'tipo': 'variante'}

n = 0
for e in d['ejercicios']:
    if e['id'] in NUEVOS:
        b = dict(NUEVOS[e['id']])
        b.pop('nota', None)
        e['biomecanica'] = b
        n += 1
assert n == len(NUEVOS), f'faltan ejercicios: {set(NUEVOS) - {e["id"] for e in d["ejercicios"]}}'
d['version'] = '1.5.0'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ejercicios añadidos al simulador:', n, '· total:', sum(1 for e in d['ejercicios'] if (e.get('biomecanica') or {}).get('simulador')))
