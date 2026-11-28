"""Amplía pilatesbio-data.json de 15 a ~60 ejercicios (suelo del manual del estudio, Reformer, Cadillac y Silla)."""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
MANUAL = 'Manual de suelo EPB Interpilates'


def R(s):
    out = []
    for p in s.split('|'):
        f, a = p.split(':', 1)
        out.append({'fase': 'inhala' if f.strip() == 'i' else 'exhala', 'accion': a.strip()})
    return out


def M(s):
    if not s:
        return None
    out = []
    for p in s.split('+'):
        n, c = p.strip().split(' ')
        out.append({'color': c, 'n': int(n)})
    return out


def E(id, nombre, eq, nivel, bloque, pos, dosis, resp, enfoque, tags, sim=None, muelles=None,
      variantes=None, claves=None, errores=None, fuente=None):
    e = {'id': id, 'nombre': nombre, 'equipo': eq, 'nivel': nivel, 'bloque': bloque, 'posicion': pos,
         'dosis': dosis}
    if muelles:
        e['muelles'] = M(muelles)
    e.update({'respiracion': R(resp), 'enfoque': enfoque, 'tags': tags,
              'biomecanica': sim or {'simulador': None}, 'variantes': variantes or [],
              'claves': claves or [], 'errores': errores or []})
    if fuente:
        e['fuente'] = fuente
    return e


# ---------- vocabulario nuevo ----------
d['vocabulario_tags'].update({
    'rotacion_espinal': 'Rotación de columna sin flexión, con elongación axial',
    'inclinacion_lateral': 'Inclinación lateral de la columna',
    'rodar_columna': 'Rodar sobre la columna (masaje espinal con impulso)',
    'rodillas_apoyo': 'Apoyo de peso sobre las rodillas',
    'cuadrupedia': 'Posición de cuadrupedia (manos y rodillas)',
})
d['muelles']['nota'] += ' En Cadillac y Silla se usa la misma escala de colores como aproximación.'

# ---------- ajustes a ejercicios existentes según el manual ----------
for e in d['ejercicios']:
    if e['id'] in ('mat_hundred', 'mat_roll_up', 'mat_single_leg_stretch'):
        e['nivel'] = 1
        e['fuente'] = MANUAL
    if e['id'] in ('mat_shoulder_bridge', 'mat_side_kick'):
        e['fuente'] = MANUAL
    if e['id'] == 'mat_roll_up':
        e['variantes'].append({'id': 'half_roll_back', 'descripcion': 'Half roll back con soft ball en las lumbares, sin llegar abajo',
                               'elimina_tags': ['cabeza_elevada']})

