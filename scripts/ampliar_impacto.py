"""Tag 'impacto' (saltos en jumpboard): vocabulario, exclusiones y precauciones por patología. Re-ejecutable."""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))

d['vocabulario_tags']['impacto'] = 'Saltos y aterrizajes (jumpboard): carga de impacto en tobillo, rodilla y suelo pélvico'

# patología → frase que se añade al motivo de exclusión
EXCLUIR = {
    'embarazo': 'el impacto carga el suelo pélvico, que ya soporta más peso y laxitud ligamentosa',
    'posparto': 'sin saltos hasta recuperar el suelo pélvico (referencia habitual: no antes de las 12 semanas y tras valoración)',
    'suelo_pelvico': 'el impacto aumenta de golpe la presión sobre el suelo pélvico y provoca escapes',
    'protesis_cadera': 'las actividades de impacto se desaconsejan para proteger el implante',
    'protesis_rodilla': 'las actividades de impacto se desaconsejan para proteger el implante',
    'menisco': 'el aterrizaje comprime el menisco en carga',
    'lca': 'los saltos solo al final de la readaptación y con criterios de vuelta al deporte',
    'femoropatelar': 'cada aterrizaje multiplica la carga femoropatelar',
    'esguince_tobillo': 'el aterrizaje exige al tobillo una estabilidad que aún no ha recuperado',
    'tendinopatia_aquilea': 'el salto carga el tendón de forma explosiva (ciclo estiramiento-acortamiento)',
    'fascitis_plantar': 'cada aterrizaje tensa la fascia plantar',
}
PRECAUCION = {
    'osteoporosis': 'Saltos bajos y aterrizaje suave, solo sin fracturas vertebrales previas: el impacto progresivo es estímulo para el hueso',
    'artrosis_cadera': 'Saltos bajos y sin dolor; si molesta, empujar la plataforma sin despegar',
    'hipermovilidad': 'Aterriza con las rodillas suaves, sin hiperextenderlas, y saltos bajos',
}

P = {p['id']: p for p in d['patologias']}
for pid, frase in EXCLUIR.items():
    ex = P[pid]['excluir']
    if 'impacto' not in ex['tags']: ex['tags'].append('impacto')
    m = ex.get('motivo', '')
    if frase not in m:
        ex['motivo'] = ('Solo se excluyen los saltos: ' + frase) if (not m or m.startswith('Sin exclusiones')) else m.rstrip('. ') + '; ' + frase
for pid, txt in PRECAUCION.items():
    pr = P[pid]['precaucion']
    if not any('impacto' in x['tags'] for x in pr): pr.append({'tags': ['impacto'], 'modificacion': txt})

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('impacto: excluido en', len(EXCLUIR), '· precaución en', len(PRECAUCION))
