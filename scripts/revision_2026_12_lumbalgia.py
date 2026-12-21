"""Revisión mensual del 21/12/2026 (aprobada por Andoni el 21/12/2026). Re-ejecutable.

Patología 44: lumbalgia crónica inespecífica, el alumno más frecuente del estudio, que no tenía patología propia.
Sin exclusiones generales (el ejercicio es tratamiento de primera línea: Hayden 2021, Foster 2018; Pilates entre
los que más reducen dolor y discapacidad: Liu 2026). Se adapta según la dirección que reproduce el dolor
(flexión, extensión o rotación; Van Dillen), con precauciones y no con exclusiones.

Uso: python3 scripts/revision_2026_12_lumbalgia.py src/data/pilatesbio-data.json
"""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))

PAT = {
    'id': 'lumbalgia_inespecifica',
    'nombre': 'Lumbalgia crónica inespecífica',
    'region': 'Columna',
    'perfil': 'Dolor lumbar de más de 12 semanas sin causa específica (sin radiculopatía ni patología grave); se adapta según la dirección que reproduce el dolor',
    'banderas_rojas': [
        'Dolor irradiado por debajo de la rodilla, hormigueo o pérdida de fuerza',
        'Alteración de esfínteres o anestesia en silla de montar',
        'Fiebre, pérdida de peso sin explicación o antecedente de cáncer',
        'Dolor nocturno que no cede con el reposo',
    ],
    'excluir': {'tags': [], 'motivo': 'Sin exclusiones generales: el ejercicio es tratamiento de primera línea y se adapta a la dirección que reproduce el dolor'},
    'precaucion': [
        {'tags': ['flexion_espinal_cargada', 'rodar_columna'], 'modificacion': 'Si la flexión reproduce el dolor, empezar en neutro y reintroducirla poco a poco, con poca carga'},
        {'tags': ['extension_espinal'], 'modificacion': 'Si la extensión reproduce el dolor, extensión torácica y no lumbar, con el abdomen activo'},
        {'tags': ['rotacion_espinal', 'flexion_rotacion'], 'modificacion': 'Si la rotación reproduce el dolor, rango corto y con la pelvis estable'},
        {'tags': ['palanca_larga_piernas'], 'modificacion': 'Piernas más altas hasta mantener el neutro sin dolor'},
        {'tags': ['presion_intraabdominal_alta'], 'modificacion': 'Respiración fluida, sin apnea'},
    ],
    'limites': {'dolor_max_eva': 3},
    'sustituciones': {},
    'priorizar': ['control_neutro', 'respiracion', 'gluteo_medio', 'cadena_cerrada_mmii'],
    'progresion': ('Movimiento sin amenaza y control del neutro → fuerza progresiva de tronco y cadera, 2–3 sesiones por semana '
                   'durante 8–12 semanas → reintroducir la dirección que dolía y los gestos de la vida diaria con carga'),
    'alias': ['lumbalgia', 'lumbalgia cronica', 'dolor lumbar', 'lumbago', 'dolor de espalda', 'dolor lumbar cronico'],
}

pats = d['patologias']
i = next((n for n, p in enumerate(pats) if p['id'] == PAT['id']), None)
if i is None:
    # Junto a las demás de columna lumbar (después de hiperlordosis)
    j = next(n for n, p in enumerate(pats) if p['id'] == 'hiperlordosis')
    pats.insert(j + 1, PAT)
else:
    pats[i] = PAT

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('lumbalgia inespecífica: OK ·', len(pats), 'patologías')
