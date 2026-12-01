"""Correcciones detectadas por tests/tags.test.ts (auditoría de etiquetas, 01/12/2026).
Uso: python3 scripts/corregir_tags_auditoria.py src/data/pilatesbio-data.json"""
import json, sys
RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
ANADIR = {
    'mat_corkscrew_prep': ['rotacion_espinal'],    # la pelvis rota bajo un tórax fijo: rotación lumbar
    'cad_breathing': ['supino'], 'cad_tower': ['supino'], 'acc_fitball_curl': ['supino'], 'ref_teaser_straps': ['supino'],
    'mat_side_bend': ['decubito_lateral'],         # empieza sentado sobre la cadera de abajo
}
ANADIR['chair_side_leg_press'] = ['cadena_cerrada_mmii']   # la pierna de apoyo está en cadena cerrada
POSICION = {'ref_star': 'plancha'}                 # Star es una plancha lateral, no un decúbito
# Ángulo de rodilla en carga: sin él, el motor no aplica el límite de flexión (femoropatelar 60°, menisco/prótesis 90°)
RODILLA = {'ref_lunge': 90, 'ref_scooter': 90, 'ref_front_splits': 90, 'cad_squat_push': 90, 'ref_side_splits': 30}
n = 0
for e in d['ejercicios']:
    for t in ANADIR.get(e['id'], []):
        if t not in e['tags']: e['tags'].append(t); n += 1
    if e['id'] in POSICION: e['posicion'] = POSICION[e['id']]; n += 1
    if e['id'] in RODILLA and 'flexion_rodilla_deg' not in e['biomecanica']: e['biomecanica']['flexion_rodilla_deg'] = RODILLA[e['id']]; n += 1
# Variante de rango corto del Scooter para el límite femoropatelar (≤60°), como footwork_rango_corto
for e in d['ejercicios']:
    if e['id'] == 'ref_scooter' and not any(v['id'] == 'scooter_rango_corto' for v in e.get('variantes') or []):
        e.setdefault('variantes', []).append({'id': 'scooter_rango_corto', 'descripcion': 'Rodilla de apoyo poco flexionada (≤60°) y recorrido corto del carro', 'elimina_tags': [], 'parametros': {'flexion_rodilla_deg': 60}}); n += 1
fp = next(p for p in d['patologias'] if p['id'] == 'femoropatelar')
fp.setdefault('sustituciones', {})['ref_scooter'] = {'por': 'scooter_rango_corto', 'tipo': 'variante'}
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('correcciones:', n)