N = []
# ================= SUELO: fundamentos pre-Pilates (manual) =================
N += [
    E('fund_costal_oposicion', 'Estiramiento costal alargando pierna en oposición', 'mat', 1, 'calentamiento', 'supino', '5 por lado',
      'i:prepara|e:en 3 tiempos desliza la pierna con el pie en flex mientras el brazo sube a la vertical y rota la caja torácica',
      ['respiración', 'oblicuos', 'movilidad torácica'], ['supino', 'rotacion_espinal', 'respiracion', 'control_neutro'],
      claves=['Pierna y brazo llegan a la vez', 'Glúteo y cuádriceps presionan la colchoneta', 'Rota la caja torácica, no solo el brazo'],
      errores=['Tensión en el hombro', 'Perder la pelvis neutra'], fuente=MANUAL),
    E('fund_rotacion_lateral', 'Rotación de torso tendido lateral', 'mat', 1, 'calentamiento', 'decubito_lateral', '5 por lado',
      'i:lleva el brazo a la vertical siguiendo la mano con la mirada|e:rota el torso abriendo el brazo a la diagonal|i:mantiene y estira en oposición a las rodillas|e:vuelve',
      ['movilidad torácica', 'oblicuos', 'pectoral'], ['rotacion_espinal', 'respiracion'],
      claves=['Rodillas juntas y apoyadas', 'Escápula estabilizada', 'Pelotita entre rodillas si rota la cadera'],
      errores=['Separar las rodillas', 'Forzar el hombro al final'], fuente=MANUAL),
    E('fund_porteria', 'Preparación a la natación en posición de portería', 'mat', 1, 'calentamiento', 'prono', '6 repeticiones',
      'i:prepara alargando la columna|e:estabiliza escápulas y separa el pecho sin despegar el pubis|e:baja alargando',
      ['extensores torácicos', 'trapecio inferior', 'escápula'], ['prono', 'extension_espinal', 'escapula_estabilidad'],
      variantes=[{'id': 'porteria_cuna', 'descripcion': 'Con cojín o cuña bajo las EIAS', 'elimina_tags': []}],
      claves=['Piernas en rotación externa para hundir el sacro', 'Subir alargando, no arqueando'],
      errores=['Bisagra lumbar', 'Elevar los hombros'], fuente=MANUAL),
    E('fund_arcos_femur', 'Arcos de fémur (a sobremesa)', 'mat', 1, 'calentamiento', 'supino', '6–8 por pierna',
      'e:lleva una rodilla a sobremesa con el acucharamiento abdominal|i:controla la pierna y baja el pie al suelo',
      ['transverso', 'flexores de cadera', 'control lumbopélvico'], ['supino', 'control_neutro', 'respiracion'],
      sim={'simulador': 'palanca_piernas', 'angulo_cadera_deg': 90, 'flexion_rodilla_deg': 90},
      variantes=[{'id': 'arcos_correr', 'descripcion': 'Correr con las piernas en sobremesa alternando', 'anade_tags': ['asimetrico']}],
      claves=['La rodilla se detiene encima de la cadera', 'Disociar cadera y pelvis'],
      errores=['Arquear la lumbar al bajar', 'Mover la pelvis'], fuente=MANUAL),
    E('fund_liberar_cadera', 'Liberar la cadera (deslizamiento de pierna)', 'mat', 1, 'calentamiento', 'supino', '6–8 por pierna',
      'i:rotación externa ligera y desliza el pie estirando la rodilla|e:rotación interna y vuelve a flexionar',
      ['flexores de cadera', 'transverso', 'movilidad de cadera'], ['supino', 'control_neutro'],
      claves=['Conexión suelo pélvico y abdomen al estirar', 'Pelvis en neutro'],
      errores=['Arquear la lumbar al estirar la pierna'], fuente=MANUAL),
    E('fund_superman', 'Superman en cuadrupedia', 'mat', 1, 'core', 'cuadrupedia', '5 por lado, 5 s',
      'e:estira pierna y brazo contrario a la vez|respira normal 5 s|e:vuelve a la posición inicial'.replace('respira normal 5 s', 'i:mantiene respirando con normalidad'),
      ['multífidos', 'glúteo mayor', 'transverso', 'serrato'], ['cuadrupedia', 'apoyo_manos_carga_parcial', 'rodillas_apoyo', 'control_neutro', 'asimetrico'],
      claves=['Pelvis estable, sin arquear ni flexionar', 'Escápulas estabilizadas'],
      errores=['Rotar la pelvis', 'Hundirse entre las escápulas'], fuente=MANUAL),
    E('fund_gato', 'Gato en cuadrupedia', 'mat', 1, 'calentamiento', 'cuadrupedia', '6 repeticiones',
      'e:flexiona la columna como un gato enfadado, mirada al ombligo|i:extiende llevando el sacro al techo sin hiperextender el cuello',
      ['movilidad segmentaria', 'transverso'], ['cuadrupedia', 'apoyo_manos_carga_parcial', 'rodillas_apoyo', 'extension_espinal'],
      claves=['Movimiento vértebra a vértebra', 'Cuello largo'], errores=['Hundirse en los hombros'], fuente=MANUAL),
]
# ================= SUELO: repertorio básico e intermedio (manual) =================
N += [
    E('mat_one_leg_circle', 'One Leg Circle (círculos con una pierna)', 'mat', 1, 'fuerza', 'supino', '5 por sentido y pierna',
      'i:cruza la pierna hacia el hombro opuesto|e:describe el círculo y vuelve al centro',
      ['flexores de cadera', 'aductores', 'estabilidad pélvica'], ['supino', 'control_neutro', 'asimetrico'],
      variantes=[{'id': 'circle_rodilla_flex', 'descripcion': 'Con la rodilla flexionada o con banda', 'elimina_tags': []}],
      claves=['Sacro anclado', 'Círculo pequeño antes que pelvis inestable'],
      errores=['Levantar el sacro', 'Cargar los flexores'], fuente=MANUAL),
    E('mat_rolling_ball', 'Rolling Like a Ball (rodar como una pelota)', 'mat', 1, 'core', 'sentado_sacro', '6 repeticiones',
      'i:rueda hacia atrás hasta los hombros|e:vuelve arriba y equilibra 2 s',
      ['transverso', 'recto abdominal', 'equilibrio'], ['rodar_columna', 'flexion_espinal_cargada'],
      variantes=[{'id': 'rolling_equilibrio', 'descripcion': 'Mantener el equilibrio sin rodar', 'elimina_tags': ['rodar_columna']}],
      claves=['La cabeza no toca la colchoneta', 'Iniciar desde la parte baja de la espalda'],
      errores=['Rodar sobre la cabeza', 'Abrir la C'], fuente=MANUAL),
    E('mat_double_leg_stretch', 'Double Leg Stretch', 'mat', 1, 'core', 'supino', '6–8 repeticiones',
      'i:estira brazos y piernas en oposición a 45°|e:círculo de brazos y abraza los tobillos',
      ['recto abdominal', 'transverso', 'coordinación'], ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'palanca_larga_piernas'],
      sim={'simulador': 'palanca_piernas', 'angulo_cadera_deg': 45, 'flexion_rodilla_deg': 0},
      variantes=[{'id': 'dls_vertical', 'descripcion': 'Brazos y piernas hacia el techo', 'elimina_tags': ['palanca_larga_piernas']}],
      claves=['El sacro permanece en el suelo', 'Brazos y piernas al mismo ángulo'],
      errores=['Despegar la lumbar', 'Llevar los brazos detrás de los hombros'], fuente=MANUAL),
    E('mat_criss_cross', 'Criss Cross (oblicuos)', 'mat', 1, 'core', 'supino', '6 por lado',
      'i:estira una pierna y rota hacia la rodilla flexionada|e:cambia de lado',
      ['oblicuos', 'recto abdominal'], ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'flexion_rotacion'],
      claves=['Rotan las costillas, no los codos', 'Caderas ancladas'], errores=['Tirar del cuello', 'Mecerse'], fuente=MANUAL),
    E('mat_spine_stretch', 'Spine Stretch Forward', 'mat', 1, 'integracion', 'sentado', '5 repeticiones',
      'e:crece y flexiona desde el cráneo hacia la dorsal|i:reconstruye vértebra a vértebra',
      ['movilidad torácica', 'isquiotibiales', 'respiración'], ['respiracion'],
      variantes=[{'id': 'sss_altura', 'descripcion': 'Rodillas flexionadas o sentado en altura', 'elimina_tags': []}],
      claves=['La lumbar no se implica: es movilidad dorsal', 'Brazos paralelos al suelo'],
      errores=['Colgarse de las caderas', 'Encoger los hombros'], fuente=MANUAL),
    E('mat_open_leg_rocker_prep', 'Open Leg Rocker prep', 'mat', 1, 'core', 'sentado_sacro', '4 por pierna',
      'i:estira una pierna alineada con el hombro|e:dobla y cambia',
      ['transverso', 'equilibrio', 'isquiotibiales'], ['flexion_espinal_cargada'],
      claves=['Equilibrio entre coxis y sacro', 'Pecho abierto, mirada al horizonte'],
      errores=['Perder la C', 'Hundir el pecho'], fuente=MANUAL),
    E('mat_corkscrew_prep', 'Corkscrew prep (sacacorchos)', 'mat', 1, 'core', 'supino', '3 por lado',
      'i:lleva las piernas hacia un hombro|e:círculo al centro y al otro hombro',
      ['oblicuos', 'transverso', 'flexores de cadera'], ['supino', 'palanca_larga_piernas', 'control_neutro'],
      sim={'simulador': 'palanca_piernas', 'angulo_cadera_deg': 80, 'flexion_rodilla_deg': 0},
      variantes=[{'id': 'corkscrew_pendulo', 'descripcion': 'Péndulo pequeño con rodillas flexionadas', 'elimina_tags': ['palanca_larga_piernas']}],
      claves=['La parte baja de la columna no se despega'], errores=['Girar o cruzar las piernas'], fuente=MANUAL),
    E('mat_saw', 'Saw (sierra)', 'mat', 1, 'integracion', 'sentado', '4 por lado',
      'i:rota manteniendo el peso en los isquiones|e:flexiona en rotación y alcanza más allá del pie|i:sube articulando|e:vuelve al centro',
      ['oblicuos', 'movilidad torácica', 'isquiotibiales'], ['flexion_rotacion', 'respiracion'],
      variantes=[{'id': 'saw_axial', 'descripcion': 'Solo rotación con elongación axial, sin flexionar', 'elimina_tags': ['flexion_rotacion'], 'anade_tags': ['rotacion_espinal']}],
      claves=['Isquiones anclados por igual', 'Elongación antes de rotar'], errores=['Despegar un isquion'], fuente=MANUAL),
    E('mat_swan_neck_roll', 'Swan I con neck roll (cisne prep)', 'mat', 1, 'integracion', 'prono', '3 repeticiones',
      'i:alarga y despega la columna, gira el cuello de hombro a hombro|e:baja alargando',
      ['extensores', 'extensores torácicos', 'cuello'], ['prono', 'extension_espinal'],
      claves=['Sacro hundido', 'Abdominales elevados'], errores=['Bisagra lumbar'], fuente=MANUAL),
    E('mat_rest_position', 'Rest Position (posición de descanso)', 'mat', 1, 'integracion', 'arrodillado', '3–5 respiraciones',
      'i:expande costillas laterales y espalda|e:profunda, acucharamiento lumbar',
      ['respiración', 'movilidad lumbar'], ['rodillas_apoyo', 'respiracion'],
      claves=['Peso descansado sobre los muslos'], errores=['Tensión en hombros'], fuente=MANUAL),
    E('mat_side_up_down', 'Serie de costado: subir y bajar pierna', 'mat', 1, 'fuerza', 'decubito_lateral', '8–10 por lado',
      'i:eleva la pierna en rotación externa|e:baja alargando',
      ['glúteo medio', 'rotadores externos'], ['gluteo_medio', 'asimetrico', 'control_neutro'],
      claves=['Cadera sobre cadera', 'Pelvis quieta'], errores=['Rodar la pelvis atrás'], fuente=MANUAL),
    E('mat_side_circles', 'Serie de costado: círculos', 'mat', 1, 'fuerza', 'decubito_lateral', '5 por sentido',
      'i:empieza el círculo hacia delante|e:termina el círculo',
      ['glúteo medio', 'transverso'], ['gluteo_medio', 'asimetrico', 'control_neutro'],
      claves=['Círculo desde la parte superior del muslo'], errores=['Inclinar el pecho'], fuente=MANUAL),
    E('mat_inner_thigh', 'Serie de costado: elevación de la pierna de dentro', 'mat', 1, 'fuerza', 'decubito_lateral', '8–10 por lado',
      'i:alarga y eleva la pierna inferior|e:baja alargando',
      ['aductores', 'transverso'], ['asimetrico', 'control_neutro'],
      claves=['Soft ball bajo la rodilla flexionada si molesta la cadera'], errores=['Compensar con el cuello'], fuente=MANUAL),
    E('mat_teaser_prep', 'Teaser prep (preparación para la V)', 'mat', 1, 'core', 'supino', '3 por pierna',
      'i:despega la columna desde el cráneo y alarga los brazos|e:baja vértebra a vértebra',
      ['recto abdominal', 'flexores de cadera'], ['supino', 'flexion_espinal_cargada', 'palanca_larga_piernas'],
      sim={'simulador': 'flexion_tronco'},
      claves=['Piernas quietas a 45°', 'Brazos paralelos a los muslos'], errores=['Impulsarse con los brazos'], fuente=MANUAL),
    E('mat_natacion_prep', 'Natación prep', 'mat', 1, 'integracion', 'prono', '4 por lado',
      'i:prepara|e:alarga en oposición y eleva brazo y pierna contrarios|i:baja|e:cambia de lado',
      ['extensores', 'glúteo mayor', 'trapecio inferior'], ['prono', 'extension_espinal', 'overhead', 'asimetrico'],
      variantes=[{'id': 'natacion_solo_piernas', 'descripcion': 'Solo movimiento de piernas', 'elimina_tags': ['overhead']}],
      claves=['Alargar antes de subir', 'EIAS y sacro equilibrados'], errores=['Encoger la lumbar'], fuente=MANUAL),
    E('mat_mermaid', 'Sirenita (Mermaid)', 'mat', 1, 'integracion', 'sentado', '3 por lado',
      'i:sube el brazo e inclina lateralmente|e:vuelve al centro',
      ['intercostales', 'cuadrado lumbar', 'respiración'], ['inclinacion_lateral', 'respiracion'],
      variantes=[{'id': 'mermaid_indio', 'descripcion': 'Sentado a lo indio o en altura', 'elimina_tags': []}],
      claves=['Isquion anclado', 'El brazo abraza la cabeza'], errores=['Rotar el tronco'], fuente=MANUAL),
    E('mat_seal', 'Seal (la foca)', 'mat', 1, 'core', 'sentado_sacro', '6 repeticiones',
      'i:3 palmadas, rueda atrás y 3 palmadas|e:acucharamiento y rueda arriba',
      ['transverso', 'equilibrio'], ['rodar_columna', 'flexion_espinal_cargada'],
      claves=['Curva C suave', 'La cabeza no toca el suelo'], errores=['Estirar la columna entre rodadas'], fuente=MANUAL),
    E('mat_shoulder_bridge_kick', 'Shoulder Bridge con patada', 'mat', 2, 'fuerza', 'supino', '3 por pierna',
      'i:eleva la pelvis en bloque|e:extiende la pierna al techo|e:baja la pierna manteniendo la pelvis',
      ['glúteo mayor', 'isquiotibiales'], ['supino', 'control_neutro', 'cadena_cerrada_mmii', 'asimetrico'],
      claves=['Peso en los hombros, no en el cuello', 'Pelvis nivelada'], errores=['Caer de un lado'], fuente=MANUAL),
    E('mat_leg_pull_front', 'Leg Pull Front (plancha)', 'mat', 2, 'core', 'plancha', '3 × 10 s',
      'i:despega un pie|e:vuelve a apoyarlo',
      ['serrato', 'transverso', 'tríceps'], ['apoyo_manos_carga_alta', 'presion_intraabdominal_alta', 'escapula_estabilidad'],
      variantes=[{'id': 'leg_pull_rodillas', 'descripcion': 'Plancha sobre rodillas o antebrazos', 'elimina_tags': ['apoyo_manos_carga_alta', 'presion_intraabdominal_alta'], 'anade_tags': ['apoyo_manos_carga_parcial', 'rodillas_apoyo']}],
      claves=['Cuerpo como una tabla', 'Puños o antebrazos si duelen las muñecas'], errores=['Hundir la escápula', 'Subir la pelvis'], fuente=MANUAL),
    E('mat_open_leg_rocker', 'Open Leg Rocker', 'mat', 2, 'core', 'sentado_sacro', '6 repeticiones',
      'i:rueda hacia atrás hasta los hombros|e:vuelve al equilibrio sobre el sacro',
      ['transverso', 'equilibrio', 'isquiotibiales'], ['rodar_columna', 'flexion_espinal_cargada'],
      claves=['Brazos estirados todo el movimiento'], errores=['Caer de golpe', 'Apoyar la cabeza'], fuente=MANUAL),
    E('mat_push_up', 'Push Up (press de tríceps)', 'mat', 2, 'integracion', 'de_pie', '3 repeticiones',
      'e:articula hacia el suelo|i:camina hasta la plancha|i:flexiona codos|e:empuja en bloque',
      ['tríceps', 'serrato', 'transverso'], ['apoyo_manos_carga_alta', 'presion_intraabdominal_alta', 'escapula_estabilidad'],
      variantes=[{'id': 'push_up_rodillas', 'descripcion': 'Rodillas apoyadas y media flexión', 'elimina_tags': ['apoyo_manos_carga_alta'], 'anade_tags': ['apoyo_manos_carga_parcial', 'rodillas_apoyo']}],
      claves=['Codos pegados al cuerpo'], errores=['Hundirse en las escápulas'], fuente=MANUAL),
    E('mat_scissors', 'Scissors (tijeras)', 'mat', 2, 'core', 'supino', '6 por pierna',
      'e:tira de la pierna con doble rebote|i:transición',
      ['recto abdominal', 'isquiotibiales'], ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'palanca_larga_piernas'],
      claves=['Llevar la pierna al cuerpo, no el cuerpo a la pierna'], errores=['Mover la cabeza'], fuente=MANUAL),
]
# ================= REFORMER =================
N += [
    E('ref_bridging', 'Bridging en la barra', 'reformer', 1, 'fuerza', 'supino', '6–8 repeticiones',
      'e:eleva la pelvis|i:empuja el carro|e:recoge y baja',
      ['glúteo mayor', 'isquiotibiales'], ['supino', 'control_neutro', 'cadena_cerrada_mmii'], muelles='2 rojo',
      claves=['Peso en los talones', 'Pelvis nivelada'], errores=['Hiperextender la lumbar']),
    E('ref_hundred', 'Hundred en Reformer con correas', 'reformer', 2, 'core', 'supino', '10 × (5+5)',
      'i:5 bombeos|e:5 bombeos', ['recto abdominal', 'transverso'],
      ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'palanca_larga_piernas', 'presion_intraabdominal_alta'], muelles='1 rojo',
      claves=['Brazos tiran hacia las caderas'], errores=['Tensión cervical']),
    E('ref_short_box_round', 'Short Box: round back', 'reformer', 2, 'core', 'sentado', '5 repeticiones',
      'e:curva atrás|i:mantiene|e:vuelve', ['recto abdominal', 'transverso'], ['flexion_espinal_cargada'], muelles='1 azul',
      sim={'simulador': 'flexion_tronco'}, claves=['Pies en la correa', 'C larga'], errores=['Colgarse de la correa']),
    E('ref_short_box_flat', 'Short Box: flat back', 'reformer', 2, 'core', 'sentado', '5 repeticiones',
      'i:bascula atrás en bloque|e:vuelve', ['transverso', 'extensores', 'flexores de cadera'], ['control_neutro'], muelles='1 azul',
      claves=['Columna larga y neutra'], errores=['Arquear la lumbar']),
    E('ref_knee_stretch', 'Knee Stretches (espalda redonda)', 'reformer', 2, 'integracion', 'arrodillado', '8 repeticiones',
      'e:empuja el carro con las piernas|i:vuelve', ['glúteo mayor', 'transverso', 'serrato'],
      ['rodillas_apoyo', 'apoyo_manos_carga_parcial', 'escapula_estabilidad'], muelles='1 rojo + 1 azul',
      claves=['El tronco no se mueve'], errores=['Mover la columna']),
    E('ref_rowing', 'Rowing sentado (de frente)', 'reformer', 1, 'fuerza', 'sentado', '6–8 repeticiones',
      'e:tira de las correas|i:vuelve', ['trapecio inferior', 'dorsal ancho', 'extensores torácicos'],
      ['escapula_estabilidad'], muelles='1 azul', sim={'simulador': 'hombro_straps', 'angulo_hombro_deg': 90},
      claves=['Sentado sobre los isquiones'], errores=['Elevar los hombros']),
    E('ref_mermaid', 'Mermaid en Reformer', 'reformer', 1, 'integracion', 'sentado', '3 por lado',
      'i:inclina deslizando el carro|e:vuelve', ['intercostales', 'dorsal ancho', 'cuadrado lumbar'],
      ['inclinacion_lateral', 'respiracion'], muelles='1 azul', claves=['Isquiones anclados'], errores=['Rotar el tronco']),
    E('ref_scooter', 'Scooter de pie', 'reformer', 2, 'fuerza', 'de_pie_unipodal', '8 por lado',
      'e:empuja el carro hacia atrás|i:vuelve', ['glúteo mayor', 'cuádriceps', 'equilibrio'],
      ['monopodal_carga', 'asimetrico', 'cadena_cerrada_mmii', 'apoyo_manos_carga_parcial'], muelles='1 rojo',
      sim={'simulador': None}, claves=['Rodilla de apoyo sobre el segundo dedo'], errores=['Valgo de rodilla']),
    E('ref_arms_supine', 'Arm series en supino', 'reformer', 1, 'fuerza', 'supino', '8 por ejercicio',
      'e:tira de las correas hacia las caderas|i:vuelve', ['dorsal ancho', 'tríceps', 'escápula'],
      ['supino', 'escapula_estabilidad'], muelles='1 azul', sim={'simulador': 'hombro_straps', 'angulo_hombro_deg': 90},
      claves=['Costillas cerradas'], errores=['Arquear al subir los brazos']),
]
# ================= CADILLAC =================
N += [
    E('cad_roll_down', 'Roll down con barra push-through', 'cadillac', 1, 'calentamiento', 'sentado', '5 repeticiones',
      'e:articula hacia atrás|i:mantiene|e:vuelve', ['transverso', 'movilidad segmentaria'], ['respiracion'], muelles='1 amarillo',
      claves=['El muelle asiste la vuelta'], errores=['Tirar con los brazos']),
    E('cad_leg_springs', 'Leg springs en supino (frog y círculos)', 'cadillac', 1, 'fuerza', 'supino', '8 por ejercicio',
      'e:baja las piernas|i:sube', ['glúteo mayor', 'isquiotibiales', 'aductores'], ['supino', 'control_neutro', 'palanca_larga_piernas'],
      muelles='2 amarillo', sim={'simulador': 'palanca_piernas', 'angulo_cadera_deg': 60, 'flexion_rodilla_deg': 0},
      claves=['Sacro pesado'], errores=['Despegar la pelvis']),
    E('cad_side_leg_springs', 'Leg springs en decúbito lateral', 'cadillac', 1, 'fuerza', 'decubito_lateral', '8–10 por lado',
      'e:baja la pierna contra el muelle|i:vuelve', ['glúteo medio', 'aductores'], ['gluteo_medio', 'asimetrico', 'control_neutro'],
      muelles='1 amarillo', claves=['Cadera sobre cadera'], errores=['Rodar la pelvis']),
    E('cad_swan', 'Swan con push-through', 'cadillac', 1, 'integracion', 'prono', '5 repeticiones',
      'i:extiende la columna con la barra|e:vuelve', ['extensores torácicos', 'trapecio inferior', 'serrato'],
      ['prono', 'extension_espinal', 'overhead', 'escapula_estabilidad'], muelles='1 azul',
      claves=['El muelle desde arriba asiste'], errores=['Bisagra lumbar']),
    E('cad_cat_stretch', 'Cat stretch de rodillas', 'cadillac', 2, 'integracion', 'arrodillado', '4 repeticiones',
      'e:redondea empujando la barra|i:alarga', ['movilidad segmentaria', 'transverso', 'serrato'],
      ['rodillas_apoyo', 'apoyo_manos_carga_parcial', 'extension_espinal'], muelles='1 azul',
      claves=['Del coxis a la cabeza'], errores=['Hundir las escápulas']),
    E('cad_arm_springs', 'Arm springs de pie', 'cadillac', 1, 'fuerza', 'de_pie', '8 por ejercicio',
      'e:tira de los muelles|i:vuelve', ['dorsal ancho', 'trapecio inferior', 'escápula'], ['escapula_estabilidad', 'control_neutro'],
      muelles='1 amarillo', sim={'simulador': 'hombro_straps', 'angulo_hombro_deg': 90},
      claves=['Pelvis neutra de pie'], errores=['Arquear al tirar']),
    E('cad_chest_expansion', 'Chest expansion de rodillas', 'cadillac', 1, 'fuerza', 'arrodillado', '4 repeticiones',
      'i:brazos atrás y gira la cabeza a ambos lados|e:vuelve', ['trapecio inferior', 'extensores torácicos', 'tríceps'],
      ['rodillas_apoyo', 'escapula_estabilidad'], muelles='1 amarillo',
      claves=['Pecho abierto sin arquear'], errores=['Inclinarse hacia atrás']),
    E('cad_teaser', 'Teaser con push-through', 'cadillac', 2, 'core', 'supino', '4 repeticiones',
      'e:sube con ayuda de la barra|i:baja', ['recto abdominal', 'flexores de cadera'], ['supino', 'flexion_espinal_cargada', 'palanca_larga_piernas'],
      muelles='1 azul', sim={'simulador': 'flexion_tronco'}, claves=['La barra asiste'], errores=['Tirar con los brazos']),
    E('cad_breathing', 'Breathing en Cadillac', 'cadillac', 3, 'core', 'supino', '4 repeticiones',
      'i:ritmada en 5 tiempos|e:ritmada en 5 tiempos', ['transverso', 'respiración'], ['inversion', 'flexion_espinal_cargada'],
      muelles='2 azul', claves=['Peso en los hombros, no en el cuello'], errores=['Perder la elongación']),
    E('cad_tower', 'Tower', 'cadillac', 3, 'integracion', 'supino', '4 repeticiones',
      'i:sube la pelvis empujando la barra|e:articula de vuelta', ['isquiotibiales', 'movilidad segmentaria'],
      ['inversion', 'flexion_espinal_cargada'], muelles='1 rojo', claves=['Articulación vértebra a vértebra'], errores=['Peso en el cuello']),
]
# ================= SILLA =================
N += [
    E('chair_mermaid', 'Mermaid sentado en Silla', 'silla', 1, 'integracion', 'sentado', '3 por lado',
      'i:baja el pedal inclinando|e:vuelve', ['intercostales', 'dorsal ancho', 'cuadrado lumbar'], ['inclinacion_lateral'],
      muelles='1 azul', claves=['Isquiones anclados'], errores=['Rotar el tronco']),
    E('chair_standing_pump', 'Standing leg pump', 'silla', 2, 'fuerza', 'de_pie_unipodal', '8 por pierna',
      'e:baja el pedal|i:sube con control', ['glúteo medio', 'cuádriceps', 'equilibrio'],
      ['monopodal_carga', 'asimetrico', 'cadena_cerrada_mmii'], muelles='1 rojo',
      sim={'simulador': 'pedal_silla', 'flexion_rodilla_deg': 45},
      claves=['Pelvis nivelada', 'Rodilla de apoyo sin valgo'], errores=['Inclinarse hacia la pierna que trabaja']),
    E('chair_triceps_press', 'Triceps press sentado', 'silla', 1, 'fuerza', 'sentado', '8 repeticiones',
      'e:baja el pedal|i:sube', ['tríceps', 'serrato', 'escápula'], ['apoyo_manos_carga_parcial', 'escapula_estabilidad'],
      muelles='1 azul', claves=['Hombros abajo'], errores=['Elevar los hombros']),
    E('chair_spine_stretch', 'Spine stretch en Silla', 'silla', 1, 'integracion', 'sentado', '5 repeticiones',
      'e:flexiona bajando el pedal|i:reconstruye', ['movilidad torácica', 'transverso'], ['apoyo_manos_carga_parcial'],
      muelles='1 azul', claves=['Movilidad dorsal, no lumbar'], errores=['Cargar el peso en las manos']),
]

