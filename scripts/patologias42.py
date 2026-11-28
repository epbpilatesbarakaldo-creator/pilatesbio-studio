"""Amplía las patologías a 42 (lista de patologías y poblaciones del MRX4) con reglas propias y etiqueta los ejercicios."""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
EX = {e['id']: e for e in d['ejercicios']}

# ---------- etiquetas nuevas ----------
d['vocabulario_tags'].update({
    'decubito_lateral': 'Decúbito lateral (apoyo sobre la cadera)',
    'flexion_cadera_profunda': 'Flexión de cadera por encima de 90°',
    'aduccion_cadera': 'Aducción de cadera o cruce de la línea media',
    'carga_tobillo': 'Carga sobre tobillo y antepié (flexión plantar con resistencia)',
})
def tag(ids, t):
    for i in ids:
        if t not in EX[i]['tags']:
            EX[i]['tags'].append(t)
tag([e['id'] for e in d['ejercicios'] if e['posicion'] == 'decubito_lateral'], 'decubito_lateral')
tag(['mat_rolling_ball', 'mat_seal', 'mat_open_leg_rocker', 'mat_open_leg_rocker_prep', 'mat_teaser_prep', 'mat_single_leg_stretch',
     'mat_double_leg_stretch', 'mat_scissors', 'mat_rest_position', 'ref_stomach_massage', 'ref_short_spine', 'ref_tendon_stretch',
     'cad_tower', 'cad_monkey', 'chair_pull_up', 'sc_teaser', 'cad_teaser', 'ref_knee_stretch', 'cad_breathing'], 'flexion_cadera_profunda')
tag(['mat_inner_thigh', 'ref_feet_in_straps', 'mat_one_leg_circle', 'mat_corkscrew_prep', 'cad_side_leg_springs', 'sc_leg_circles'], 'aduccion_cadera')
tag(['ref_footwork', 'chair_seated_pumping', 'chair_standing_pump', 'chair_going_up_front', 'ref_scooter', 'ref_stomach_massage'], 'carga_tobillo')

def P(id, nombre, region, perfil, banderas, excl, motivo, prec, priorizar, progresion, limites=None, alias=None, sust=None):
    return {'id': id, 'nombre': nombre, 'region': region, 'perfil': perfil, 'banderas_rojas': banderas,
            'excluir': {'tags': excl, 'motivo': motivo},
            'precaucion': [{'tags': t, 'modificacion': m} for t, m in prec],
            'limites': limites or {'dolor_max_eva': 3}, 'sustituciones': sust or {}, 'priorizar': priorizar,
            'progresion': progresion, 'alias': alias or []}

