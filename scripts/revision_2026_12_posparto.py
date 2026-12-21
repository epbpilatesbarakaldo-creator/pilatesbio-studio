"""Posparto por etapas (aprobado por Andoni el 21/12/2026). Re-ejecutable.

Tres perfiles en lugar de uno, con plazos orientativos y criterios que mandan sobre el calendario:
- posparto_inicial · etapa 1 (primeras 6 semanas): solo actividad ligera hasta que cicatricen los desgarros o la
  cesárea y los loquios no aumenten con la actividad (guía canadiense 2025, Davenport et al.). Suelo pélvico a diario.
- posparto · etapa 2 (desde 6 semanas): el perfil de siempre (sin flexión cargada, presión alta ni impacto), con
  120 min/semana de actividad moderada y criterios para pasar a la etapa 3. Los alumnos guardados siguen igual.
- posparto_impacto · etapa 3 (vuelta a la carga y al impacto): sin exclusiones si no hay pérdidas, pesadez ni
  abombamiento; el impacto entra tras la prueba de carga e impacto del consenso internacional (Christopher et al.
  2024; infografía de Donnelly et al. 2020: no antes de 3 meses) y por escalera, como en osteoporosis. La flexión
  cargada, con precaución: con diástasis, los curl-ups mejoraron la fuerza sin aumentar la separación (Gluppe 2023).
Ejercicio nuevo: fund_suelo_pelvico (contraer y soltar el suelo pélvico con la respiración), apto para casa.

Uso (después de ampliar_sculpt.py): python3 scripts/revision_2026_12_posparto.py src/data/pilatesbio-data.json && python3 scripts/ensenar_build.py
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sustitutos_patron import sustitutos_de  # noqa: E402

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
TAGS = set(d['vocabulario_tags'])

# ---------- Ejercicio: suelo pélvico con la respiración ----------
SUELO = {
    'id': 'fund_suelo_pelvico', 'nombre': 'Suelo pélvico con la respiración (contraer y soltar)', 'equipo': 'mat', 'nivel': 1,
    'bloque': 'calentamiento', 'posicion': 'supino', 'dosis': 'A diario: contracciones lentas sostenidas y algunas rápidas',
    'respiracion': [{'fase': 'inhala', 'accion': 'suelta el suelo pélvico y deja que las costillas se abran'},
                    {'fase': 'exhala', 'accion': 'cierra y eleva el suelo pélvico, sin apretar glúteos'}],
    'enfoque': ['suelo pélvico', 'transverso', 'diafragma'], 'tags': ['supino', 'control_neutro', 'respiracion'],
    'biomecanica': {'simulador': None},
    'variantes': [{'id': 'suelo_sentado', 'descripcion': 'Sentado en una silla o en el balón', 'elimina_tags': ['supino']}],
    'claves': ['Cierra y eleva como si retuvieras el pis y un gas', 'Suelta del todo entre una contracción y otra',
               'Si no nota la contracción o tiene pérdidas, valoración con fisioterapia de suelo pélvico'],
    'errores': ['Empujar hacia abajo en lugar de elevar', 'Contener la respiración', 'Apretar glúteos o aductores'],
    'fuente': 'Fundamentos de readaptación', 'movimientos': ['estab_lumbar', 'estab_pelvis'], 'fisica': 'gravedad',
    'sustitutos': [], 'origen': 'posparto',
}
assert all(t in TAGS for t in SUELO['tags'])
d['ejercicios'] = [e for e in d['ejercicios'] if e.get('origen') != 'posparto'] + [SUELO]
SUELO['sustitutos'] = sustitutos_de(SUELO, d['ejercicios'])

# ---------- Patologías ----------
P = {p['id']: p for p in d['patologias']}
base = P['posparto']
SUST = json.loads(json.dumps(base.get('sustituciones', {})))

INICIAL = {
    'id': 'posparto_inicial', 'nombre': 'Posparto · etapa 1 (primeras 6 semanas)', 'region': 'Poblaciones especiales',
    'perfil': ('Desde el parto hasta que cicatricen los desgarros o la cesárea y los loquios no aumenten con la actividad '
               '(referencia habitual: la revisión de las 6 semanas). Solo actividad ligera: caminar, respiración, suelo pélvico '
               'a diario y movilidad suave.'),
    'banderas_rojas': ['Sangrado vaginal que aumenta con la actividad', 'Dolor intenso, calor o supuración en la cicatriz o el periné',
                       'Dolor en el pecho, mareo o falta de aire con el esfuerzo', 'Tensión arterial alta sin controlar'],
    'excluir': {'tags': ['flexion_espinal_cargada', 'presion_intraabdominal_alta', 'inversion', 'rodar_columna', 'impacto',
                         'carga_externa', 'apoyo_manos_carga_alta', 'extension_espinal'],
                'motivo': ('Hasta que cicatricen los desgarros o la cesárea y los loquios no aumenten con la actividad, solo actividad '
                           'ligera (guía canadiense 2025): sin carga, presión alta, impacto ni apoyos completos; la extensión, no antes '
                           'de 6–8 semanas (manual del estudio)')},
    'precaucion': [{'tags': ['palanca_larga_piernas'], 'modificacion': 'Palanca corta: rodillas dobladas'},
                   {'tags': ['prono'], 'modificacion': 'Con almohada si hay molestias en el pecho'},
                   {'tags': ['monopodal_carga'], 'modificacion': 'Con apoyo cerca'}],
    'limites': {'dolor_max_eva': 3}, 'sustituciones': SUST, 'priorizar': ['respiracion', 'control_neutro'],
    'progresion': ('Desde los primeros días: suelo pélvico a diario y caminar → respiración y transverso → movilidad suave y puente; '
                   'pasa a la etapa 2 cuando cicatricen los desgarros o la cesárea, los loquios no aumenten con la actividad y, si hubo '
                   'complicaciones, con el visto bueno médico'),
    'alias': ['puerperio', 'cuarentena', 'primeras semanas posparto', 'postparto inmediato', 'recien dada a luz'],
}

base['nombre'] = 'Posparto · etapa 2 (desde 6 semanas)'
base['perfil'] = ('Desde unas 6 semanas, con los desgarros o la cesárea cicatrizados y loquios que no aumentan con la actividad; '
                  'sigue en esta etapa mientras haya abombamiento, pérdidas o pesadez. Valorar diástasis y suelo pélvico.')
for tags, txt in ((['carga_externa'], 'Peso progresivo exhalando en el esfuerzo; bajar si hay pérdidas, pesadez o abombamiento'),
                  (['palanca_larga_piernas'], 'Acortar la palanca hasta controlar el abombamiento')):
    if not any(x['tags'] == tags for x in base['precaucion']): base['precaucion'].append({'tags': tags, 'modificacion': txt})
base['progresion'] = ('Suelo pélvico a diario y al menos 120 min de actividad moderada a la semana repartidos en 4 días o más (guía '
                      'canadiense 2025) → respiración y transverso → fuerza progresiva; el ejercicio estructurado reduce la diástasis, más '
                      'si empieza dentro de los 3 primeros meses (aunque no siempre mejora más la función); pasa a la etapa 3 sin pérdidas, '
                      'pesadez ni abombamiento y con fuerza a una pierna')
base['alias'] = [a for a in base['alias'] if a != 'puerperio']

IMPACTO = {
    'id': 'posparto_impacto', 'nombre': 'Posparto · etapa 3 (vuelta a la carga y al impacto)', 'region': 'Poblaciones especiales',
    'perfil': ('Referencia habitual: desde unas 12 semanas. Entra sin pérdidas, sin pesadez vaginal ni abombamiento y tras superar la '
               'prueba de carga e impacto; el plazo es orientativo (consenso internacional de 2024): mandan los síntomas.'),
    'banderas_rojas': ['Pérdidas de orina o de heces con el esfuerzo o el impacto', 'Sensación de pesadez o de bulto en la vagina',
                       'Loquios que reaparecen o dolor lumbopélvico que no cede'],
    'excluir': {'tags': [], 'motivo': ('Sin exclusiones si cumple los criterios: la carga y el impacto entran por escalera y se bajan '
                                       'ante pérdidas, pesadez, abombamiento o dolor')},
    'precaucion': [
        {'tags': ['impacto'], 'modificacion': ('Solo tras superar la prueba de carga e impacto sin pérdidas, pesadez ni dolor. Escalera: '
                                               'saltos de tobillo en el jumpboard con muelle ligero → saltos en paralelo → saltos a una '
                                               'pierna, en series cortas; si aparecen síntomas, bajar un peldaño')},
        {'tags': ['flexion_espinal_cargada'], 'modificacion': ('De la elevación de cabeza al curl-up, solo si la línea alba no se abomba '
                                                               '(con diástasis, los curl-ups mejoraron la fuerza sin aumentar la separación)')},
        {'tags': ['presion_intraabdominal_alta'], 'modificacion': 'Exhalar en el esfuerzo; parar si hay pérdidas, pesadez o abombamiento'},
        {'tags': ['inversion', 'rodar_columna'], 'modificacion': 'Solo si controla la presión sin abombar ni notar pesadez'},
        {'tags': ['carga_externa'], 'modificacion': 'Peso progresivo exhalando en el esfuerzo'},
        {'tags': ['prono'], 'modificacion': 'Con almohada si hay molestias en el pecho (lactancia)'},
    ],
    'limites': {'dolor_max_eva': 3}, 'sustituciones': {}, 'priorizar': ['cadena_cerrada_mmii', 'gluteo_medio', 'monopodal_carga'],
    'progresion': ('Fuerza a una pierna (20 puentes y 20 levantadas de silla por lado, 20 elevaciones de talón) y equilibrio → prueba de '
                   'carga e impacto sin síntomas → escalera de saltos en el jumpboard → carrera progresiva; suelo pélvico a diario'),
    'alias': ['volver a correr', 'correr posparto', 'running posparto', 'impacto posparto', 'saltos posparto'],
}
for p in (INICIAL, IMPACTO):
    for t in p['excluir']['tags'] + [t for x in p['precaucion'] for t in x['tags']] + p['priorizar']: assert t in TAGS, t

# Hoja para casa: el suelo pélvico va siempre (a diario en el posparto, guía canadiense 2025; primera línea en la
# incontinencia, Cochrane: Dumoulin 2018)
for p in (INICIAL, base, IMPACTO, P['suelo_pelvico']): p['casa_primero'] = ['fund_suelo_pelvico']

pats = [p for p in d['patologias'] if p['id'] not in ('posparto_inicial', 'posparto_impacto')]
i = next(n for n, p in enumerate(pats) if p['id'] == 'posparto')
d['patologias'] = pats[:i] + [INICIAL, base, IMPACTO] + pats[i + 1:]

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('posparto por etapas: OK ·', len(d['patologias']), 'patologías ·', len(d['ejercicios']), 'ejercicios · sustitutos del suelo pélvico:', SUELO['sustitutos'])
