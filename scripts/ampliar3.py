"""Fase 4: repertorio clásico completo + fundamentos de readaptación + accesorios (banda, fitball, foam, aro)."""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))


def R(s):
    return [{'fase': 'inhala' if p.split(':', 1)[0].strip() == 'i' else 'exhala', 'accion': p.split(':', 1)[1].strip()} for p in s.split('|')]


def M(s):
    return [{'color': p.strip().split(' ')[1], 'n': int(p.strip().split(' ')[0])} for p in s.split('+')] if s else None


def V(id, desc, quita=(), pone=()):
    v = {'id': id, 'descripcion': desc, 'elimina_tags': list(quita)}
    if pone:
        v['anade_tags'] = list(pone)
    return v


CLASICO = 'Repertorio clásico (J. H. Pilates)'
READAP = 'Fundamentos de readaptación'


def E(id, nombre, eq, nivel, bloque, pos, dosis, resp, enfoque, tags, movs, fisica, sim=None, muelles=None,
      variantes=None, claves=None, errores=None, fuente=CLASICO):
    e = {'id': id, 'nombre': nombre, 'equipo': eq, 'nivel': nivel, 'bloque': bloque, 'posicion': pos, 'dosis': dosis}
    if muelles:
        e['muelles'] = M(muelles)
    e.update({'respiracion': R(resp), 'enfoque': enfoque, 'tags': tags, 'biomecanica': sim or {'simulador': None},
              'variantes': variantes or [], 'claves': claves or [], 'errores': errores or [], 'fuente': fuente,
              'movimientos': movs.split(), 'fisica': fisica})
    return e


PP = lambda a, r=0: {'simulador': 'palanca_piernas', 'angulo_cadera_deg': a, 'flexion_rodilla_deg': r}
FT = lambda a: {'simulador': 'flexion_tronco', 'angulo_tronco_deg': a}
HS = lambda a: {'simulador': 'hombro_straps', 'angulo_hombro_deg': a}