BAND_NEURO = ['Pérdida de fuerza progresiva', 'Alteración de esfínteres o anestesia en silla de montar']
NUEVAS = [
    # ---------------- Columna ----------------
    P('hernia_cervical', 'Hernia discal cervical', 'Columna', 'Dolor cervical con posible irradiación al brazo',
      ['Pérdida de fuerza o parestesias progresivas en brazos', 'Torpeza en las manos o alteración de la marcha'],
      ['cabeza_elevada', 'inversion', 'rodar_columna'], 'La flexión cervical sostenida y la carga sobre cervicales aumentan la presión discal',
      [(['overhead'], 'Rango sin dolor y sin elevar los hombros'), (['extension_espinal'], 'Extensión torácica con el cuello largo; sin extensión cervical'),
       (['apoyo_manos_carga_alta'], 'Reducir la carga en brazos si aparece irradiación')],
      ['control_neutro', 'escapula_estabilidad', 'respiracion'], 'Control escapular y flexores cervicales profundos → trabajo de brazos → flexión cervical en series cortas', alias=['hernia cervical', 'cervicobraquialgia']),
    P('artrosis_cervical', 'Artrosis cervical', 'Columna', 'Rigidez y dolor cervical mecánico', ['Mareo con los giros de cabeza', 'Síntomas neurológicos en brazos'],
      ['inversion', 'rodar_columna'], 'Cargan la columna cervical en flexión',
      [(['cabeza_elevada'], 'Cabeza apoyada o sobre una pelota pequeña'), (['extension_espinal'], 'Sin llevar el cuello a extensión final')],
      ['escapula_estabilidad', 'rotacion_espinal', 'respiracion'], 'Movilidad torácica y escapular → control cervical → flexión cervical breve', alias=['artrosis cervical', 'cervicoartrosis']),
    P('latigazo', 'Latigazo cervical', 'Columna', 'Tras un mecanismo de aceleración-desaceleración', ['Cefalea intensa o alteraciones visuales', 'Mareo, déficit neurológico o dolor que empeora'],
      ['cabeza_elevada', 'inversion', 'rodar_columna'], 'Fase sensible: evitar carga cervical',
      [(['overhead'], 'Rango corto y sin dolor'), (['apoyo_manos_carga_alta'], 'Evitar hasta tolerar carga en la cintura escapular')],
      ['control_neutro', 'escapula_estabilidad', 'respiracion'], 'Movimiento suave sin dolor → control escapular → carga progresiva', alias=['latigazo', 'whiplash']),
    P('alteraciones_cervicales', 'Alteraciones posturales cervicales', 'Columna', 'Cabeza adelantada, rectificación o hiperlordosis cervical', ['Síntomas neurológicos'],
      [], 'Sin exclusiones generales',
      [(['cabeza_elevada'], 'Flexión craneocervical antes de elevar la cabeza'), (['inversion'], 'Solo con buen control cervical')],
      ['escapula_estabilidad', 'extension_espinal', 'respiracion'], 'Conciencia postural → extensión torácica → integración', alias=['cabeza adelantada', 'rectificacion cervical', 'cervical']),
    P('hipercifosis', 'Hipercifosis', 'Columna', 'Aumento de la curva dorsal', ['Dolor dorsal agudo sin causa (descartar fractura)'],
      [], 'Sin exclusiones generales',
      [(['flexion_espinal_cargada'], 'Volumen bajo: compensar con extensión torácica'), (['rodar_columna'], 'Evitar si hay osteoporosis asociada')],
      ['extension_espinal', 'escapula_estabilidad', 'respiracion', 'rotacion_espinal'], 'Movilidad torácica → extensión activa → resistencia de extensores', alias=['hipercifosis', 'cifosis']),
    P('protrusion_prolapso', 'Protrusión y prolapso discal', 'Columna', 'Patrón discal sensible a la flexión', BAND_NEURO,
      ['flexion_espinal_cargada', 'flexion_rotacion', 'inversion', 'rodar_columna'], 'Aumentan la presión intradiscal posterior',
      [(['palanca_larga_piernas'], 'Acortar la palanca hasta mantener el neutro'), (['rotacion_espinal'], 'Con elongación axial')],
      ['control_neutro', 'gluteo_medio', 'respiracion'], 'Igual que la hernia lumbar: neutro → palancas → flexión sin carga', alias=['protrusion', 'prolapso']),
    P('espondilolistesis', 'Espondilolistesis', 'Columna', 'Desplazamiento de una vértebra sobre la inferior', BAND_NEURO,
      ['extension_espinal', 'inversion'], 'La extensión lumbar aumenta la cizalla anterior',
      [(['rotacion_espinal'], 'Rango corto, sin carga'), (['prono'], 'Cuña bajo las EIAS y sin extender')],
      ['control_neutro', 'gluteo_medio', 'cadena_cerrada_mmii'], 'Control en neutro → cadena cerrada → integración en bipedestación', alias=['espondilolistesis', 'listesis']),
    P('estenosis', 'Estenosis de canal lumbar', 'Columna', 'Empeora de pie y al extender; mejora al flexionar', BAND_NEURO,
      ['extension_espinal'], 'La extensión estrecha el canal y los forámenes',
      [(['prono'], 'Con cuña bajo la pelvis para no extender'), (['monopodal_carga'], 'Con apoyo si hay inestabilidad en la marcha')],
      ['control_neutro', 'cadena_cerrada_mmii', 'respiracion'], 'Flexión suave y neutro → resistencia en sedestación → marcha', alias=['estenosis', 'canal estrecho']),
    P('ciatica_piramidal', 'Ciática y síndrome del piramidal', 'Columna', 'Dolor irradiado por el trayecto del ciático', BAND_NEURO,
      [], 'Sin exclusiones generales: depende de la irritabilidad',
      [(['palanca_larga_piernas'], 'Rodillas flexionadas: la pierna recta tensa el nervio ciático'), (['flexion_cadera_profunda'], 'Sin estirar la rodilla en flexión de cadera profunda'),
       (['aduccion_cadera'], 'Evitar cruzar la línea media si reproduce el dolor')],
      ['gluteo_medio', 'control_neutro', 'respiracion'], 'Reducir irritabilidad → movilidad neural suave → fuerza de cadera', alias=['ciatica', 'piramidal', 'piriforme']),
    P('hiperlordosis', 'Hiperlordosis lumbar', 'Columna', 'Aumento de la curva lumbar con anteversión pélvica', ['Dolor irradiado'],
      [], 'Sin exclusiones generales',
      [(['extension_espinal'], 'Cuña bajo las EIAS y extensión torácica, no lumbar'), (['palanca_larga_piernas'], 'Piernas más altas hasta que la lumbar no se arquee'),
       (['prono'], 'Toalla o cuña bajo las EIAS (manual del estudio)')],
      ['control_neutro', 'respiracion', 'gluteo_medio'], 'Disociación de cadera → control lumbopélvico → palancas largas', alias=['hiperlordosis', 'lordosis']),
    P('espondilitis', 'Espondilitis anquilosante', 'Columna', 'Enfermedad inflamatoria con rigidez progresiva', ['Dolor torácico agudo o tras una caída (riesgo de fractura)', 'Brote inflamatorio intenso'],
      ['inversion', 'rodar_columna'], 'Columna rígida y frágil en fases avanzadas',
      [(['flexion_espinal_cargada'], 'Volumen bajo; priorizar extensión')],
      ['extension_espinal', 'rotacion_espinal', 'respiracion'], 'Movilidad diaria en extensión y rotación → expansión costal → fuerza postural', alias=['espondilitis', 'anquilosante']),
    # ---------------- Hombro ----------------
    P('manguito_subacromial', 'Manguito rotador y síndrome subacromial', 'Hombro', 'Dolor al elevar el brazo', ['Pérdida brusca de fuerza tras un traumatismo', 'Dolor nocturno intenso'],
      ['apoyo_manos_carga_alta'], 'La carga en cadena cerrada sobre el hombro doloroso agrava el pinzamiento',
      [(['overhead'], 'Por debajo de 90° hasta que no duela'), (['apoyo_manos_carga_parcial'], 'Muelle ligero y escápula controlada')],
      ['escapula_estabilidad'], 'Isométricos de rotadores → control escapular → elevación por encima de 90°', limites={'elevacion_hombro_max_deg': 90},
      alias=['manguito', 'subacromial', 'hombro doloroso', 'supraespinoso']),
    # ---------------- Cadera ----------------
    P('artrosis_cadera', 'Artrosis de cadera', 'Cadera', 'Dolor inguinal y rigidez', ['Dolor en reposo o nocturno intenso'],
      [], 'Sin exclusiones generales',
      [(['flexion_cadera_profunda'], 'Rango sin dolor'), (['aduccion_cadera'], 'Sin cruzar la línea media si duele'), (['monopodal_carga'], 'Con apoyo')],
      ['gluteo_medio', 'cadena_cerrada_mmii', 'control_neutro'], 'Movilidad sin dolor → fuerza de glúteos → carga monopodal', alias=['coxartrosis', 'artrosis de cadera']),
    P('bursitis_trocanterea', 'Bursitis trocantérea (tendinopatía glútea)', 'Cadera', 'Dolor lateral de cadera; empeora al tumbarse de lado', ['Dolor nocturno que no cede'],
      ['aduccion_cadera'], 'La aducción comprime el tendón glúteo contra el trocánter',
      [(['decubito_lateral'], 'Sobre el lado sano, con cojín entre las rodillas (manual: cojín o evitar)'), (['monopodal_carga'], 'Sin dejar caer la pelvis')],
      ['gluteo_medio', 'cadena_cerrada_mmii'], 'Isométricos de glúteo medio → abducción isotónica → monopodal', alias=['trocanteritis', 'bursitis', 'tendinopatia glutea']),
    P('choque_femoroacetabular', 'Choque femoroacetabular', 'Cadera', 'Dolor inguinal en flexión y rotación interna', ['Bloqueos o chasquidos dolorosos'],
      ['flexion_cadera_profunda'], 'La flexión profunda provoca el choque',
      [(['aduccion_cadera'], 'Evitar la combinación flexión + aducción + rotación interna')],
      ['gluteo_medio', 'control_neutro'], 'Control lumbopélvico → fuerza de glúteos en rango libre → flexión progresiva', alias=['choque femoroacetabular', 'fai', 'pinzamiento de cadera']),
    P('protesis_cadera', 'Prótesis de cadera', 'Cadera', 'Precauciones según el abordaje quirúrgico (posterior habitual)', ['Dolor brusco o sensación de luxación', 'Signos de infección o trombosis'],
      ['flexion_cadera_profunda', 'aduccion_cadera'], 'Riesgo de luxación con flexión de más de 90° y aducción (abordaje posterior)',
      [(['decubito_lateral'], 'Cojín entre las rodillas'), (['monopodal_carga'], 'Con apoyo'), (['rodar_columna'], 'Evitar (manual del estudio)')],
      ['gluteo_medio', 'cadena_cerrada_mmii', 'control_neutro'], 'Respetar las precauciones del cirujano → fuerza → equilibrio', alias=['protesis de cadera', 'artroplastia de cadera']),
    P('pubalgia', 'Pubalgia', 'Cadera', 'Dolor en la sínfisis y la inserción de aductores', ['Dolor que no mejora con reposo'],
      [], 'Sin exclusiones generales',
      [(['aduccion_cadera'], 'Aductores sin dolor, isométricos primero'), (['flexion_espinal_cargada'], 'El recto abdominal tracciona del pubis: volumen bajo'),
       (['palanca_larga_piernas'], 'Acortar la palanca')],
      ['control_neutro', 'gluteo_medio'], 'Isométricos de aductores y core → fuerza → gestos deportivos', alias=['pubalgia', 'osteitis de pubis']),
    # ---------------- Rodilla ----------------
    P('menisco', 'Lesión de menisco', 'Rodilla', 'Dolor en la interlínea; posibles bloqueos', ['Bloqueo articular', 'Derrame importante'],
      ['flexion_rodilla_profunda_carga'], 'La flexión profunda con carga comprime el cuerno posterior',
      [(['monopodal_carga'], 'Sin rotar sobre la rodilla apoyada'), (['rodillas_apoyo'], 'Almohadilla y flexión no forzada')],
      ['cadena_cerrada_mmii', 'gluteo_medio'], 'Cadena cerrada en rango corto → monopodal → giros', limites={'flexion_rodilla_max_cadena_cerrada_deg': 90}, alias=['menisco', 'meniscopatia']),
    P('protesis_rodilla', 'Prótesis de rodilla', 'Rodilla', 'Recuperar extensión completa y fuerza del cuádriceps', ['Signos de infección o trombosis', 'Inestabilidad'],
      ['rodillas_apoyo', 'flexion_rodilla_profunda_carga'], 'Arrodillarse suele ser doloroso y la flexión profunda con carga no se recomienda',
      [(['monopodal_carga'], 'Con apoyo')],
      ['cadena_cerrada_mmii', 'gluteo_medio'], 'Extensión completa → cuádriceps en cadena cerrada → equilibrio', limites={'flexion_rodilla_max_cadena_cerrada_deg': 90},
      alias=['protesis de rodilla', 'artroplastia de rodilla']),
    P('lca', 'Ligamento cruzado anterior', 'Rodilla', 'Lesión o plastia: seguir el protocolo del cirujano', ['Derrame', 'Fallos o inestabilidad'],
      [], 'Las restricciones dependen de la fase postquirúrgica',
      [(['monopodal_carga'], 'Sin pivotar; rodilla sobre el segundo dedo'), (['flexion_rodilla_profunda_carga'], 'Según la fase del protocolo')],
      ['cadena_cerrada_mmii', 'gluteo_medio'], 'Extensión y cuádriceps → cadena cerrada → monopodal → gestos con giro', alias=['cruzado', 'lca', 'ligamento cruzado']),
    P('cintilla_iliotibial', 'Síndrome de la cintilla iliotibial', 'Rodilla', 'Dolor lateral de rodilla en carrera o ciclismo', ['Derrame'],
      [], 'Sin exclusiones generales',
      [(['decubito_lateral'], 'No apoyarse sobre el lado doloroso'), (['aduccion_cadera'], 'Evitar si reproduce el dolor')],
      ['gluteo_medio', 'cadena_cerrada_mmii'], 'Glúteo medio → control del valgo → carga específica', alias=['cintilla', 'iliotibial', 'tfl']),
    # ---------------- Tobillo y pie ----------------
    P('esguince_tobillo', 'Esguince de tobillo', 'Tobillo y pie', 'Lesión ligamentosa lateral', ['Imposibilidad de apoyar', 'Dolor óseo a la palpación (descartar fractura)'],
      [], 'Sin exclusiones en fase subaguda',
      [(['monopodal_carga'], 'Progresar de apoyo bipodal a monopodal'), (['carga_tobillo'], 'Rango sin dolor')],
      ['cadena_cerrada_mmii', 'asimetrico'], 'Movilidad → fuerza de peroneos → propiocepción monopodal', alias=['esguince', 'tobillo']),
    P('tendinopatia_aquilea', 'Tendinopatía aquílea', 'Tobillo y pie', 'Dolor en el tendón de Aquiles con la carga', ['Chasquido y pérdida de fuerza (posible rotura)'],
      [], 'Sin exclusiones generales: se gestiona la carga',
      [(['carga_tobillo'], 'Isométricos primero; dolor ≤3/10 y que no empeore al día siguiente'), (['monopodal_carga'], 'Progresivo')],
      ['cadena_cerrada_mmii'], 'Isométricos → isotónicos lentos → carga pesada → pliometría', alias=['aquiles', 'aquilea']),
    P('fascitis_plantar', 'Fascitis plantar', 'Tobillo y pie', 'Dolor en el talón al dar los primeros pasos', ['Dolor nocturno o parestesias en el pie'],
      [], 'Sin exclusiones generales',
      [(['carga_tobillo'], 'Carga progresiva en el pie'), (['monopodal_carga'], 'Con apoyo')],
      ['cadena_cerrada_mmii'], 'Movilidad del pie → fuerza de la musculatura intrínseca y el tríceps sural', alias=['fascitis', 'fasciopatia', 'plantar']),
    P('hallux_valgus', 'Hallux valgus', 'Tobillo y pie', 'Desviación del primer dedo', ['Dolor inflamatorio agudo'],
      [], 'Sin exclusiones generales',
      [(['carga_tobillo'], 'Apoyar en talones o arcos, no en metatarsos'), (['monopodal_carga'], 'Con apoyo')],
      ['cadena_cerrada_mmii'], 'Movilidad del dedo → musculatura intrínseca → equilibrio', alias=['hallux', 'juanete']),
    # ---------------- Poblaciones y situaciones especiales ----------------
    P('osteoporosis', 'Osteoporosis', 'Poblaciones especiales', 'Baja densidad ósea: riesgo de fractura vertebral', ['Dolor dorsal agudo súbito (posible fractura vertebral)', 'Caída reciente con dolor'],
      ['flexion_espinal_cargada', 'flexion_rotacion', 'rodar_columna', 'inversion'], 'La flexión cargada y la rotación combinada aumentan el riesgo de fractura vertebral',
      [(['rotacion_espinal'], 'Rango corto con elongación axial'), (['monopodal_carga'], 'Con apoyo: riesgo de caída')],
      ['extension_espinal', 'cadena_cerrada_mmii', 'asimetrico'], 'Extensión y postura → carga progresiva → equilibrio', alias=['osteoporosis', 'osteopenia']),
    P('sarcopenia', 'Sarcopenia', 'Poblaciones especiales', 'Pérdida de masa y fuerza muscular asociada a la edad', ['Caídas repetidas', 'Pérdida de peso no explicada'],
      ['rodar_columna'], 'Riesgo de caída y de lesión al rodar',
      [(['monopodal_carga'], 'Con apoyo cerca'), (['inversion'], 'Evitar si hay mareos')],
      ['cadena_cerrada_mmii', 'gluteo_medio', 'asimetrico'], 'Fuerza en cadena cerrada con carga progresiva → equilibrio → potencia', alias=['sarcopenia', 'mayores']),
    P('dolor_cronico', 'Dolor crónico', 'Poblaciones especiales', 'Dolor persistente más de 3 meses', ['Síntomas nuevos o que cambian'],
      [], 'Sin exclusiones generales: exposición gradual',
      [(['presion_intraabdominal_alta'], 'Sin apnea; respiración fluida')],
      ['respiracion', 'control_neutro'], 'Movimiento sin amenaza → volumen gradual → intensidad', alias=['dolor cronico', 'dolor persistente']),
    P('fibromialgia', 'Fibromialgia', 'Poblaciones especiales', 'Dolor generalizado y fatiga', ['Síntomas nuevos o fiebre'],
      [], 'Sin exclusiones generales',
      [(['presion_intraabdominal_alta'], 'Intensidad baja'), (['apoyo_manos_carga_alta'], 'Puede generar fatiga y dolor al día siguiente'), (['inversion'], 'Evitar si hay mareo')],
      ['respiracion', 'control_neutro'], 'Volumen bajo y frecuente → aumentar duración antes que intensidad', alias=['fibromialgia']),
    P('posparto', 'Posparto', 'Poblaciones especiales', 'Primeros meses tras el parto; valorar diástasis y suelo pélvico', ['Sangrado abundante', 'Dolor perineal o de la cicatriz intenso', 'Pérdidas de orina con el esfuerzo'],
      ['flexion_espinal_cargada', 'presion_intraabdominal_alta', 'inversion', 'rodar_columna'], 'Línea alba y suelo pélvico aún en recuperación',
      [(['extension_espinal'], 'No antes de 6–8 semanas (manual del estudio)'), (['prono'], 'Con almohada si hay molestias mamarias'), (['cabeza_elevada'], 'Vigilar el abombamiento abdominal')],
      ['respiracion', 'control_neutro', 'gluteo_medio'], 'Respiración y suelo pélvico → transverso → carga progresiva', alias=['posparto', 'postparto', 'puerperio', 'diastasis']),
    P('suelo_pelvico', 'Disfunción de suelo pélvico', 'Poblaciones especiales', 'Incontinencia, pesadez o dolor pélvico', ['Sangrado o dolor pélvico intenso'],
      ['presion_intraabdominal_alta'], 'El aumento brusco de presión empuja el suelo pélvico hacia abajo',
      [(['flexion_espinal_cargada'], 'Exhalar y activar suelo pélvico antes del esfuerzo'), (['palanca_larga_piernas'], 'Acortar la palanca')],
      ['respiracion', 'control_neutro'], 'Coordinación respiración-suelo pélvico → carga → impacto', alias=['suelo pelvico', 'incontinencia']),
    P('menopausia', 'Menopausia', 'Poblaciones especiales', 'Cambios hormonales con pérdida de masa ósea y muscular', ['Dolor óseo no explicado'],
      [], 'Sin exclusiones generales; si hay osteoporosis, usar sus reglas',
      [(['flexion_rotacion'], 'Volumen bajo si hay baja densidad ósea'), (['rodar_columna'], 'Evitar si hay osteopenia')],
      ['cadena_cerrada_mmii', 'extension_espinal', 'asimetrico'], 'Fuerza con carga progresiva → equilibrio → impacto si se tolera', alias=['menopausia', 'climaterio']),
    P('cancer_mama', 'Cáncer de mama y linfedema', 'Poblaciones especiales', 'Tras cirugía o tratamiento; seguir la indicación del equipo oncológico', ['Brazo hinchado, rojo o caliente', 'Fiebre'],
      [], 'Las restricciones dependen de la fase y la cirugía',
      [(['overhead'], 'Rango progresivo sin dolor'), (['apoyo_manos_carga_alta'], 'Evitar en fases iniciales'), (['prono'], 'Cuidado con la cicatriz o el expansor')],
      ['escapula_estabilidad', 'respiracion'], 'Movilidad de hombro → fuerza progresiva del brazo → carga funcional', alias=['cancer de mama', 'linfedema', 'mastectomia']),
    P('oncologico', 'Tratamiento oncológico', 'Poblaciones especiales', 'Durante o después de quimio o radioterapia', ['Fiebre o infección', 'Moratones o sangrado (plaquetas bajas)', 'Dolor óseo nuevo'],
      ['inversion'], 'Posible fatiga, mareo o fragilidad',
      [(['presion_intraabdominal_alta'], 'Intensidad según la fatiga del día'), (['apoyo_manos_carga_alta'], 'Evitar si hay reservorio o fragilidad'), (['prono'], 'Cuidado con el reservorio venoso')],
      ['respiracion', 'control_neutro'], 'Ajustar cada día a la fatiga → mantener fuerza → volumen progresivo', alias=['oncologico', 'quimioterapia', 'cancer']),
    P('hipermovilidad', 'Hipermovilidad articular', 'Poblaciones especiales', 'Rango articular excesivo con menor control', ['Luxaciones o subluxaciones repetidas'],
      [], 'Sin exclusiones generales: trabajar en rango medio',
      [(['extension_espinal'], 'Rango medio, sin colgarse de los ligamentos'), (['apoyo_manos_carga_alta'], 'Sin bloquear codos'), (['flexion_rotacion'], 'Sin buscar el rango final')],
      ['control_neutro', 'asimetrico', 'cadena_cerrada_mmii'], 'Control en rango medio → fuerza → velocidad', alias=['hipermovilidad', 'hiperlaxitud']),
    P('tendinopatias', 'Tendinopatías', 'Poblaciones especiales', 'Dolor tendinoso relacionado con la carga', ['Rotura o pérdida brusca de fuerza'],
      [], 'Sin exclusiones generales: se gestiona la carga',
      [(['carga_tobillo'], 'Isométricos primero si el tendón afectado es el de Aquiles'), (['apoyo_manos_carga_alta'], 'Si es de miembro superior, reducir la carga')],
      ['cadena_cerrada_mmii'], 'Isométricos → isotónicos lentos → carga pesada → almacenamiento de energía', alias=['tendinopatia', 'tendinitis']),
    P('fascia', 'Disfunción miofascial', 'Poblaciones especiales', 'Rigidez y dolor miofascial', ['Dolor nocturno o síntomas generales'],
      [], 'Sin exclusiones generales',
      [(['presion_intraabdominal_alta'], 'Respiración fluida')],
      ['respiracion', 'rotacion_espinal', 'inclinacion_lateral'], 'Movilidad multiplanar → carga variada', alias=['fascia', 'miofascial']),
]