ids = {e['id'] for e in d['ejercicios']}
for e in N:
    assert e['id'] not in ids, e['id']
    ids.add(e['id'])
d['ejercicios'] += N

# ---------- reglas por patología ----------
P = {p['id']: p for p in d['patologias']}
h = P['hernia_lumbar']
h['excluir']['tags'] += ['rodar_columna']
h['precaucion'].append({'tags': ['rotacion_espinal'], 'modificacion': 'Rotar con elongación axial: el disco queda en descompresión y suele tolerarse sin dolor'})
h['sustituciones'].update({
    'mat_single_leg_stretch': {'por': 'fund_arcos_femur', 'tipo': 'ejercicio'},
    'mat_double_leg_stretch': {'por': 'fund_arcos_femur', 'tipo': 'ejercicio'},
    'mat_criss_cross': {'por': 'fund_costal_oposicion', 'tipo': 'ejercicio'},
    'mat_saw': {'por': 'saw_axial', 'tipo': 'variante'},
    'mat_rolling_ball': {'por': 'fund_superman', 'tipo': 'ejercicio'},
    'mat_teaser_prep': {'por': 'mat_shoulder_bridge', 'tipo': 'ejercicio'},
    'ref_short_box_round': {'por': 'ref_short_box_flat', 'tipo': 'ejercicio'},
    'ref_hundred': {'por': 'mat_toe_taps', 'tipo': 'ejercicio'},
    'cad_teaser': {'por': 'cad_leg_springs', 'tipo': 'ejercicio'},
})
e_ = P['escoliosis']
e_['excluir'] = {'tags': ['rodar_columna'], 'motivo': 'El manual del estudio contraindica rodar sobre la columna en escoliosis'}
e_['priorizar'] += ['inclinacion_lateral', 'rotacion_espinal']
e_['sustituciones'].update({'mat_rolling_ball': {'por': 'rolling_equilibrio', 'tipo': 'variante'},
                            'mat_seal': {'por': 'mat_mermaid', 'tipo': 'ejercicio'}})