N = [
    # =================== MAT · repertorio clásico ===================
    E('mat_single_straight_leg', 'Single Straight Leg Stretch (tijera de isquios)', 'mat', 2, 'core', 'supino', '8-10 cambios',
      'i:dos cambios de pierna|e:dos cambios de pierna', ['recto abdominal', 'transverso', 'isquiotibiales'],
      ['supino', 'cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas', 'asimetrico'], 'flex_tronco flex_cadera ext_cadera ext_rodilla', 'gravedad',
      sim=PP(60), variantes=[V('ssl_cabeza_apoyada', 'Cabeza apoyada y rodilla de abajo flexionada', ['cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas'])],
      claves=['Pierna de abajo solo hasta donde la lumbar no se despega', 'Tirar de la pierna sin hundir el pecho'], errores=['Bajar la pierna demasiado', 'Tirar del cuello con los hombros']),
    E('mat_double_straight_leg', 'Double Straight Leg Stretch (lower lift)', 'mat', 3, 'core', 'supino', '6-8 repeticiones',
      'i:baja las piernas|e:súbelas a la vertical', ['recto abdominal', 'transverso', 'psoas (isométrico)'],
      ['supino', 'cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas', 'presion_intraabdominal_alta'], 'flex_tronco flex_cadera estab_lumbar', 'gravedad',
      sim=PP(45), variantes=[V('dsl_rango_corto', 'Bajar solo hasta 60° con rodillas blandas', ['palanca_larga_piernas'])],
      claves=['El rango lo marca la lumbar, no la pierna', 'Manos detrás de la cabeza sin tirar'], errores=['Lumbar despegada', 'Apnea al subir']),
    E('mat_spine_twist', 'Spine Twist (torsión sentado)', 'mat', 1, 'integracion', 'sentado', '3-4 por lado',
      'e:gira en dos impulsos|i:vuelve al centro creciendo', ['oblicuos', 'multífidos', 'extensores'],
      ['rotacion_espinal', 'asimetrico'], 'rot_tronco estab_pelvis', 'gravedad',
      variantes=[V('spine_twist_silla', 'Sentado en una silla o sobre un cojín si los isquios no dejan verticalizar')],
      claves=['Crecer antes de girar', 'Pelvis quieta y los dos isquiones apoyados'], errores=['Inclinarse hacia atrás', 'Girar solo los brazos']),
    E('mat_neck_pull', 'Neck Pull', 'mat', 3, 'core', 'supino', '4-5 repeticiones',
      'i:enrolla subiendo|e:alarga y estira|i:desenrolla vértebra a vértebra', ['recto abdominal', 'extensores', 'isquiotibiales'],
      ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'flexion_espinal', 'rodar_columna'], 'flex_tronco flex_cadera ext_tronco', 'gravedad',
      sim=FT(70), variantes=[V('neck_pull_brazos_delante', 'Brazos al frente, como un Roll Up')],
      claves=['Las manos sujetan la cabeza, no tiran', 'Piernas activas abiertas al ancho de cadera'], errores=['Tirar del cuello', 'Subir con impulso']),
    E('mat_rollover', 'Rollover', 'mat', 3, 'core', 'supino', '3-4 repeticiones por sentido',
      'i:piernas a 90°|e:lleva las piernas por encima de la cabeza|i:abre|e:desenrolla', ['recto abdominal', 'isquiotibiales', 'extensores (excéntrico)'],
      ['supino', 'inversion', 'flexion_espinal', 'flexion_cadera_profunda', 'rodar_columna'], 'flex_tronco flex_cadera', 'gravedad',
      claves=['El abdomen sube la pelvis, no el impulso de piernas', 'Peso en las escápulas, nunca en el cuello'], errores=['Rodar sobre las cervicales', 'Caer de golpe al bajar']),
    E('mat_corkscrew', 'Corkscrew completo (sacacorchos)', 'mat', 3, 'core', 'supino', '3 por sentido',
      'i:círculo hacia un lado|e:completa el círculo y sube', ['oblicuos', 'transverso', 'aductores'],
      ['supino', 'inversion', 'palanca_larga_piernas', 'rotacion_espinal'], 'flex_cadera rot_tronco estab_lumbar', 'gravedad',
      claves=['Piernas unidas como una sola palanca'], errores=['Perder el peso de los hombros', 'Círculos demasiado grandes']),
    E('mat_teaser', 'Teaser I (la V)', 'mat', 3, 'core', 'sentado_sacro', '3-5 repeticiones',
      'i:prepara|e:sube a la V|i:mantén|e:baja vértebra a vértebra', ['recto abdominal', 'psoas', 'transverso'],
      ['flexion_espinal_cargada', 'palanca_larga_piernas', 'presion_intraabdominal_alta', 'flexion_cadera_profunda'], 'flex_tronco flex_cadera estab_lumbar', 'gravedad',
      sim=PP(45), variantes=[V('teaser_rodillas', 'Teaser con rodillas flexionadas y pies apoyados', ['palanca_larga_piernas'])],
      claves=['Pecho abierto en la V', 'Equilibrio justo detrás de los isquiones'], errores=['Subir con impulso', 'Hombros encogidos']),
    E('mat_jackknife', 'Jackknife (navaja)', 'mat', 3, 'fuerza', 'supino', '3 repeticiones',
      'i:rollover|e:proyecta las piernas al techo|i:mantén|e:baja vértebra a vértebra', ['recto abdominal', 'glúteo mayor', 'extensores'],
      ['supino', 'inversion', 'flexion_espinal', 'palanca_larga_piernas', 'presion_intraabdominal_alta'], 'flex_tronco ext_cadera estab_lumbar', 'gravedad',
      claves=['Brazos presionando el suelo', 'Subir en vertical sin cargar el cuello'], errores=['Peso en las cervicales', 'Doblar las caderas al subir']),
    E('mat_single_leg_kick', 'Single Leg Kick (patada con una pierna)', 'mat', 2, 'fuerza', 'prono', '6-8 por pierna',
      'i:dos patadas con una pierna|e:dos con la otra', ['isquiotibiales', 'glúteo mayor', 'extensores (isométrico)'],
      ['prono', 'extension_espinal', 'apoyo_manos_carga_parcial', 'asimetrico'], 'flex_rodilla ext_tronco estab_lumbar', 'gravedad',
      variantes=[V('slk_frente_apoyada', 'Frente apoyada sobre las manos, sin extensión', ['extension_espinal', 'apoyo_manos_carga_parcial'])],
      claves=['Pubis anclado y abdomen hacia dentro', 'Codos bajo los hombros'], errores=['Hundir la lumbar', 'Hombros a las orejas']),
    E('mat_double_leg_kick', 'Double Leg Kick', 'mat', 3, 'integracion', 'prono', '3 por lado',
      'i:tres patadas con las dos piernas|e:extiende brazos y tronco', ['extensores', 'glúteo mayor', 'romboides', 'isquiotibiales'],
      ['prono', 'extension_espinal', 'asimetrico'], 'flex_rodilla ext_tronco ext_hombro retr_escapula', 'gravedad',
      claves=['Abrir el pecho, no aplastar la lumbar', 'Mejilla apoyada al inicio, alternando lado'], errores=['Extensión solo lumbar', 'Talones que no llegan por tensión del cuádriceps']),
    E('mat_swan_dive', 'Swan Dive (cisne completo)', 'mat', 3, 'integracion', 'prono', '4-5 balanceos',
      'i:balancea hacia delante|e:balancea hacia atrás', ['extensores', 'glúteo mayor', 'isquiotibiales'],
      ['prono', 'extension_espinal', 'overhead'], 'ext_tronco ext_cadera flex_hombro', 'gravedad',
      claves=['Mantener el arco tenso como una mecedora', 'Prepararlo con Swan y Rocking'], errores=['Colapsar en la lumbar', 'Golpear el pecho contra el suelo']),
    E('mat_rocking', 'Rocking (balanceo en prono)', 'mat', 3, 'integracion', 'prono', '5 balanceos',
      'i:balancea hacia delante|e:balancea hacia atrás', ['extensores', 'cuádriceps (alargamiento)', 'pectoral (alargamiento)'],
      ['prono', 'extension_espinal'], 'ext_tronco ext_cadera ext_hombro', 'gravedad',
      claves=['Los pies empujan las manos para abrir el pecho'], errores=['Rango lumbar sin control', 'Dolor de rodilla al agarrar los tobillos']),
    E('mat_hip_twist', 'Hip Twist (círculos de cadera)', 'mat', 3, 'core', 'sentado_sacro', '3 por sentido',
      'i:círculo hacia un lado|e:completa y sube', ['oblicuos', 'transverso', 'psoas'],
      ['palanca_larga_piernas', 'apoyo_manos_carga_parcial', 'presion_intraabdominal_alta', 'rotacion_espinal'], 'flex_cadera rot_tronco estab_lumbar', 'gravedad',
      sim=PP(60), variantes=[V('hip_twist_rodillas', 'Rodillas flexionadas y círculos pequeños', ['palanca_larga_piernas'])],
      claves=['Pecho alto y hombros lejos de las orejas'], errores=['Hundirse en los hombros', 'Círculos más grandes que el control']),
    E('mat_control_balance', 'Control Balance', 'mat', 3, 'integracion', 'supino', '3 por pierna',
      'i:sube una pierna al techo|e:cambia de pierna', ['glúteo mayor', 'isquiotibiales', 'abdominales'],
      ['supino', 'inversion', 'flexion_espinal', 'asimetrico'], 'flex_tronco ext_cadera flex_cadera', 'gravedad',
      claves=['Desde la posición de Rollover', 'Peso en las escápulas'], errores=['Peso en las cervicales']),
    E('mat_boomerang', 'Boomerang', 'mat', 3, 'integracion', 'sentado', '3-4 repeticiones',
      'i:rueda atrás cruzando piernas|e:sube al Teaser|i:brazos atrás|e:baja y estira', ['abdominales', 'extensores', 'deltoides posterior'],
      ['inversion', 'rodar_columna', 'flexion_espinal_cargada', 'palanca_larga_piernas'], 'flex_tronco flex_cadera ext_hombro', 'gravedad',
      claves=['Ejercicio de transición: fluidez sin perder control'], errores=['Impulso con la cabeza']),
    E('mat_side_bend', 'Side Bend (sirena lateral en apoyo)', 'mat', 3, 'fuerza', 'decubito_lateral', '3 por lado',
      'i:eleva la pelvis en arco|e:baja sin apoyar', ['oblicuos', 'cuadrado lumbar', 'serrato anterior', 'glúteo medio'],
      ['apoyo_manos_carga_alta', 'inclinacion_lateral', 'asimetrico', 'escapula_estabilidad'], 'incl_tronco abd_cadera estab_lateral', 'gravedad',
      variantes=[V('side_bend_rodillas', 'Plancha lateral en rodillas y antebrazo', ['apoyo_manos_carga_alta'], ['apoyo_manos_carga_parcial'])],
      claves=['Empujar el suelo con la mano', 'Pelvis en el plano frontal'], errores=['Hundir el hombro', 'Rotar el tronco']),
    E('mat_leg_pull_back', 'Leg Pull Back (plancha invertida)', 'mat', 3, 'fuerza', 'plancha', '3 por pierna',
      'i:eleva una pierna|e:bájala alargando', ['glúteo mayor', 'isquiotibiales', 'deltoides posterior', 'tríceps'],
      ['apoyo_manos_carga_alta', 'asimetrico', 'escapula_estabilidad'], 'ext_cadera ext_hombro estab_lumbar', 'gravedad',
      variantes=[V('lpb_mesa', 'Puente invertido con rodillas flexionadas (mesa)', ['apoyo_manos_carga_alta'], ['apoyo_manos_carga_parcial'])],
      claves=['Dedos hacia los pies', 'Pelvis alta sin hiperextender codos'], errores=['Hombros hacia delante', 'Pelvis que cae']),
    E('mat_bicycle', 'Bicycle (bicicleta en hombros)', 'mat', 3, 'core', 'supino', '5 por sentido',
      'i:una pierna baja|e:la otra flexiona', ['glúteo mayor', 'isquiotibiales', 'psoas'],
      ['supino', 'inversion', 'asimetrico'], 'ext_cadera flex_cadera flex_rodilla', 'gravedad',
      claves=['Pelvis sostenida por las manos'], errores=['Peso en el cuello']),

    # =================== MAT · fundamentos de readaptación ===================
    E('fund_respiracion', 'Respiración costolateral', 'mat', 1, 'calentamiento', 'supino', '6-8 respiraciones',
      'i:expande las costillas a los lados|e:cierra las costillas y activa el transverso', ['diafragma', 'transverso', 'intercostales'],
      ['supino', 'respiracion', 'control_neutro'], 'estab_lumbar', 'gravedad', fuente=READAP,
      variantes=[V('resp_sentado', 'Sentado con banda alrededor de las costillas', ['supino'])],
      claves=['Manos en las costillas bajas para notar la expansión', 'Hombros y cuello quietos'], errores=['Respiración apical (hombros que suben)', 'Abdomen que se abomba al exhalar']),
    E('fund_basculacion', 'Basculación pélvica (pelvic tilt)', 'mat', 1, 'calentamiento', 'supino', '8 repeticiones',
      'i:pelvis a neutro|e:retroversión suave', ['transverso', 'suelo pélvico', 'multífidos'],
      ['supino', 'control_neutro'], 'estab_lumbar', 'gravedad', fuente=READAP,
      claves=['Movimiento pequeño, solo pelvis', 'Encontrar neutro: EIAS y pubis en el mismo plano'], errores=['Empujar con los pies', 'Apretar glúteos']),
    E('fund_chin_tuck', 'Flexión craneocervical (chin tuck)', 'mat', 1, 'calentamiento', 'supino', '10 × 10 s',
      'i:prepara|e:asiente sin despegar la cabeza', ['flexores cervicales profundos (largo del cuello)'],
      ['supino', 'control_neutro'], 'flex_cervical', 'gravedad', fuente=READAP,
      claves=['Gesto de decir «sí» pequeño', 'El ECM debe quedar relajado'], errores=['Despegar la cabeza', 'Apretar la mandíbula']),
    E('fund_dead_bug', 'Dead bug', 'mat', 1, 'core', 'supino', '8 por lado',
      'i:prepara en mesa|e:extiende brazo y pierna contrarios|i:vuelve', ['transverso', 'oblicuos', 'serrato'],
      ['supino', 'control_neutro', 'asimetrico', 'overhead'], 'estab_lumbar flex_hombro ext_cadera ext_rodilla', 'gravedad', fuente=READAP,
      sim=PP(60, 30), variantes=[V('dead_bug_talon', 'Solo deslizar el talón por el suelo, brazos abajo', ['overhead'])],
      claves=['La lumbar no cambia de posición', 'Exhalar al alejar el segmento'], errores=['Arquear la lumbar', 'Ir demasiado rápido']),
    E('fund_clam', 'Clam (almeja)', 'mat', 1, 'fuerza', 'decubito_lateral', '12-15 por lado',
      'e:abre la rodilla|i:cierra', ['glúteo medio', 'rotadores externos', 'glúteo menor'],
      ['decubito_lateral', 'gluteo_medio', 'asimetrico'], 'rot_ext_cadera abd_cadera estab_pelvis', 'gravedad', fuente=READAP,
      variantes=[V('clam_banda', 'Con minibanda sobre las rodillas')],
      claves=['Pelvis apilada, sin rodar hacia atrás', 'Pies juntos'], errores=['Rotar la pelvis', 'Tirar con el TFL (cadera flexionada)']),
    E('fund_puente_unipodal', 'Puente a una pierna', 'mat', 2, 'fuerza', 'supino', '8 por pierna',
      'e:eleva la pelvis|i:baja', ['glúteo mayor', 'isquiotibiales', 'glúteo medio'],
      ['supino', 'asimetrico', 'gluteo_medio', 'cadena_cerrada_mmii'], 'ext_cadera estab_pelvis', 'gravedad', fuente=READAP,
      claves=['Pelvis nivelada (vaso de agua en la pelvis)', 'Talón cerca de la nalga'], errores=['Caída de la pelvis del lado libre', 'Calambre de isquios: acercar el talón']),
    E('fund_plancha_lateral', 'Plancha lateral en rodillas', 'mat', 1, 'fuerza', 'decubito_lateral', '3 × 15-20 s por lado',
      'i:prepara|e:eleva la pelvis y mantén respirando', ['oblicuos', 'cuadrado lumbar', 'glúteo medio', 'serrato'],
      ['decubito_lateral', 'apoyo_manos_carga_parcial', 'asimetrico', 'escapula_estabilidad'], 'estab_lateral abd_cadera', 'gravedad', fuente=READAP,
      claves=['Codo bajo el hombro', 'Cabeza, pelvis y rodillas alineadas'], errores=['Hundir el hombro', 'Pelvis hacia atrás']),
    E('fund_hover', 'Cuadrupedia con rodillas flotantes (hover)', 'mat', 2, 'core', 'cuadrupedia', '3-5 × 10 s',
      'i:prepara|e:despega las rodillas 2 cm|i:mantén', ['transverso', 'serrato anterior', 'cuádriceps'],
      ['cuadrupedia', 'apoyo_manos_carga_parcial', 'escapula_estabilidad'], 'estab_lumbar protr_escapula', 'gravedad', fuente=READAP,
      claves=['Espalda como una mesa', 'Empujar el suelo'], errores=['Subir la pelvis', 'Escápula alada']),
    E('fund_sentadilla_pared', 'Sentadilla en pared', 'mat', 1, 'fuerza', 'de_pie', '8-10 repeticiones',
      'i:baja deslizando por la pared|e:sube empujando el suelo', ['cuádriceps', 'glúteo mayor', 'aductores'],
      ['cadena_cerrada_mmii'], 'ext_rodilla ext_cadera', 'gravedad', fuente=READAP,
      sim={'simulador': 'rodilla_sentadilla', 'flexion_rodilla_deg': 60},
      variantes=[V('sentadilla_silla', 'Sentarse y levantarse de una silla (sit-to-stand)')],
      claves=['Rodillas en la línea del segundo dedo', 'Bajar hasta donde no duela (≤60° en femoropatelar)'], errores=['Valgo de rodilla', 'Talones que despegan']),
    E('fund_talones', 'Elevación de talones', 'mat', 1, 'fuerza', 'de_pie', '3 × 12-15',
      'e:sube a puntillas|i:baja lento (3 s)', ['tríceps sural', 'tibial posterior', 'peroneos'],
      ['cadena_cerrada_mmii', 'carga_tobillo'], 'flex_plantar', 'gravedad', fuente=READAP,
      variantes=[V('talones_unipodal', 'A una pierna sobre un escalón (excéntrico)', pone=['monopodal_carga'])],
      claves=['Peso entre primer y segundo dedo', 'Bajada lenta'], errores=['Tobillo que se va hacia fuera']),
    E('fund_unipodal', 'Equilibrio unipodal', 'mat', 1, 'integracion', 'de_pie_unipodal', '3 × 30 s por pierna',
      'i:respira con calma|e:crece y mantén', ['glúteo medio', 'musculatura intrínseca del pie', 'peroneos'],
      ['monopodal_carga', 'gluteo_medio', 'asimetrico'], 'estab_pelvis', 'gravedad', fuente=READAP,
      variantes=[V('unipodal_apoyo', 'Con una mano en la pared', ['monopodal_carga'])],
      claves=['Trípode del pie', 'Pelvis nivelada'], errores=['Cadera que se va hacia fuera', 'Bloquear la rodilla']),
    E('fund_wall_slide', 'Deslizamiento en pared (wall slide)', 'mat', 1, 'calentamiento', 'de_pie', '8-10 repeticiones',
      'i:desliza los antebrazos hacia arriba|e:baja llevando las escápulas hacia abajo', ['serrato anterior', 'trapecio inferior'],
      ['overhead', 'escapula_estabilidad'], 'flex_hombro protr_escapula depr_escapula', 'gravedad', fuente=READAP,
      claves=['Antebrazos en la pared, costillas cerradas', 'Subir solo hasta donde no duele'], errores=['Encoger hombros', 'Arquear la lumbar']),

    # =================== MAT · accesorios ===================
    E('acc_banda_rot_ext', 'Rotación externa de hombro con banda', 'mat', 1, 'fuerza', 'sentado', '3 × 12 por lado',
      'e:abre el antebrazo|i:vuelve lento', ['infraespinoso', 'redondo menor', 'trapecio medio'],
      ['escapula_estabilidad', 'asimetrico'], 'rot_ext_hombro retr_escapula', 'banda', fuente=READAP,
      claves=['Toalla entre el codo y el costado', 'Escápula quieta'], errores=['Separar el codo', 'Inclinar el tronco']),
    E('acc_banda_remo', 'Remo con banda', 'mat', 1, 'fuerza', 'sentado', '3 × 12',
      'e:tira de la banda|i:vuelve controlando', ['romboides', 'trapecio medio', 'dorsal ancho'],
      ['escapula_estabilidad'], 'ext_hombro retr_escapula', 'banda', fuente=READAP,
      claves=['Primero la escápula, luego el codo', 'Crecer en la columna'], errores=['Tirar con los hombros hacia las orejas']),
    E('acc_banda_extension_toracica', 'Apertura con banda (pull apart)', 'mat', 1, 'calentamiento', 'sentado', '12 repeticiones',
      'e:abre la banda|i:cierra', ['romboides', 'deltoides posterior', 'extensores torácicos'],
      ['escapula_estabilidad'], 'abd_hombro_h retr_escapula ext_tronco', 'banda', fuente=READAP,
      claves=['Brazos a la altura del pecho'], errores=['Proyectar las costillas']),
    E('acc_fitball_puente', 'Puente con flexión de rodillas en fitball', 'mat', 2, 'fuerza', 'supino', '8-10 repeticiones',
      'e:eleva la pelvis y recoge la pelota|i:estira y baja', ['isquiotibiales', 'glúteo mayor', 'transverso'],
      ['supino', 'cadena_cerrada_mmii'], 'ext_cadera flex_rodilla estab_lumbar', 'fitball', fuente='Abdominales con balón',
      variantes=[V('fitball_puente_isometrico', 'Solo puente mantenido con los talones en la pelota')],
      claves=['Pelvis alta durante todo el recorrido'], errores=['Pelvis que cae al recoger', 'Arquear la lumbar']),
    E('acc_fitball_extension', 'Extensión de espalda sobre fitball', 'mat', 1, 'fuerza', 'prono', '8 repeticiones',
      'i:alarga sobre la pelota|e:extiende hasta la horizontal', ['extensores', 'glúteo mayor'],
      ['prono', 'extension_espinal'], 'ext_tronco ext_cadera', 'fitball', fuente='Abdominales con balón',
      claves=['Solo hasta la línea recta, sin hiperextender', 'Pies anclados en la pared'], errores=['Hiperextensión lumbar']),
    E('acc_fitball_curl', 'Curl abdominal sobre fitball', 'mat', 2, 'core', 'supino', '10 repeticiones',
      'i:alarga sobre la pelota|e:enrolla hasta las escápulas', ['recto abdominal', 'oblicuos'],
      ['flexion_espinal_cargada', 'cabeza_elevada'], 'flex_tronco', 'fitball', fuente='Abdominales con balón',
      claves=['La pelota permite empezar en extensión: rango completo'], errores=['Tirar del cuello', 'Rebotar sobre la pelota']),
    E('acc_foam_dead_bug', 'Dead bug sobre foam roller', 'mat', 2, 'core', 'supino', '6 por lado',
      'i:prepara|e:extiende brazo y pierna contrarios', ['transverso', 'oblicuos', 'estabilizadores profundos'],
      ['supino', 'control_neutro', 'asimetrico', 'overhead'], 'estab_lumbar flex_hombro ext_cadera', 'rulo', fuente='Foam Roller Workbook',
      claves=['Rulo a lo largo de la columna, cabeza apoyada', 'Pies en el suelo para empezar'], errores=['Caerse a un lado: reducir el rango']),
    E('acc_foam_angels', 'Ángeles sobre foam roller (apertura pectoral)', 'mat', 1, 'calentamiento', 'supino', '8 repeticiones',
      'i:abre los brazos en arco|e:vuelve', ['pectoral mayor y menor (alargamiento)', 'trapecio inferior'],
      ['supino', 'overhead', 'escapula_estabilidad'], 'abd_hombro flex_hombro retr_escapula', 'rulo', fuente='Foam Roller Workbook',
      claves=['Costillas cerradas', 'Dorso de las manos cerca del suelo'], errores=['Arquear la lumbar para ganar rango']),
    E('acc_aro_press', 'Presión de aro con brazos (chest press)', 'mat', 1, 'fuerza', 'sentado', '10 × 3 s',
      'e:aprieta el aro|i:suelta', ['pectoral mayor', 'serrato anterior'],
      ['escapula_estabilidad'], 'add_hombro protr_escapula', 'aro', fuente=READAP,
      claves=['Codos ligeramente flexionados', 'Columna larga'], errores=['Encoger hombros']),

    # =================== REFORMER ===================
    E('ref_footwork_unipodal', 'Footwork a una pierna', 'reformer', 1, 'fuerza', 'supino', '8-10 por pierna',
      'e:empuja|i:vuelve controlando', ['cuádriceps', 'glúteo mayor', 'glúteo medio'],
      ['supino', 'cadena_cerrada_mmii', 'asimetrico'], 'ext_rodilla ext_cadera estab_pelvis', 'carro_empuje', muelles='2 rojo',
      sim={'simulador': 'rodilla_reformer', 'flexion_rodilla_inicial_deg': 90, 'flexion_rodilla_final_deg': 0},
      claves=['Pelvis nivelada', 'Rodilla alineada con el segundo dedo'], errores=['Rotar la pelvis', 'Bloquear la rodilla al final']),
    E('ref_running', 'Running (prancing)', 'reformer', 1, 'calentamiento', 'supino', '20-30 alternancias',
      'i:cuatro alternancias|e:cuatro alternancias', ['tríceps sural', 'cuádriceps'],
      ['supino', 'cadena_cerrada_mmii', 'carga_tobillo'], 'flex_plantar ext_rodilla', 'carro_empuje', muelles='2 rojo + 1 azul',
      claves=['Carro quieto: solo cambian los talones'], errores=['Hiperextender la rodilla']),
    E('ref_side_footwork', 'Footwork en decúbito lateral', 'reformer', 1, 'fuerza', 'decubito_lateral', '10 por lado',
      'e:empuja con la pierna de arriba|i:vuelve', ['glúteo medio', 'glúteo mayor', 'cuádriceps'],
      ['decubito_lateral', 'gluteo_medio', 'asimetrico', 'cadena_cerrada_mmii'], 'ext_rodilla ext_cadera estab_lateral', 'carro_empuje', muelles='1 rojo',
      claves=['Pelvis apilada', 'Talón en la barra a la altura de la cadera'], errores=['Rotar la pelvis', 'Rodilla hacia el suelo']),
    E('ref_coordination', 'Coordination', 'reformer', 2, 'core', 'supino', '5-6 repeticiones',
      'e:estira brazos y piernas|i:abre y cierra piernas|e:flexiona rodillas|i:vuelve', ['recto abdominal', 'tríceps', 'aductores'],
      ['supino', 'cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas'], 'flex_tronco ext_hombro ext_rodilla add_cadera', 'correas', muelles='1 rojo + 1 azul',
      sim=PP(60), claves=['Mantener la curva del tronco durante todo el ejercicio'], errores=['Bajar las piernas más que el control']),
    E('ref_backstroke', 'Backstroke', 'reformer', 3, 'core', 'supino', '4-5 repeticiones',
      'i:brazos y piernas al techo|e:abre en círculo y cierra', ['recto abdominal', 'dorsal ancho', 'aductores'],
      ['supino', 'cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas', 'overhead'], 'flex_tronco abd_hombro add_hombro flex_cadera', 'correas', muelles='1 rojo',
      sim=HS(150), claves=['Círculo simultáneo de brazos y piernas'], errores=['Perder la flexión de tronco al abrir']),
    E('ref_teaser_straps', 'Teaser con correas', 'reformer', 3, 'core', 'supino', '3-4 repeticiones',
      'i:prepara|e:sube a la V con las correas|i:mantén|e:baja', ['recto abdominal', 'psoas', 'dorsal ancho'],
      ['flexion_espinal_cargada', 'palanca_larga_piernas', 'presion_intraabdominal_alta', 'flexion_cadera_profunda'], 'flex_tronco flex_cadera ext_hombro', 'correas', muelles='1 azul',
      sim=PP(45), claves=['El muelle ligero hace el ejercicio más exigente'], errores=['Tirar de las correas en lugar de subir con el abdomen']),
    E('ref_long_spine', 'Long Spine', 'reformer', 3, 'core', 'supino', '3 por sentido',
      'i:piernas por encima de la cabeza|e:desenrolla con las piernas abiertas', ['abdominales', 'isquiotibiales', 'glúteo mayor'],
      ['supino', 'inversion', 'flexion_espinal', 'rodar_columna', 'palanca_larga_piernas'], 'flex_tronco flex_cadera ext_cadera', 'correas', muelles='2 rojo',
      claves=['Peso en escápulas', 'Desenrollar vértebra a vértebra resistiendo el muelle'], errores=['Cargar el cuello']),
    E('ref_rowing_back', 'Rowing de espaldas (round back)', 'reformer', 2, 'fuerza', 'sentado', '4 repeticiones',
      'i:redondea hacia atrás|e:abre los brazos y vuelve', ['abdominales', 'deltoides', 'trapecio'],
      ['flexion_espinal', 'escapula_estabilidad'], 'flex_tronco abd_hombro', 'correas', muelles='1 azul',
      claves=['C de la columna antes de mover los brazos'], errores=['Inclinarse hacia atrás sin curva']),
    E('ref_short_box_twist', 'Short Box: twist', 'reformer', 2, 'core', 'sentado', '3 por lado',
      'i:gira creciendo|e:vuelve al centro', ['oblicuos', 'multífidos'],
      ['rotacion_espinal', 'asimetrico'], 'rot_tronco estab_pelvis', 'caja', muelles='2 rojo',
      claves=['Pies bajo la correa', 'Pelvis quieta'], errores=['Rotar desde la pelvis']),
    E('ref_short_box_side', 'Short Box: side stretch', 'reformer', 2, 'core', 'sentado', '3 por lado',
      'i:inclina hacia un lado|e:vuelve con los oblicuos', ['oblicuos', 'cuadrado lumbar'],
      ['inclinacion_lateral', 'asimetrico'], 'incl_tronco estab_pelvis', 'caja', muelles='2 rojo',
      claves=['Inclinar en el plano frontal, sin rotar'], errores=['Colapsar el lado corto']),
    E('ref_down_stretch', 'Down Stretch', 'reformer', 2, 'integracion', 'arrodillado', '4-5 repeticiones',
      'i:empuja el carro con las caderas|e:vuelve', ['extensores', 'serrato', 'glúteo mayor'],
      ['rodillas_apoyo', 'extension_espinal', 'apoyo_manos_carga_parcial', 'escapula_estabilidad'], 'ext_tronco ext_cadera flex_hombro', 'carro_inestable', muelles='1 rojo + 1 azul',
      claves=['Extensión torácica, pecho entre los brazos'], errores=['Bisagra lumbar']),
    E('ref_up_stretch', 'Up Stretch', 'reformer', 3, 'core', 'plancha', '4-5 repeticiones',
      'i:empuja el carro desde la V invertida|e:vuelve', ['abdominales', 'serrato anterior', 'tríceps'],
      ['apoyo_manos_carga_alta', 'flexion_cadera_profunda', 'presion_intraabdominal_alta', 'escapula_estabilidad'], 'flex_hombro_ext protr_escapula flex_cadera', 'carro_inestable', muelles='1 rojo + 1 azul',
      sim={'simulador': 'hombro_cadena_cerrada'}, claves=['Hombros sobre las manos al volver'], errores=['Hundir la escápula']),
    E('ref_swan', 'Swan en Reformer', 'reformer', 2, 'integracion', 'prono_long_box', '4 repeticiones',
      'i:empuja la barra y extiende|e:vuelve alargando', ['extensores', 'tríceps', 'serrato'],
      ['prono', 'extension_espinal', 'apoyo_manos_carga_parcial'], 'ext_tronco ext_codo flex_hombro_ext', 'carro_inestable', muelles='1 rojo',
      claves=['Pelvis anclada en la caja'], errores=['Extensión solo lumbar']),
    E('ref_kneeling_arms', 'Kneeling arms (serie de brazos de rodillas)', 'reformer', 2, 'fuerza', 'arrodillado', '8 por serie',
      'e:tira de las correas|i:vuelve controlando', ['deltoides', 'bíceps', 'core'],
      ['rodillas_apoyo', 'escapula_estabilidad', 'control_neutro'], 'flex_hombro abd_hombro estab_lumbar', 'correas', muelles='1 azul',
      sim=HS(90), claves=['Pelvis neutra y glúteos activos'], errores=['Inclinarse hacia atrás para compensar']),
    E('ref_chest_expansion', 'Chest expansion en Reformer', 'reformer', 2, 'fuerza', 'arrodillado', '5 repeticiones',
      'i:tira hacia atrás y gira la cabeza|e:vuelve', ['dorsal ancho', 'tríceps', 'trapecio inferior'],
      ['rodillas_apoyo', 'escapula_estabilidad'], 'ext_hombro depr_escapula rot_cervical', 'correas', muelles='1 azul',
      sim=HS(30), claves=['Brazos largos detrás del cuerpo'], errores=['Inclinar el tronco hacia delante']),
    E('ref_thigh_stretch', 'Thigh stretch en Reformer', 'reformer', 2, 'fuerza', 'arrodillado', '4 repeticiones',
      'i:bisagra atrás|e:vuelve con los muslos', ['cuádriceps (excéntrico)', 'abdominales'],
      ['rodillas_apoyo', 'control_neutro'], 'ext_cadera flex_rodilla estab_lumbar', 'correas', muelles='1 azul',
      claves=['Línea recta de rodillas a cabeza'], errores=['Doblar las caderas']),
    E('ref_lunge', 'Lunge en Reformer (estiramiento de psoas)', 'reformer', 1, 'calentamiento', 'de_pie', '3 × 20 s por lado',
      'i:desliza el carro|e:vuelve', ['psoas (alargamiento)', 'glúteo mayor', 'cuádriceps'],
      ['cadena_cerrada_mmii', 'asimetrico'], 'ext_cadera flex_rodilla', 'carro_inestable', muelles='2 rojo',
      claves=['Pelvis en retroversión suave', 'Rodilla delantera sobre el tobillo'], errores=['Arquear la lumbar']),
    E('ref_side_splits', 'Side splits', 'reformer', 2, 'fuerza', 'de_pie', '8 repeticiones',
      'i:abre el carro|e:cierra con aductores', ['aductores', 'glúteo medio', 'transverso'],
      ['cadena_cerrada_mmii', 'gluteo_medio'], 'abd_cadera add_cadera estab_pelvis', 'carro_inestable', muelles='1 rojo',
      claves=['Peso centrado', 'Rodillas desbloqueadas'], errores=['Inclinarse a un lado']),
    E('ref_front_splits', 'Front splits', 'reformer', 3, 'fuerza', 'de_pie', '5 por lado',
      'i:desliza el carro atrás|e:vuelve', ['glúteo mayor', 'cuádriceps', 'psoas (alargamiento)'],
      ['cadena_cerrada_mmii', 'monopodal_carga', 'flexion_rodilla_profunda_carga', 'asimetrico'], 'ext_cadera flex_rodilla estab_pelvis', 'carro_inestable', muelles='1 rojo',
      claves=['Tronco vertical'], errores=['Rodilla delantera en valgo']),
    E('ref_snake', 'Snake / Twist', 'reformer', 3, 'integracion', 'plancha', '3 por lado',
      'i:desliza en espiral|e:vuelve', ['oblicuos', 'serrato', 'dorsal'],
      ['apoyo_manos_carga_alta', 'rotacion_espinal', 'asimetrico', 'escapula_estabilidad'], 'rot_tronco flex_hombro_ext estab_lateral', 'carro_inestable', muelles='1 rojo',
      claves=['Ejercicio avanzado: domina antes Long Stretch y Side Bend'], errores=['Perder el hombro de apoyo']),
    E('ref_star', 'Star', 'reformer', 3, 'fuerza', 'decubito_lateral', '3 por lado',
      'i:abre en estrella|e:vuelve', ['glúteo medio', 'oblicuos', 'serrato'],
      ['apoyo_manos_carga_alta', 'inclinacion_lateral', 'gluteo_medio', 'asimetrico'], 'abd_cadera abd_hombro estab_lateral', 'carro_inestable', muelles='1 rojo',
      claves=['Plancha lateral estable antes de abrir'], errores=['Hundir el hombro']),

    # =================== CADILLAC ===================
    E('cad_roll_back', 'Roll back con barra de enrollar', 'cadillac', 1, 'calentamiento', 'sentado', '5 repeticiones',
      'i:rueda hacia atrás|e:vuelve enrollando', ['abdominales', 'extensores (alargamiento)'],
      ['flexion_espinal'], 'flex_tronco', 'barra_asiste', muelles='1 amarillo',
      claves=['El muelle asiste la vuelta: buena progresión hacia el Roll Up'], errores=['Hombros encogidos']),
    E('cad_push_through_sentado', 'Push-through sentado', 'cadillac', 1, 'integracion', 'sentado', '4 repeticiones',
      'i:empuja la barra hacia delante|e:enrolla y vuelve', ['extensores', 'dorsal ancho', 'isquiotibiales (alargamiento)'],
      ['flexion_espinal', 'overhead'], 'flex_tronco flex_hombro', 'barra_resiste', muelles='1 azul',
      claves=['Crecer antes de flexionar'], errores=['Bloquear codos']),
    E('cad_thigh_stretch', 'Thigh stretch en Cadillac', 'cadillac', 2, 'fuerza', 'arrodillado', '4 repeticiones',
      'i:bisagra atrás|e:vuelve', ['cuádriceps', 'abdominales'],
      ['rodillas_apoyo', 'control_neutro'], 'ext_cadera flex_rodilla estab_lumbar', 'muelles_colgados', muelles='1 azul',
      claves=['Línea recta de rodillas a cabeza'], errores=['Arquear la lumbar']),
    E('cad_short_spine', 'Short spine en Cadillac', 'cadillac', 3, 'core', 'supino', '3-4 repeticiones',
      'i:piernas por encima|e:desenrolla con rodillas flexionadas', ['abdominales', 'extensores'],
      ['supino', 'inversion', 'flexion_espinal', 'rodar_columna'], 'flex_tronco flex_cadera', 'muelles_colgados', muelles='1 rojo',
      claves=['Muelles largos en los pies'], errores=['Cargar el cuello']),
    E('cad_squat_push', 'Sentadilla con push-through (de pie)', 'cadillac', 1, 'fuerza', 'de_pie', '8 repeticiones',
      'i:baja sujetando la barra|e:sube', ['cuádriceps', 'glúteo mayor'],
      ['cadena_cerrada_mmii'], 'ext_rodilla ext_cadera', 'barra_asiste', muelles='1 rojo',
      claves=['La barra da apoyo: útil tras prótesis o en mayores'], errores=['Valgo de rodilla']),

    # =================== SILLA ===================
    E('chair_pike', 'Pike en Silla', 'silla', 3, 'core', 'plancha', '4-5 repeticiones',
      'e:sube la pelvis|i:baja', ['abdominales', 'serrato', 'tríceps'],
      ['apoyo_manos_carga_alta', 'flexion_cadera_profunda', 'presion_intraabdominal_alta', 'inversion'], 'flex_cadera protr_escapula estab_lumbar', 'pedal', muelles='1 rojo',
      claves=['Hombros sobre las manos'], errores=['Escápula alada']),
    E('chair_washer_woman', 'Washer woman (lavandera)', 'silla', 2, 'core', 'de_pie', '4 repeticiones',
      'e:baja el pedal enrollando|i:sube', ['abdominales', 'serrato', 'isquiotibiales (alargamiento)'],
      ['flexion_espinal', 'inversion', 'apoyo_manos_carga_parcial'], 'flex_tronco protr_escapula', 'pedal', muelles='1 rojo',
      claves=['Cabeza relajada'], errores=['Mareo: evitar en hipertensión']),
    E('chair_mountain_climb', 'Mountain climb', 'silla', 3, 'fuerza', 'de_pie_unipodal', '4 por pierna',
      'e:sube|i:baja controlando', ['glúteo mayor', 'cuádriceps', 'isquiotibiales'],
      ['monopodal_carga', 'flexion_rodilla_profunda_carga', 'asimetrico', 'cadena_cerrada_mmii'], 'ext_cadera ext_rodilla estab_pelvis', 'pedal_asiste', muelles='1 rojo',
      sim={'simulador': 'rodilla_sentadilla', 'flexion_rodilla_deg': 100}, claves=['Rodilla alineada'], errores=['Empujarse con el pie de atrás']),
    E('chair_side_leg_press', 'Side leg press en Silla', 'silla', 2, 'fuerza', 'de_pie', '8 por lado',
      'e:baja el pedal con la pierna|i:sube', ['glúteo medio', 'aductores'],
      ['gluteo_medio', 'asimetrico', 'monopodal_carga'], 'add_cadera estab_pelvis', 'pedal', muelles='1 rojo',
      claves=['Pelvis nivelada sobre la pierna de apoyo'], errores=['Inclinar el tronco']),

    # =================== BARREL / SPINE CORRECTOR ===================
    E('bar_short_box', 'Short box en Ladder Barrel', 'barrel', 3, 'core', 'sentado', '4 repeticiones',
      'i:rueda atrás sobre el barril|e:vuelve', ['recto abdominal', 'oblicuos'],
      ['flexion_espinal_cargada'], 'flex_tronco', 'barril',
      claves=['Pies anclados en la escalera'], errores=['Dejarse caer']),
    E('bar_estiramientos', 'Estiramientos de pierna en Ladder Barrel', 'barrel', 1, 'calentamiento', 'de_pie', '3 × 20 s por lado',
      'i:prepara|e:alarga sobre la pierna', ['isquiotibiales', 'aductores'],
      ['flexion_cadera_profunda', 'asimetrico'], 'flex_cadera', 'barril',
      claves=['Columna larga'], errores=['Redondear la lumbar']),
    E('sc_swan', 'Swan en Spine Corrector', 'barrel', 1, 'integracion', 'prono', '5 repeticiones',
      'i:extiende sobre el arco|e:vuelve', ['extensores torácicos', 'glúteo mayor'],
      ['prono', 'extension_espinal'], 'ext_tronco ext_cadera', 'barril',
      claves=['El arco apoya el tronco: extensión asistida'], errores=['Extensión cervical']),
    E('sc_side_kick', 'Serie lateral en Spine Corrector', 'barrel', 1, 'fuerza', 'decubito_lateral', '8 por lado',
      'i:pierna adelante|e:pierna atrás', ['glúteo medio', 'oblicuos'],
      ['decubito_lateral', 'gluteo_medio', 'asimetrico'], 'abd_cadera flex_cadera ext_cadera estab_lateral', 'barril',
      claves=['Costado sobre el arco'], errores=['Rodar la pelvis']),
    E('sc_hundred', 'Hundred en Spine Corrector', 'barrel', 2, 'core', 'supino', '10 series de 10',
      'i:5 bombeos|e:5 bombeos', ['abdominales', 'transverso'],
      ['supino', 'cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas'], 'flex_tronco estab_lumbar', 'barril',
      sim=PP(60), claves=['El arco reduce la exigencia cervical'], errores=['Apnea']),
]