# ---------- actualizar las 5 existentes ----------
ACT = {
    'hernia_lumbar': ('Hernia discal lumbar', 'Columna', ['hernia lumbar', 'hernia discal', 'l4', 'l5', 'lumbar']),
    'escoliosis': ('Escoliosis', 'Columna', ['escoliosis']),
    'femoropatelar': ('Condromalacia rotuliana y síndrome femoropatelar', 'Rodilla', ['femoropatelar', 'condromalacia', 'rotula', 'patelofemoral']),
    'inestabilidad_escapular': ('Escápula alada', 'Hombro', ['escapula alada', 'discinesia', 'serrato', 'inestabilidad escapular']),
    'embarazo': ('Embarazo', 'Poblaciones especiales', ['embarazo', 'embarazada', 'gestante']),
}
for p in d['patologias']:
    n, r, a = ACT[p['id']]
    p['nombre'], p['region'], p['alias'] = n, r, a
existentes = {p['id'] for p in d['patologias']}
for p in NUEVAS:
    assert p['id'] not in existentes, p['id']
d['patologias'] += NUEVAS

# validación
tags = set(d['vocabulario_tags'])
for p in d['patologias']:
    for t in p['excluir']['tags'] + [t for pr in p['precaucion'] for t in pr['tags']] + p['priorizar']:
        assert t in tags, (p['id'], t)
ORDEN = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales']
d['patologias'].sort(key=lambda p: ORDEN.index(p['region']))
d['version'] = '1.3.0'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
from collections import Counter
print(len(d['patologias']), Counter(p['region'] for p in d['patologias']))
