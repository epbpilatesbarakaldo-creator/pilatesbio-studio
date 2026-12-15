"""Bloque Sculpt: Pilates con pesas (mancuernas y tobilleras ligeras). Aprobado por Andoni el 15/12/2026.

Re-ejecutable: borra los ejercicios con origen 'sculpt' y los vuelve a crear; los cambios en patologías
y vocabulario solo se añaden si faltan. Ejecutar después de los demás scripts de datos:
    python3 scripts/ampliar_sculpt.py src/data/pilatesbio-data.json && python3 scripts/ensenar_build.py

- Tag nuevo carga_externa (pesas o tobilleras). Ningún ejercicio cambia de tags de riesgo por llevar peso:
  se copian los del gesto sin peso (Hundred, dead bug, sentadilla, zancada, side splits…) y se añade este.
- Prioridad para la carga externa en osteoporosis y menopausia (guía DVO 2026, LIFTMOR) y en sarcopenia
  (guía ICFSR 2018: ejercicio de fuerza como tratamiento principal, recomendación fuerte).
- Precaución en cáncer de mama: peso progresivo vigilando el brazo (ensayo PAL, Schmitz 2009: las pesas
  progresivas no empeoraron el linfedema y redujeron las reagudizaciones).
- Sustitutos de los ejercicios nuevos con la misma regla que scripts/sustitutos_patron.py (no cambia los demás).
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sustitutos_patron import sustitutos_de  # noqa: E402

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
T = 'carga_externa'
d['vocabulario_tags'][T] = 'Pesas o tobilleras: carga externa en las manos o en las piernas'
TAGS = set(d['vocabulario_tags'])
ACC, CONT = 'Pilates con accesorios', 'Repertorio contemporáneo'


def R(s):
    return [{'fase': 'inhala' if p.split(':', 1)[0].strip() == 'i' else 'exhala', 'accion': p.split(':', 1)[1].strip()} for p in s.split('|')]


def V(id, desc, quita=(), pone=(), params=None):
    v = {'id': id, 'descripcion': desc, 'elimina_tags': list(quita)}
    if pone: v['anade_tags'] = list(pone)
    if params: v['parametros'] = params
    return v


def E(id, nombre, eq, nivel, bloque, pos, dosis, resp, enfoque, tags, movs, claves, errores, fisica='gravedad',
      rod=None, cad=None, hom=None, muelles=None, variantes=None, fuente=ACC):
    b = {'simulador': None}
    if rod is not None: b['flexion_rodilla_deg'] = rod
    if hom is not None: b['angulo_hombro_deg'] = hom
    if cad is not None: b['flexion_cadera_max_deg'] = cad
    e = {'id': id, 'nombre': nombre, 'equipo': eq, 'nivel': nivel, 'bloque': bloque, 'posicion': pos, 'dosis': dosis}
    if muelles: e['muelles'] = [{'color': c, 'n': n} for n, c in muelles]
    e.update({'respiracion': R(resp), 'enfoque': enfoque, 'tags': [T] + tags, 'biomecanica': b, 'variantes': variantes or [],
              'claves': claves, 'errores': errores, 'fuente': fuente, 'movimientos': movs.split(), 'fisica': fisica,
              'sustitutos': [], 'origen': 'sculpt'})
    return e


N = [
    # ============ De pie: serie de brazos con mancuernas ============
    E('acc_pesas_biceps', 'Bíceps de pie con mancuernas', 'mat', 1, 'fuerza', 'de_pie', '2-3 × 10-12',
      'e:dobla los codos y sube las mancuernas|i:bájalas despacio', ['bíceps', 'braquial', 'transverso'],
      ['escapula_estabilidad', 'control_neutro'], 'flex_codo estab_lumbar',
      ['Codos pegados a los costados', 'Hombros lejos de las orejas', 'Costillas cerradas: el tronco no se balancea'],
      ['Balancear el tronco para subir el peso', 'Adelantar los codos', 'Bloquear la respiración']),
    E('acc_pesas_chest_expansion', 'Chest expansion de pie con mancuernas', 'mat', 1, 'integracion', 'de_pie', '6-8 repeticiones',
      'i:lleva los brazos atrás y gira la cabeza a un lado y al otro|e:vuelve la cabeza al centro y los brazos adelante', ['dorsal ancho', 'deltoides posterior', 'romboides', 'tríceps'],
      ['escapula_estabilidad', 'control_neutro'], 'ext_hombro retr_escapula rot_cervical',
      ['Crecer hacia el techo antes de llevar los brazos atrás', 'El esternón no se adelanta', 'La cabeza gira sin inclinarse'],
      ['Arquear la zona lumbar al llevar los brazos atrás', 'Encoger los hombros', 'Girar la cabeza con prisa']),
    E('acc_pesas_scaption', 'Elevación de brazos en el plano de la escápula con mancuernas (hasta 90°)', 'mat', 1, 'fuerza', 'de_pie', '2-3 × 10',
      'e:eleva los brazos en diagonal hasta la altura de los hombros|i:bájalos despacio', ['deltoides', 'serrato anterior', 'trapecio inferior', 'rotadores externos'],
      ['escapula_estabilidad', 'control_neutro'], 'abd_hombro flex_hombro',
      ['Brazos algo por delante del cuerpo y pulgares hacia arriba', 'Solo hasta la altura de los hombros', 'La escápula se desliza sin subir hacia la oreja'],
      ['Subir por encima de los hombros', 'Encoger el trapecio superior', 'Arquear la zona lumbar'], hom=90),
    E('acc_pesas_shaving', 'Shaving de pie con mancuernas', 'mat', 2, 'fuerza', 'de_pie', '6-8 repeticiones',
      'e:estira los brazos en diagonal hacia arriba|i:dobla los codos y vuelve detrás de la cabeza', ['tríceps', 'deltoides', 'serrato anterior'],
      ['overhead', 'escapula_estabilidad', 'control_neutro'], 'ext_codo flex_hombro',
      ['Las mancuernas rozan la nuca sin empujar la cabeza hacia delante', 'Costillas cerradas al estirar hacia arriba', 'Codos abiertos en la línea de las orejas'],
      ['Adelantar la cabeza', 'Abrir las costillas y arquear la zona lumbar', 'Encoger los hombros'],
      variantes=[V('shaving_pesas_bajo', 'Brazos estirados hacia delante a la altura de los ojos, sin pasar de 90°', quita=['overhead'])]),
    # ============ De pie: piernas con mancuernas ============
    E('acc_pesas_sentadilla', 'Sentadilla con mancuernas', 'mat', 1, 'fuerza', 'de_pie', '2-3 × 10',
      'i:baja llevando la cadera atrás|e:empuja el suelo y sube', ['cuádriceps', 'glúteo mayor', 'aductores'],
      ['cadena_cerrada_mmii', 'control_neutro'], 'ext_rodilla ext_cadera flex_rodilla flex_cadera',
      ['Rodillas en la línea del segundo dedo', 'Peso repartido entre talón y antepié', 'Columna larga: la cadera va atrás como para sentarse'],
      ['Rodillas hacia dentro', 'Despegar los talones', 'Redondear la espalda al bajar'], rod=90, cad=90,
      variantes=[V('sentadilla_pesas_60', 'Media sentadilla: bajar solo hasta 60° de rodilla', params={'flexion_rodilla_deg': 60, 'flexion_cadera_max_deg': 60})]),
    E('acc_pesas_sumo', 'Sentadilla sumo con una mancuerna', 'mat', 1, 'fuerza', 'de_pie', '2-3 × 10',
      'i:baja con las rodillas abiertas|e:sube apretando los glúteos', ['aductores', 'glúteo mayor', 'cuádriceps'],
      ['cadena_cerrada_mmii', 'control_neutro'], 'ext_rodilla ext_cadera flex_rodilla flex_cadera',
      ['Pies más abiertos que la cadera y puntas hacia fuera', 'La mancuerna cuelga entre las piernas con los brazos largos', 'Las rodillas siguen la dirección de los pies'],
      ['Rodillas hacia dentro', 'Inclinar el tronco hacia delante', 'Despegar los talones'], rod=90, cad=90,
      variantes=[V('sumo_pesas_60', 'Bajar solo hasta 60° de rodilla', params={'flexion_rodilla_deg': 60, 'flexion_cadera_max_deg': 60})]),
    E('acc_pesas_zancada_atras', 'Zancada atrás con mancuernas', 'mat', 2, 'fuerza', 'de_pie', '6-8 por pierna',
      'i:da un paso atrás y baja|e:empuja con el pie de delante y vuelve', ['cuádriceps', 'glúteo mayor', 'glúteo medio (pierna de apoyo)'],
      ['cadena_cerrada_mmii', 'asimetrico', 'extension_cadera_final'], 'ext_rodilla ext_cadera flex_rodilla flex_cadera estab_pelvis',
      ['La rodilla de delante sobre el tobillo', 'Pelvis nivelada y mirando al frente', 'El tronco sube y baja vertical'],
      ['La rodilla de delante se va hacia dentro', 'Inclinar el tronco hacia delante', 'Dar un paso tan corto que la rodilla pase por delante de los dedos'], rod=90, cad=90,
      variantes=[V('zancada_pesas_corta', 'Bajar solo hasta 60° de rodilla, con una mano en la pared', params={'flexion_rodilla_deg': 60, 'flexion_cadera_max_deg': 60})]),
    E('acc_pesas_zancada_lateral', 'Zancada lateral con mancuernas', 'mat', 2, 'integracion', 'de_pie', '6 por lado',
      'i:da un paso al lado y baja sobre esa pierna|e:empuja y vuelve al centro', ['glúteo medio', 'aductores', 'cuádriceps', 'glúteo mayor'],
      ['cadena_cerrada_mmii', 'asimetrico', 'gluteo_medio'], 'ext_rodilla ext_cadera flex_rodilla flex_cadera abd_cadera',
      ['La pierna que se queda está estirada', 'La cadera va atrás, como al sentarse de lado', 'Rodilla de la pierna que baja sobre el pie'],
      ['La rodilla que baja se va hacia dentro', 'Redondear la espalda', 'Paso más largo de lo que se controla'], rod=90, cad=90,
      variantes=[V('zancada_lateral_corta', 'Paso corto: bajar solo hasta 60° de rodilla', params={'flexion_rodilla_deg': 60, 'flexion_cadera_max_deg': 60})]),
    E('acc_pesas_talones', 'Elevación de talones con mancuernas', 'mat', 1, 'fuerza', 'de_pie', '2-3 × 12-15',
      'e:sube a la punta de los pies|i:baja los talones despacio', ['tríceps sural', 'musculatura intrínseca del pie'],
      ['cadena_cerrada_mmii', 'carga_tobillo'], 'flex_plantar',
      ['Subir por el dedo gordo y el segundo dedo', 'Bajada lenta en 3 s', 'Rodillas estiradas sin bloquear'],
      ['El tobillo se va hacia fuera al subir', 'Bajar de golpe', 'Inclinar el cuerpo hacia delante']),
    # ============ Cuadrupedia y plancha ============
    E('acc_pesas_remo_cuadrupedia', 'Remo a un brazo en cuadrupedia con mancuerna', 'mat', 1, 'fuerza', 'cuadrupedia', '8-10 por brazo',
      'e:lleva el codo hacia el techo|i:baja la mancuerna despacio', ['dorsal ancho', 'romboides', 'trapecio medio', 'oblicuos'],
      ['cuadrupedia', 'rodillas_apoyo', 'apoyo_manos_carga_parcial', 'asimetrico', 'escapula_estabilidad'], 'ext_hombro flex_codo retr_escapula estab_lumbar',
      ['Manos bajo los hombros y rodillas bajo la cadera', 'La pelvis no gira al subir el codo', 'El codo pasa rozando las costillas'],
      ['Rotar el tronco para subir el peso', 'Hundir el hombro del brazo de apoyo', 'Tirar con el cuello'], cad=90),
    E('acc_tob_patada_cuadrupedia', 'Patada de glúteo en cuadrupedia con tobillera', 'mat', 1, 'fuerza', 'cuadrupedia', '10 por pierna',
      'e:estira la pierna hacia atrás hasta la línea del cuerpo|i:vuelve sin apoyar la rodilla', ['glúteo mayor', 'isquiotibiales', 'transverso'],
      ['cuadrupedia', 'rodillas_apoyo', 'apoyo_manos_carga_parcial', 'asimetrico', 'control_neutro'], 'ext_cadera estab_lumbar estab_pelvis',
      ['La pierna sube solo hasta la línea del cuerpo', 'La zona lumbar no se arquea', 'Pelvis horizontal'],
      ['Subir la pierna por encima de la cadera arqueando la lumbar', 'Rotar la pelvis', 'Hundir los hombros'], cad=90),
    E('acc_pesas_plancha_remo', 'Plancha con remo alterno y mancuernas (renegade row)', 'mat', 3, 'fuerza', 'plancha', '4-6 por lado',
      'e:lleva un codo hacia el techo|i:vuelve a apoyar la mancuerna', ['dorsal ancho', 'serrato anterior', 'oblicuos', 'transverso'],
      ['apoyo_manos_carga_alta', 'presion_intraabdominal_alta', 'asimetrico', 'escapula_estabilidad'], 'ext_hombro flex_codo retr_escapula estab_lumbar',
      ['Mancuernas que no rueden y pies separados a la anchura de la cadera', 'La pelvis no se mueve al subir el codo', 'Empujar el suelo con la mano de apoyo'],
      ['Rotar la pelvis', 'Hundir la zona lumbar', 'Bloquear la respiración durante el remo'],
      variantes=[V('plancha_remo_rodillas', 'Con las rodillas apoyadas y las piernas abiertas', quita=['apoyo_manos_carga_alta', 'presion_intraabdominal_alta'],
                   pone=['apoyo_manos_carga_parcial', 'rodillas_apoyo'])]),
    # ============ Supino ============
    E('acc_pesas_chest_press', 'Press de pecho en supino con mancuernas', 'mat', 1, 'fuerza', 'supino', '2-3 × 10',
      'e:empuja las mancuernas hacia el techo|i:baja hasta apoyar los codos', ['pectoral mayor', 'tríceps', 'serrato anterior'],
      ['supino', 'control_neutro', 'escapula_estabilidad'], 'add_hombro_h ext_codo protr_escapula',
      ['Rodillas flexionadas y pies apoyados', 'Codos a unos 45° del cuerpo', 'Al final, las escápulas se separan sin despegar los hombros del suelo'],
      ['Arquear la zona lumbar al empujar', 'Abrir los codos en cruz', 'Doblar las muñecas']),
    E('acc_pesas_puente_press', 'Puente con press de pecho y mancuernas', 'mat', 2, 'fuerza', 'supino', '8 repeticiones manteniendo el puente',
      'i:prepara en el puente con los codos apoyados|e:empuja las mancuernas hacia el techo|i:bájalas sin que baje la pelvis', ['glúteo mayor', 'isquiotibiales', 'pectoral mayor', 'tríceps'],
      ['supino', 'cadena_cerrada_mmii', 'control_neutro', 'escapula_estabilidad'], 'ext_cadera add_hombro_h ext_codo estab_lumbar',
      ['Pelvis alta y quieta mientras trabajan los brazos', 'Peso en los hombros, no en el cuello', 'Rodillas a la anchura de la cadera'],
      ['La pelvis cae con cada press', 'Arquear la zona lumbar para subir más', 'Rodillas que se abren']),
    E('acc_pesas_pullover', 'Pullover en supino con una mancuerna', 'mat', 2, 'core', 'supino', '6-8 repeticiones',
      'i:lleva la mancuerna por encima de la cabeza|e:vuelve sobre el pecho cerrando las costillas', ['dorsal ancho', 'serrato anterior', 'transverso', 'oblicuos'],
      ['supino', 'overhead', 'control_neutro', 'escapula_estabilidad'], 'flex_hombro ext_hombro estab_lumbar',
      ['Una mancuerna sujeta con las dos manos', 'Las costillas no se abren cuando los brazos van atrás', 'El rango lo marca la lumbar pegada al suelo'],
      ['Arquear la espalda al bajar los brazos', 'Doblar mucho los codos', 'Soltar el abdomen en la vuelta'],
      variantes=[V('pullover_corto', 'Solo hasta la vertical de los ojos, sin llevar los brazos detrás de la cabeza', quita=['overhead'])]),
    E('acc_pesas_dead_bug', 'Dead bug con mancuernas', 'mat', 2, 'core', 'supino', '6 por lado',
      'i:prepara en mesa con las mancuernas sobre los hombros|e:aleja el brazo y la pierna contrarios|i:vuelve', ['transverso', 'oblicuos', 'recto abdominal', 'serrato anterior'],
      ['supino', 'control_neutro', 'asimetrico', 'overhead'], 'estab_lumbar flex_hombro ext_cadera ext_rodilla',
      ['Mancuernas sobre los hombros y rodillas sobre la cadera al empezar', 'La lumbar no se despega mientras se alejan brazo y pierna contrarios', 'Exhalar al alejar'],
      ['Arquear la zona lumbar al estirar la pierna', 'Dejar caer el brazo de golpe', 'Contener la respiración'],
      variantes=[V('dead_bug_pesas_bajo', 'Brazo solo hasta la altura de los ojos', quita=['overhead'])]),
    E('acc_pesas_hundred', 'Hundred con mancuernas ligeras', 'mat', 3, 'core', 'supino', '10 series de 10 bombeos',
      'i:5 bombeos de brazos|e:5 bombeos de brazos', ['recto abdominal', 'transverso', 'oblicuos', 'tríceps'],
      ['supino', 'flexion_espinal_cargada', 'cabeza_elevada', 'palanca_larga_piernas', 'presion_intraabdominal_alta'], 'flex_tronco flex_hombro_ext estab_lumbar',
      ['Mancuernas muy ligeras: el bombeo sale del hombro, no del codo', 'Escápulas ancladas y mirada al ombligo', 'La lumbar no se despega del suelo'],
      ['Tensión cervical', 'Bombear con los codos', 'Abombar el abdomen'],
      variantes=[V('hundred_pesas_mesa', 'Piernas en mesa (90°/90°) y cabeza apoyada', quita=['cabeza_elevada', 'flexion_espinal_cargada', 'palanca_larga_piernas'])]),
    E('acc_tob_puente_marcha', 'Puente con marcha y tobilleras', 'mat', 2, 'core', 'supino', '6-8 por pierna',
      'e:levanta un pie manteniendo la pelvis alta|i:vuelve a apoyarlo', ['glúteo mayor', 'glúteo medio (pierna de apoyo)', 'isquiotibiales', 'transverso'],
      ['supino', 'cadena_cerrada_mmii', 'asimetrico', 'gluteo_medio', 'control_neutro'], 'ext_cadera flex_cadera estab_pelvis',
      ['La pelvis no cae hacia el lado de la pierna que sube', 'La rodilla sube hasta la altura de la cadera, no más', 'Peso en los hombros, no en el cuello'],
      ['Pelvis que cae o rota', 'Arquear la zona lumbar', 'Llevar la rodilla hacia el pecho'], cad=90),
    # ============ Decúbito lateral y prono ============
    E('acc_pesas_rotacion_externa', 'Rotación externa de hombro tumbado de lado con mancuerna', 'mat', 1, 'fuerza', 'decubito_lateral', '2-3 × 10-12 por lado',
      'e:gira el antebrazo hacia el techo|i:bájalo despacio', ['infraespinoso', 'redondo menor', 'rotadores externos', 'trapecio medio'],
      ['decubito_lateral', 'escapula_estabilidad', 'asimetrico'], 'rot_ext_hombro',
      ['Toalla enrollada entre el codo y las costillas', 'El codo no se despega del costado', 'Movimiento corto y lento'],
      ['Rotar el tronco hacia atrás', 'Separar el codo del cuerpo', 'Usar demasiado peso']),
    E('acc_tob_elevacion_lateral', 'Elevación de pierna de lado con tobillera', 'mat', 1, 'fuerza', 'decubito_lateral', '10-12 por pierna',
      'e:sube la pierna de arriba|i:bájala sin apoyarla', ['glúteo medio', 'glúteo menor', 'oblicuos'],
      ['decubito_lateral', 'gluteo_medio', 'asimetrico', 'control_neutro'], 'abd_cadera estab_pelvis',
      ['Caderas apiladas y pierna algo por detrás de la línea del cuerpo', 'La rodilla mira al frente, no al techo', 'Subir solo hasta donde la pelvis no se mueve'],
      ['Rodar la pelvis hacia atrás', 'Subir la pierna con la cintura', 'Rotar la pierna hacia fuera']),
    E('acc_tob_aduccion', 'Aducción de lado con tobillera (pierna de abajo)', 'mat', 1, 'fuerza', 'decubito_lateral', '10-12 por pierna',
      'e:sube la pierna de abajo|i:bájala despacio', ['aductores', 'oblicuos'],
      ['decubito_lateral', 'aduccion_cadera', 'asimetrico', 'control_neutro'], 'add_cadera estab_pelvis',
      ['Pie de la pierna de arriba apoyado delante o rodilla sobre un cojín', 'La pierna de abajo, larga, sube y baja sin rotar', 'La cintura no toca el suelo'],
      ['Rodar la pelvis', 'Doblar la rodilla de abajo', 'Subir con impulso']),
    E('acc_pesas_t_prono', 'Apertura en T en prono con mancuernas', 'mat', 1, 'fuerza', 'prono', '8-10 repeticiones',
      'e:abre los brazos en cruz y despégalos del suelo|i:bájalos despacio', ['trapecio medio', 'romboides', 'deltoides posterior'],
      ['prono', 'escapula_estabilidad'], 'abd_hombro_h retr_escapula',
      ['Frente apoyada en una toalla', 'Pulgares hacia el techo', 'Las escápulas se acercan sin subir hacia las orejas'],
      ['Levantar la cabeza', 'Arquear la zona lumbar', 'Encoger los hombros']),
    E('acc_tob_curl_prono', 'Curl de isquios en prono con tobilleras', 'mat', 1, 'fuerza', 'prono', '2-3 × 10',
      'e:dobla las rodillas llevando los talones hacia la nalga|i:baja despacio', ['isquiotibiales', 'gemelos'],
      ['prono'], 'flex_rodilla estab_lumbar',
      ['Pubis apoyado y cojín fino bajo el abdomen', 'Las rodillas no se despegan del suelo', 'Bajada lenta'],
      ['Arquear la zona lumbar al subir', 'Levantar la pelvis', 'Bajar de golpe']),
    # ============ Reformer con mancuernas ============
    E('ref_reverse_lunge_pesas', 'Zancada atrás en el Reformer con mancuernas', 'reformer', 3, 'fuerza', 'de_pie', '6-8 por pierna',
      'i:desliza el pie de atrás con el carro|e:vuelve empujando con la pierna de delante', ['cuádriceps', 'glúteo mayor', 'glúteo medio (pierna de apoyo)'],
      ['cadena_cerrada_mmii', 'asimetrico', 'monopodal_carga', 'extension_cadera_final'], 'ext_rodilla ext_cadera flex_rodilla flex_cadera estab_pelvis',
      ['Pie de delante en la plataforma y de atrás en el carro', 'Mancuernas a los lados y hombros bajos', 'La pierna de delante hace todo el trabajo'],
      ['La rodilla de delante se va hacia dentro', 'Apoyar el peso en el pie del carro', 'Inclinar el tronco'],
      fisica='carro_inestable', rod=90, cad=90, muelles=[(1, 'rojo')], fuente=CONT,
      variantes=[V('reverse_lunge_pesas_corta', 'Recorrido corto, rodilla de delante ≤60°', params={'flexion_rodilla_deg': 60}),
                 V('reverse_lunge_pesas_sin', 'Sin mancuernas y con una mano en la barra', quita=['carga_externa'])]),
    E('ref_squat_pesas', 'Sentadilla de pie en el Reformer con mancuerna', 'reformer', 3, 'fuerza', 'de_pie', '8-10 repeticiones',
      'i:baja separando el carro|e:sube juntando', ['cuádriceps', 'glúteo mayor', 'aductores'],
      ['cadena_cerrada_mmii'], 'ext_rodilla ext_cadera add_cadera flex_rodilla flex_cadera',
      ['Un pie en la plataforma y otro en el carro', 'Una mancuerna sujeta delante del pecho', 'Peso repartido entre los dos pies'],
      ['Rodillas hacia dentro', 'Redondear la espalda', 'El carro se abre de golpe al bajar'],
      fisica='carro_inestable', rod=90, cad=90, muelles=[(1, 'rojo')], fuente=CONT,
      variantes=[V('squat_pesas_corta', 'Bajar solo hasta 60° de rodilla', params={'flexion_rodilla_deg': 60, 'flexion_cadera_max_deg': 60}),
                 V('squat_pesas_sin', 'Sin mancuerna', quita=['carga_externa'])]),
    E('ref_side_splits_pesas', 'Side splits con mancuernas', 'reformer', 3, 'fuerza', 'de_pie', '8 repeticiones',
      'i:abre el carro|e:ciérralo con los aductores', ['aductores', 'glúteo medio', 'transverso'],
      ['cadena_cerrada_mmii', 'gluteo_medio'], 'abd_cadera add_cadera estab_pelvis',
      ['Mancuernas a los lados del cuerpo', 'Peso centrado entre los dos pies', 'Rodillas desbloqueadas'],
      ['Inclinarse hacia un lado', 'Abrir más de lo que se controla', 'Bloquear las rodillas'],
      fisica='carro_inestable', rod=30, cad=30, muelles=[(1, 'rojo')], fuente=CONT,
      variantes=[V('side_splits_pesas_sin', 'Sin mancuernas', quita=['carga_externa'])]),
]

# --- Validación ---
ids_otros = {e['id'] for e in d['ejercicios'] if e.get('origen') != 'sculpt'}
errores = []
vistos = set()
for e in N:
    if e['id'] in ids_otros or e['id'] in vistos: errores.append(f"id repetido {e['id']}")
    vistos.add(e['id'])
    for t in e['tags']:
        if t not in TAGS: errores.append(f"{e['id']}: tag {t}")
    for v in e['variantes']:
        for t in v['elimina_tags']:
            if t not in e['tags']: errores.append(f"{e['id']}/{v['id']}: quita {t} que no tiene")
    if not any(w in (e['nombre'] + e['id']).lower() for w in ('mancuerna', 'tobillera', 'pesas')): errores.append(f"{e['id']}: el nombre no dice que lleva peso")
if errores:
    print('\n'.join(errores)); sys.exit(1)

d['ejercicios'] = [e for e in d['ejercicios'] if e.get('origen') != 'sculpt'] + N
# Sustitutos curados: van primero si cumplen la regla (mismo patrón, menos riesgo, nivel igual o menor)
CURADOS = {'acc_tob_puente_marcha': ['mat_bridge_march', 'mat_shoulder_bridge'], 'acc_pesas_plancha_remo': ['acc_pesas_remo_cuadrupedia', 'mat_plank_shoulder_taps'],
           'acc_pesas_shaving': ['ref_shaving', 'acc_pesas_scaption'], 'acc_pesas_pullover': ['acc_pesas_chest_press']}
for e in N:
    e['sustitutos'] = CURADOS.get(e['id'], [])
    e['sustitutos'] = sustitutos_de(e, d['ejercicios'])

# --- Patologías ---
P = {p['id']: p for p in d['patologias']}
for pid in ('osteoporosis', 'menopausia', 'sarcopenia'):
    if T not in P[pid]['priorizar']: P[pid]['priorizar'].append(T)
PREC = {'tags': [T], 'modificacion': ('Pesas: empezar con muy poco peso y subir poco a poco; si el brazo del lado operado se nota pesado o '
                                      'hinchado, bajar la carga y comentarlo con su equipo médico')}
if not any(T in x['tags'] for x in P['cancer_mama']['precaucion']): P['cancer_mama']['precaucion'].append(PREC)

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('Sculpt:', len(N), 'ejercicios con pesas · total', len(d['ejercicios']), '·', sum(1 for e in N if not e['sustitutos']), 'sin sustitutos')