ids = {e['id'] for e in d['ejercicios']}
for e in N:
    assert e['id'] not in ids, e['id']
    ids.add(e['id'])
    for t in e['tags']:
        assert t in d['vocabulario_tags'], (e['id'], t)
d['ejercicios'] += N

# ---------- sustitutos solo para los nuevos (misma lógica de ampliar2) ----------
RIESGO = {'flexion_espinal_cargada', 'flexion_rotacion', 'inversion', 'rodar_columna', 'apoyo_manos_carga_alta', 'presion_intraabdominal_alta',
          'flexion_rodilla_profunda_carga', 'monopodal_carga', 'overhead', 'prono', 'cabeza_elevada', 'palanca_larga_piernas', 'extension_espinal', 'rodillas_apoyo'}
MANUAL = {
    'mat_teaser': ['mat_teaser_prep', 'fund_dead_bug', 'mat_toe_taps'],
    'mat_rollover': ['cad_roll_back', 'mat_spine_stretch', 'fund_arcos_femur'],
    'mat_jackknife': ['mat_shoulder_bridge', 'fund_puente_unipodal'],
    'mat_neck_pull': ['cad_roll_back', 'mat_spine_stretch', 'fund_dead_bug'],
    'mat_side_bend': ['fund_plancha_lateral', 'mat_side_up_down'],
    'mat_leg_pull_back': ['mat_shoulder_bridge', 'fund_puente_unipodal'],
    'ref_up_stretch': ['fund_hover', 'ref_elephant'],
    'ref_snake': ['fund_plancha_lateral', 'ref_mermaid'],
    'ref_star': ['fund_plancha_lateral', 'ref_side_footwork'],
    'chair_pike': ['fund_hover', 'ref_elephant'],
    'chair_mountain_climb': ['fund_sentadilla_pared', 'chair_standing_pump'],
    'ref_front_splits': ['ref_lunge', 'fund_sentadilla_pared'],
}
ex = d['ejercicios']