f = P['femoropatelar']
f['precaucion'].append({'tags': ['rodillas_apoyo'], 'modificacion': 'Almohadilla bajo las rodillas; evitar si el apoyo sobre la rótula duele'})
f['sustituciones'].update({'ref_scooter': {'por': 'mat_side_up_down', 'tipo': 'ejercicio'}})
s = P['inestabilidad_escapular']
s['priorizar'] += ['cuadrupedia']
s['sustituciones'].update({'mat_leg_pull_front': {'por': 'leg_pull_rodillas', 'tipo': 'variante'},
                           'mat_push_up': {'por': 'push_up_rodillas', 'tipo': 'variante'}})
em = P['embarazo']
em['excluir']['tags'] += ['rodar_columna']
em['priorizar'] += ['cuadrupedia', 'inclinacion_lateral']
em['sustituciones'].update({
    'fund_porteria': {'por': 'fund_gato', 'tipo': 'ejercicio'},
    'mat_swan_neck_roll': {'por': 'fund_superman', 'tipo': 'ejercicio'},
    'mat_natacion_prep': {'por': 'fund_superman', 'tipo': 'ejercicio'},
    'mat_rolling_ball': {'por': 'mat_mermaid', 'tipo': 'ejercicio'},
    'mat_criss_cross': {'por': 'fund_rotacion_lateral', 'tipo': 'ejercicio'},
    'mat_double_leg_stretch': {'por': 'mat_side_circles', 'tipo': 'ejercicio'},
    'cad_swan': {'alternativa_libre': 'Extensión torácica sentada con la barra push-through'},
})
em['nota_manual'] = 'El manual indica evitar el Swan hasta 6–8 semanas después del parto.'

d['version'] = '1.1.0'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
from collections import Counter
print(len(d['ejercicios']), Counter(e['equipo'] for e in d['ejercicios']))