def sim(a, b):
    s = 2.0 * (a['bloque'] == b['bloque']) + 1.0 * (a['equipo'] == b['equipo']) + 0.5 * (a['posicion'] == b['posicion'])
    s += 1.2 * len({x.lower() for x in a['enfoque']} & {x.lower() for x in b['enfoque']})
    s += 0.6 * len(set(a['tags']) & set(b['tags']) - RIESGO)
    s += 0.8 * len(set(a['movimientos']) & set(b['movimientos']))
    return s


for a in N:
    ra = set(a['tags']) & RIESGO
    cands = []
    for b in ex:
        if b is a or b['nivel'] > a['nivel']:
            continue
        rb = set(b['tags']) & RIESGO
        estricto = rb < ra if ra else not rb
        if not (len(rb) < len(ra) or not ra and not rb):
            continue
        cands.append((sim(a, b) + (3 if estricto else 0), b['id']))
    cands.sort(reverse=True)
    m = MANUAL.get(a['id'], [])
    a['sustitutos'] = (m + [c for _, c in cands if c not in m])[:3]
    for s in a['sustitutos']:
        assert s in ids, (a['id'], s)

# Sustituciones clínicas específicas en patologías clave
P = {p['id']: p for p in d['patologias']}
def sus(pat, mapa):
    P[pat].setdefault('sustituciones', {}).update({k: {'por': v, 'tipo': 'ejercicio'} for k, v in mapa.items()})
sus('hernia_lumbar', {'mat_teaser': 'fund_dead_bug', 'mat_neck_pull': 'fund_dead_bug', 'mat_rollover': 'fund_arcos_femur',
                      'ref_long_spine': 'ref_bridging', 'ref_backstroke': 'fund_dead_bug', 'ref_coordination': 'fund_dead_bug', 'mat_single_straight_leg': 'fund_dead_bug'})
sus('osteoporosis', {'mat_rollover': 'fund_puente_unipodal', 'mat_neck_pull': 'fund_respiracion', 'mat_teaser': 'fund_dead_bug', 'ref_long_spine': 'ref_bridging'})
sus('embarazo', {'mat_single_leg_kick': 'fund_clam', 'mat_double_leg_kick': 'acc_banda_remo', 'acc_fitball_extension': 'fund_hover'})
sus('femoropatelar', {'ref_front_splits': 'ref_side_footwork', 'chair_mountain_climb': 'fund_sentadilla_pared'})
sus('manguito_subacromial', {'mat_side_bend': 'fund_plancha_lateral', 'ref_up_stretch': 'fund_hover', 'ref_snake': 'acc_banda_rot_ext'})
sus('inestabilidad_escapular', {'mat_leg_pull_back': 'fund_puente_unipodal', 'mat_side_bend': 'fund_plancha_lateral', 'chair_pike': 'fund_hover'})

d['version'] = '1.4.0'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
from collections import Counter
print(len(ex), Counter(e['equipo'] for e in ex))
