export interface TipoClase {
  id: string; nombre: string; desc: string;
  impulsar: string[]; evitar?: string[]; nivelMax?: number; nivelPref?: number;
  cuotas?: Record<string, number>; preferirAparatos?: boolean;
  /** Parte mínima de la clase con un tag (p. ej. Sculpt: más de la mitad con pesas), si el motor lo permite */
  exigir?: { tag: string; fraccion: number };
}

/** Cuotas relativas por bloque (se escalan a la duración) */
export const TIPOS: TipoClase[] = [
  { id: 'general', nombre: 'General equilibrada', desc: 'Reparte calentamiento, core, fuerza e integración.', impulsar: [] },
  { id: 'core', nombre: 'Core y control lumbopélvico', desc: 'Estabilidad en neutro y respiración.', impulsar: ['control_neutro', 'respiracion'], cuotas: { calentamiento: 2, core: 4, fuerza: 2, integracion: 1 } },
  { id: 'inferior', nombre: 'Tren inferior', desc: 'Glúteos, cadena cerrada y apoyo monopodal.', impulsar: ['cadena_cerrada_mmii', 'gluteo_medio', 'monopodal_carga'], cuotas: { calentamiento: 2, core: 1, fuerza: 5, integracion: 1 } },
  { id: 'superior', nombre: 'Tren superior y escápula', desc: 'Control escapular, tracciones y apoyos.', impulsar: ['escapula_estabilidad', 'apoyo_manos_carga_parcial'], cuotas: { calentamiento: 2, core: 2, fuerza: 4, integracion: 1 } },
  { id: 'movilidad', nombre: 'Movilidad de columna', desc: 'Rotación, inclinación y extensión.', impulsar: ['rotacion_espinal', 'inclinacion_lateral', 'extension_espinal'], cuotas: { calentamiento: 3, core: 1, fuerza: 1, integracion: 4 } },
  { id: 'postura', nombre: 'Extensión y postura', desc: 'Extensión torácica y escápula para posturas cifóticas.', impulsar: ['extension_espinal', 'escapula_estabilidad'], evitar: ['flexion_espinal_cargada'] },
  { id: 'equilibrio', nombre: 'Equilibrio y propiocepción', desc: 'Trabajo asimétrico y monopodal.', impulsar: ['asimetrico', 'monopodal_carga'], cuotas: { calentamiento: 2, core: 2, fuerza: 3, integracion: 2 } },
  { id: 'respiracion', nombre: 'Respiración y relajación', desc: 'Intensidad baja, respiración y movilidad.', impulsar: ['respiracion', 'rotacion_espinal'], evitar: ['presion_intraabdominal_alta', 'apoyo_manos_carga_alta', 'cabeza_elevada', 'flexion_espinal_cargada'], nivelMax: 1, cuotas: { calentamiento: 3, core: 2, fuerza: 1, integracion: 3 } },
  { id: 'suave', nombre: 'Suave y mayores', desc: 'Nivel básico, cadena cerrada y equilibrio sin rodar ni invertir.', impulsar: ['cadena_cerrada_mmii', 'asimetrico', 'control_neutro'], evitar: ['rodar_columna', 'inversion', 'apoyo_manos_carga_alta'], nivelMax: 1 },
  { id: 'aparatos', nombre: 'Circuito de aparatos', desc: 'Prioriza Reformer, Cadillac, Silla y Barrel.', impulsar: [], preferirAparatos: true },
  { id: 'sculpt', nombre: 'Sculpt: Pilates con pesas', desc: 'Fuerza con mancuernas y tobilleras ligeras, intercalada con aparatos. El peso sube poco a poco, solo con la técnica limpia.', impulsar: ['carga_externa'], exigir: { tag: 'carga_externa', fraccion: 0.55 }, cuotas: { calentamiento: 1, core: 2, fuerza: 5, integracion: 1 } },
  { id: 'intensa', nombre: 'Avanzada e intensa', desc: 'Repertorio de nivel alto y palancas largas.', impulsar: ['palanca_larga_piernas', 'apoyo_manos_carga_alta'], nivelPref: 3 },
];

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// ---------------- Sesión de valoración ----------------
export interface LecturaTest { id: string; l: string; txt: string; impulsar: string[]; evitar: string[]; consejo: string }
export interface TestValoracion {
  id: string; nombre: string; estructura: string; procedimiento: string; normal: string; alterado: string;
  impulsar: string[]; evitar: string[]; consejo: string;
  /** Si el resultado está alterado, cómo leerlo (p. ej., corto frente a rígido) */
  lecturas?: LecturaTest[];
  refs?: string[];
}
export const TESTS: TestValoracion[] = [
  { id: 'resp', nombre: 'Respiración costal lateral', estructura: 'diafragma', procedimiento: 'En supino con rodillas flexionadas, manos en las costillas inferiores. Pide 3 respiraciones profundas.',
    normal: 'Las costillas se abren hacia los lados de forma simétrica sin elevar los hombros.', alterado: 'Respiración apical, asimetría o abdomen rígido.',
    impulsar: ['respiracion'], evitar: [], consejo: 'Empieza cada clase con respiración costal guiada.' },
  { id: 'ccf', nombre: 'Flexión craneocervical', estructura: 'flexores_cervicales', procedimiento: 'En supino, pide asentir sin levantar la cabeza y mantener 10 s.',
    normal: 'Mantiene 10 s sin que sobresalga el esternocleidomastoideo.', alterado: 'Sobresale el esternocleidomastoideo, tiembla o adelanta el mentón.',
    impulsar: ['escapula_estabilidad'], evitar: ['cabeza_elevada'], consejo: 'Trabajo abdominal con la cabeza apoyada hasta que lo controle.' },
  { id: 'diastasis', nombre: 'Curl-up: separación de rectos', estructura: 'recto_abdominal', procedimiento: 'En supino, eleva la cabeza y mide con los dedos la separación de los rectos en el ombligo, por encima y por debajo.',
    normal: 'Separación menor de 2 dedos y la línea alba se tensa.', alterado: 'Separación de 2 dedos o más, o la línea alba se abomba.',
    impulsar: ['respiracion', 'control_neutro'], evitar: ['flexion_espinal_cargada', 'presion_intraabdominal_alta'], consejo: 'Sin flexión cargada hasta que la línea alba transmita tensión.' },
  { id: 'ritmo', nombre: 'Ritmo lumbopélvico en flexión de pie', estructura: 'columna_lumbar', procedimiento: 'De pie, pide tocar los pies con rodillas extendidas y observa de lado.',
    normal: 'La lumbar se redondea y la pelvis rota hacia delante de forma progresiva.', alterado: 'Todo el movimiento sale de la lumbar o de la cadera, o reproduce dolor.',
    impulsar: ['control_neutro'], evitar: [], consejo: 'Enseña la bisagra de cadera y la disociación cadera-pelvis.' },
  { id: 'aslr', nombre: 'ASLR (elevación activa de pierna recta)', estructura: 'pelvis_si', procedimiento: 'En supino, eleva una pierna recta 20 cm. Repite comprimiendo la pelvis con tus manos.',
    normal: 'Sin esfuerzo ni diferencias entre lados.', alterado: 'Pesadez o dolor que mejora al comprimir la pelvis.',
    impulsar: ['control_neutro', 'respiracion'], evitar: [], consejo: 'Falta cierre de fuerza: transverso, glúteo mayor y suelo pélvico.' },
  { id: 'slr', nombre: 'Elevación pasiva de pierna recta', estructura: 'isquiosurales', procedimiento: 'En supino, eleva su pierna recta con la pelvis estabilizada hasta notar tensión.',
    normal: 'Unos 70–80° sin dolor irradiado.', alterado: 'Menos de 70°, o dolor u hormigueo que baja por la pierna.',
    impulsar: [], evitar: [], consejo: 'Si hay síntomas irradiados, rodillas flexionadas en las palancas de piernas y derivar si persisten.' },
  { id: 'thomas', nombre: 'Test de Thomas modificado', estructura: 'psoas', procedimiento: 'Sentado al borde de la camilla, túmbalo abrazando una rodilla; la otra pierna cuelga.',
    normal: 'El muslo que cuelga llega a la horizontal y la rodilla flexiona unos 90°.', alterado: 'El muslo queda elevado (psoas) o la rodilla no flexiona (recto femoral).',
    impulsar: ['control_neutro'], evitar: [], consejo: 'Palancas de piernas más altas hasta que la lumbar no se arquee.' },
  { id: 'trendelenburg', nombre: 'Apoyo monopodal 30 s (Trendelenburg)', estructura: 'gluteo_medio', procedimiento: 'De pie sobre una pierna durante 30 s; observa la pelvis por detrás.',
    normal: 'La pelvis se mantiene nivelada.', alterado: 'Cae la pelvis contraria o inclina el tronco hacia el apoyo.',
    impulsar: ['gluteo_medio', 'asimetrico'], evitar: [], consejo: 'Serie de costado y apoyo monopodal con ayuda.' },
  { id: 'puente1', nombre: 'Puente monopodal', estructura: 'gluteo_mayor', procedimiento: 'En supino, puente sobre una pierna con la otra extendida; 10 repeticiones.',
    normal: 'La pelvis no cae y no aparecen calambres en los isquios.', alterado: 'Cae la pelvis, arquea la lumbar o tiene calambres en los isquios.',
    impulsar: ['cadena_cerrada_mmii', 'gluteo_medio'], evitar: [], consejo: 'Puente bipodal con aro y progresión a monopodal.' },
  { id: 'lateral', nombre: 'Plancha lateral', estructura: 'cuadrado_lumbar', procedimiento: 'Plancha lateral sobre antebrazo y rodillas o pies; mide el tiempo de cada lado.',
    normal: 'Tiempos parecidos entre lados y sin dolor.', alterado: 'Diferencia clara entre lados o no puede mantener la línea.',
    impulsar: ['inclinacion_lateral', 'control_neutro'], evitar: [], consejo: 'Trabajo lateral asimétrico: más series en el lado débil.' },
  { id: 'serrato', nombre: 'Push-up plus en la pared', estructura: 'serrato', procedimiento: 'Manos en la pared a la altura de los hombros; empuja separando las escápulas.',
    normal: 'El borde medial de la escápula queda pegado al tórax.', alterado: 'Escápula alada o hombros que suben.',
    impulsar: ['escapula_estabilidad', 'apoyo_manos_carga_parcial'], evitar: ['apoyo_manos_carga_alta'], consejo: 'Sin planchas completas: apoyo parcial con muelle ligero.' },
  { id: 'brazos', nombre: 'Elevación de brazos en supino', estructura: 'dorsal_ancho', procedimiento: 'En supino con rodillas flexionadas, sube los brazos por encima de la cabeza hasta el suelo.',
    normal: 'Los brazos llegan al suelo sin que se arquee la lumbar ni se abran las costillas.', alterado: 'Se arquea la lumbar, se abren las costillas o no llegan.',
    impulsar: ['extension_espinal', 'control_neutro'], evitar: [], consejo: 'Movilidad torácica y brazos por encima de la cabeza con costillas cerradas.' },
  { id: 'stepdown', nombre: 'Step-down a una pierna', estructura: 'femoropatelar', procedimiento: 'Desde un escalón bajo, baja el talón contrario al suelo lentamente; 5 repeticiones.',
    normal: 'La rodilla sigue la línea del segundo dedo y la pelvis está nivelada.', alterado: 'La rodilla se va hacia dentro, cae la pelvis o hay dolor en la rótula.',
    impulsar: ['gluteo_medio', 'cadena_cerrada_mmii'], evitar: [], consejo: 'Footwork en rango corto y glúteo medio en cada clase.' },
  { id: 'impacto_posparto', nombre: 'Prueba de carga e impacto (posparto)', estructura: 'suelo_pelvico',
    procedimiento: 'Antes de volver a saltar o a correr: caminar 30 min; equilibrio a una pierna 10 s; 10 sentadillas a una pierna; trotar en el sitio 1 min; 10 saltos hacia delante; 10 saltos a una pierna por lado; 10 «running man» por lado (brazo y rodilla contrarios); 20 elevaciones de talón; 20 puentes y 20 levantadas de silla a una pierna por lado.',
    normal: 'Lo hace todo sin pérdidas de orina, sin pesadez vaginal y sin dolor.', alterado: 'Pérdidas, pesadez, abombamiento o dolor en alguna prueba, o no completa las repeticiones.',
    impulsar: ['cadena_cerrada_mmii', 'gluteo_medio', 'monopodal_carga'], evitar: ['impacto'], consejo: 'Todavía sin saltos: fuerza de cadera y piernas, suelo pélvico a diario y repetir la prueba en el re-test.', refs: ['christopher2024', 'donnelly2020'] },
  { id: 'talon', nombre: 'Elevaciones de talón a una pierna', estructura: 'triceps_sural', procedimiento: 'De pie sobre una pierna, elevaciones de talón al ritmo de un metrónomo hasta la fatiga; compara lados.',
    normal: 'Número parecido entre lados y sin dolor en el tendón.', alterado: 'Diferencia clara entre lados o dolor en el Aquiles.',
    impulsar: ['carga_tobillo'], evitar: [], consejo: 'Footwork sobre metatarsos con carga progresiva.' },
  // Observación del footwork del primer día: con los mismos muelles se repite en el re-test para comparar
  { id: 'footwork', nombre: 'Footwork en el reformer: primer día', estructura: 'triceps_sural',
    procedimiento: 'En el reformer, con los muelles habituales del estudio y anotándolos, 8 repeticiones en cada posición: metatarsos en la barra, arcos, talones y tendon stretch (el talón baja por debajo de la barra y vuelve a subir). Mira de frente y de lado. En el re-test usa los mismos muelles.',
    normal: 'La rodilla sigue la línea del segundo dedo, el tobillo no rueda hacia dentro ni hacia fuera, la rodilla estira sin bloquearse, la pelvis está quieta, el carro vuelve sin golpe y en tendon stretch el talón baja y sube con control.',
    alterado: 'Las rodillas se van hacia dentro, el tobillo rueda, la rodilla se bloquea al estirar, el talón apenas baja en tendon stretch o el carro vuelve de golpe.',
    impulsar: ['cadena_cerrada_mmii', 'carga_tobillo'], evitar: [], consejo: 'Elige lo que más se ve y anota los muelles: el mes que viene compara con los mismos.',
    lecturas: [
      { id: 'rodillas_dentro', l: 'Rodillas hacia dentro', txt: 'Al empujar, la rodilla cae hacia la línea media: falta control de la cadera.', impulsar: ['gluteo_medio', 'cadena_cerrada_mmii'], evitar: [], consejo: 'Footwork en rango corto con la rodilla sobre el segundo dedo; una banda por encima de las rodillas da una referencia. Glúteo medio en cada clase.' },
      { id: 'tobillo', l: 'El tobillo rueda', txt: 'El pie se hunde hacia dentro o carga por el borde externo: no mantiene el reparto entre el dedo gordo y el pequeño.', impulsar: ['carga_tobillo'], evitar: [], consejo: 'Metatarsos en la barra con el peso entre el dedo gordo y el pequeño, y elevaciones de talón lentas antes de subir la carga.' },
      { id: 'bloqueo', l: 'Rodilla bloqueada al estirar', txt: 'Al final del empuje la rodilla se va hacia atrás (hiperextensión).', impulsar: ['cadena_cerrada_mmii'], evitar: [], consejo: 'Estira hasta casi recto sin bloquear y quita algo de rango al final; la indicación es «rodillas largas, no atrás».' },
      { id: 'talon', l: 'Poco rango en tendon stretch', txt: 'El talón apenas baja por debajo de la barra o lo sube con prisa.', impulsar: ['carga_tobillo'], evitar: [], consejo: 'Tendon stretch lento y en rango cómodo, con pausa abajo. Si duele el Aquiles, rango corto y usa el semáforo de dolor.' },
      { id: 'carro', l: 'El carro vuelve de golpe', txt: 'Pierde el control al volver: la vuelta es más rápida que la salida.', impulsar: ['cadena_cerrada_mmii'], evitar: [], consejo: 'Cuenta 2 para salir y 3 para volver. Si aun así no controla, pregúntate para qué cambias el muelle antes de cambiarlo.' },
    ] },
  // Pruebas de flexibilidad relativa: separan corto de rígido y localizan qué segmento cede
  { id: 'rodilla_prono', nombre: 'Flexión de rodilla en prono: ¿corto o rígido?', estructura: 'recto_femoral',
    procedimiento: 'En prono, dobla su rodilla despacio y mira la pelvis. Repite sujetando el sacro con la palma para que la pelvis no se mueva.',
    normal: 'La rodilla pasa de 120° sin que la pelvis bascule ni la lumbar se arquee.', alterado: 'La pelvis bascula o la lumbar se arquea antes de terminar, o la rodilla se queda corta.',
    impulsar: ['control_neutro'], evitar: [], consejo: 'Elige la lectura tras repetir con la pelvis sujeta.', refs: ['vandillen2001'],
    lecturas: [
      { id: 'rigido', l: 'Rígido, no corto', txt: 'Con la pelvis sujeta, la rodilla llega lejos: el músculo tiene longitud, pero arrastra la pelvis antes de que la frene el abdomen.', impulsar: ['control_neutro'], evitar: [], consejo: 'Estirar más no lo arregla: flexiones de rodilla en prono con el pubis pesado y rango corto.' },
      { id: 'corto', l: 'Corto', txt: 'Con la pelvis sujeta, la rodilla se queda corta: falta longitud.', impulsar: ['control_neutro', 'rodillas_apoyo'], evitar: [], consejo: 'Alarga el recto femoral con la pelvis fijada (thigh stretch, psoas arrodillado con retroversión) y añade el control en prono.' },
      { id: 'ambos', l: 'Corto y rígido', txt: 'La pelvis se va pronto y, sujetándola, la rodilla tampoco llega.', impulsar: ['control_neutro', 'rodillas_apoyo'], evitar: [], consejo: 'Primero el control con rango corto; después, alargar con la pelvis fijada.' },
    ] },
  { id: 'bisagra', nombre: 'Bisagra de cadera con pica', estructura: 'columna_lumbar',
    procedimiento: 'De pie, una pica a lo largo de la espalda tocando cabeza, zona dorsal y sacro. Pide inclinar el tronco llevando la cadera atrás con las rodillas suaves.',
    normal: 'Mantiene los tres contactos hasta inclinar el tronco unos 45° o más.', alterado: 'Pierde el contacto del sacro o de la zona dorsal antes de inclinarse, o aparece dolor.',
    impulsar: ['control_neutro'], evitar: [], consejo: 'Elige qué contacto se pierde.', refs: ['esola1996', 'li1996'],
    lecturas: [
      { id: 'lumbar', l: 'Se despega la lumbar', txt: 'La lumbar flexiona antes de que la cadera termine: la cadera es el segmento rígido y la lumbar el que cede.', impulsar: ['control_neutro', 'cadena_cerrada_mmii'], evitar: [], consejo: 'Bisagra con pica en cada clase y flexión de cadera con columna neutra (rocking en cuadrupedia).' },
      { id: 'dorsal', l: 'Se despega la zona dorsal', txt: 'La cabeza o la zona dorsal se adelantan: cede la columna torácica.', impulsar: ['extension_espinal', 'escapula_estabilidad'], evitar: [], consejo: 'Extensión torácica y escápulas abajo durante la bisagra.' },
    ] },
  { id: 'slr_neural', nombre: 'Pierna recta con el tobillo: ¿músculo o nervio?', estructura: 'isquiosurales',
    procedimiento: 'Eleva su pierna recta hasta que note tensión. Sin mover la cadera, lleva el pie hacia flexión dorsal y luego relájalo.',
    normal: 'La sensación no cambia al mover el tobillo: la tensión es muscular.', alterado: 'La sensación aumenta con el pie flexionado y baja al relajarlo: hay un componente neural.',
    impulsar: [], evitar: ['palanca_larga_piernas'], consejo: 'No estires los isquios en tensión máxima ni con rebotes; palancas de piernas con rodillas flexionadas. Si hay hormigueo, adormecimiento o pérdida de fuerza, deriva.' },
  { id: 'asistencia_escapular', nombre: 'Test de asistencia escapular', estructura: 'serrato',
    procedimiento: 'De pie, pide elevar el brazo por delante hasta donde moleste o llegue. Repite ayudando a la escápula: una mano empuja el ángulo inferior hacia fuera y arriba y la otra estabiliza su borde superior.',
    normal: 'No hay diferencia: sin dolor en ninguno de los dos intentos.', alterado: 'Con tu ayuda duele menos o sube más: la escápula forma parte del problema.',
    impulsar: ['escapula_estabilidad'], evitar: ['overhead'], consejo: 'Serrato y trapecio inferior (rotación superior de la escápula) antes de cargar por encima de la cabeza; brazos arriba solo sin dolor.', refs: ['kibler2013'] },
];

/** Gravedad de un resultado para comparar valoraciones (re-test) */
export const GRAVEDAD: Record<string, number> = { normal: 0, alterado: 1, dolor: 2 };
export const DIAS_RETEST = 28;

// ---------------- Palpación ----------------
export interface PuntoOseo { id: string; nombre: string; region: string; pasos: string[]; uso: string }
export const PUNTOS: PuntoOseo[] = [
  { id: 'occipital', nombre: 'Protuberancia occipital externa', region: 'Cabeza y cuello', pasos: ['Desliza los dedos por la línea media de la nuca hacia arriba.', 'El primer relieve óseo marcado en la base del cráneo es la protuberancia.'], uso: 'Apoyo de la mano para guiar la flexión craneocervical en el trabajo abdominal.' },
  { id: 'c7', nombre: 'Apófisis espinosa de C7', region: 'Cabeza y cuello', pasos: ['Busca la espinosa más prominente en la base del cuello.', 'Pide extender el cuello: la de C6 se hunde bajo el dedo y la de C7 permanece.'], uso: 'Referencia del final de la columna cervical y de la alineación de la cabeza.' },
  { id: 'yugular', nombre: 'Escotadura yugular', region: 'Tórax', pasos: ['Localiza el borde superior del esternón entre las dos clavículas.', 'Es la depresión en forma de U sobre el manubrio.'], uso: 'Inicio de la extensión torácica: el esternón “se eleva” hacia delante.' },
  { id: 'xifoides', nombre: 'Apófisis xifoides', region: 'Tórax', pasos: ['Sigue el esternón hacia abajo hasta donde se unen los rebordes costales.', 'Palpa con suavidad: es pequeña y puede ser sensible.'], uso: 'Referencia del cierre costal en la flexión de tronco.' },
  { id: 'reborde', nombre: 'Reborde costal (costillas inferiores)', region: 'Tórax', pasos: ['Desde la xifoides sigue el borde de las costillas hacia los lados.', 'Coloca las manos abiertas sobre las costillas laterales.'], uso: 'Guía de la respiración costal lateral y del cierre de costillas.' },
  { id: 'costilla12', nombre: '12.ª costilla', region: 'Tórax', pasos: ['En prono, palpa lateral a los erectores por encima de la cresta ilíaca.', 'Sigue el borde de la última costilla flotante hacia fuera.'], uso: 'Inserción del cuadrado lumbar y referencia en el trabajo lateral.' },
  { id: 'acromion', nombre: 'Acromion', region: 'Hombro', pasos: ['Sigue la espina de la escápula hacia fuera hasta su extremo plano.', 'Es la parte más lateral y superior del hombro.'], uso: 'Referencia de hombros “lejos de las orejas” y de la alineación en rotaciones.' },
  { id: 'coracoides', nombre: 'Apófisis coracoides', region: 'Hombro', pasos: ['Bajo el tercio lateral de la clavícula, unos 2–3 cm por debajo.', 'Presiona en profundidad hacia atrás: suele ser sensible.'], uso: 'Referencia de hombros adelantados (pectoral menor).' },
  { id: 'espina_escapula', nombre: 'Espina de la escápula', region: 'Hombro', pasos: ['Palpa la cresta ósea horizontal en la parte alta de la escápula.', 'Su raíz medial está a la altura de T3.'], uso: 'Referencia de la posición de la escápula y del trapecio inferior.' },
  { id: 'angulo_inferior', nombre: 'Ángulo inferior de la escápula', region: 'Hombro', pasos: ['Sigue el borde medial de la escápula hacia abajo hasta su vértice.', 'Suele estar a la altura de T7 con el brazo relajado.'], uso: 'Contacto clave para guiar la rotación superior y detectar escápula alada.' },
  { id: 'borde_medial', nombre: 'Borde medial de la escápula', region: 'Hombro', pasos: ['Pide llevar la mano a la espalda para que se marque.', 'Recorre el borde entre la raíz de la espina y el ángulo inferior.'], uso: 'Si se despega del tórax en apoyos, el serrato no está trabajando.' },
  { id: 'espinosas_lumbares', nombre: 'Espinosas lumbares', region: 'Columna y pelvis', pasos: ['Traza la línea entre los puntos más altos de las crestas ilíacas: cruza a la altura de L4–L5.', 'Desde ahí cuenta las espinosas hacia arriba.'], uso: 'Referencia para la articulación segmentaria en puentes y roll downs.' },
  { id: 'cresta', nombre: 'Cresta ilíaca', region: 'Columna y pelvis', pasos: ['Coloca las manos en la cintura con los pulgares hacia atrás.', 'El borde óseo bajo las manos es la cresta.'], uso: 'Referencia de pelvis nivelada en apoyos monopodales y rotaciones.' },
  { id: 'eias', nombre: 'Espina ilíaca anterosuperior (EIAS)', region: 'Columna y pelvis', pasos: ['Sigue la cresta ilíaca hacia delante y abajo.', 'El relieve óseo más anterior es la EIAS.'], uso: 'Las dos EIAS y el pubis forman el triángulo de la pelvis neutra.' },
  { id: 'eips', nombre: 'Espina ilíaca posterosuperior (EIPS)', region: 'Columna y pelvis', pasos: ['Busca los hoyuelos de la parte baja de la espalda.', 'Justo debajo está la EIPS, a la altura de S2.'], uso: 'Referencia del sacro y de la simetría pélvica.' },
  { id: 'sacro', nombre: 'Sacro', region: 'Columna y pelvis', pasos: ['Entre las dos EIPS y hacia abajo hasta el pliegue glúteo.', 'Superficie ósea plana y triangular.'], uso: 'Mano en el sacro para que permanezca “pesado” en supino y prono.' },
  { id: 'coccix', nombre: 'Cóccix', region: 'Columna y pelvis', pasos: ['Al final del sacro, en el inicio del pliegue interglúteo.', 'Palpa sobre la ropa y con permiso.'], uso: 'Referencia de la elongación axial (“coxis hacia los talones”).' },
  { id: 'pubis', nombre: 'Sínfisis del pubis', region: 'Columna y pelvis', pasos: ['Pide al alumno que la localice él mismo con la mano.', 'Es el borde óseo anterior en la línea media, bajo el abdomen.'], uso: 'Tercer vértice del triángulo de la pelvis neutra; preferible que lo palpe el alumno.' },
  { id: 'isquion', nombre: 'Tuberosidad isquiática', region: 'Columna y pelvis', pasos: ['Pide sentarse sobre las manos: son los “huesos de sentarse”.', 'En decúbito lateral con la cadera flexionada se palpan bajo el glúteo.'], uso: 'Base del sentado sobre los isquiones en Spine Stretch, Saw y Mermaid.' },
  { id: 'trocanter', nombre: 'Trocánter mayor', region: 'Cadera y rodilla', pasos: ['Mano plana en la cara lateral de la cadera, un palmo bajo la cresta.', 'Pide rotar la pierna: el trocánter se mueve bajo la mano.'], uso: 'Pelvis apilada en la serie de costado; zona sensible en tendinopatía glútea.' },
  { id: 'rotula', nombre: 'Rótula', region: 'Cadera y rodilla', pasos: ['Con la rodilla extendida y relajada, palpa sus bordes.', 'Al contraer el cuádriceps sube y se fija.'], uso: 'Alinear la rodilla con el segundo dedo en Footwork y sentadillas.' },
  { id: 'tub_tibial', nombre: 'Tuberosidad tibial', region: 'Cadera y rodilla', pasos: ['Sigue el tendón rotuliano hacia abajo desde la rótula.', 'El relieve en la cara anterior de la tibia es la tuberosidad.'], uso: 'Inserción del cuádriceps; referencia del eje de la pierna.' },
  { id: 'cabeza_perone', nombre: 'Cabeza del peroné', region: 'Cadera y rodilla', pasos: ['En la cara posterolateral, a la altura de la tuberosidad tibial.', 'Sigue el tendón del bíceps femoral hasta su inserción.'], uso: 'Referencia lateral de la rodilla; el nervio peroneo pasa justo debajo, palpar con suavidad.' },
  { id: 'interlinea', nombre: 'Interlínea articular de la rodilla', region: 'Cadera y rodilla', pasos: ['Con la rodilla flexionada a 90°, palpa a ambos lados del tendón rotuliano.', 'El hueco entre fémur y tibia es la interlínea.'], uso: 'Dolor localizado aquí orienta a menisco: derivar antes de cargar.' },
  { id: 'maleolo_medial', nombre: 'Maléolo medial', region: 'Tobillo y pie', pasos: ['Relieve óseo en la cara interna del tobillo.', 'Es el extremo distal de la tibia.'], uso: 'Alinear los talones en posición Pilates y en Footwork.' },
  { id: 'maleolo_lateral', nombre: 'Maléolo lateral', region: 'Tobillo y pie', pasos: ['Relieve en la cara externa del tobillo, más bajo y posterior que el medial.', 'Es el extremo distal del peroné.'], uso: 'Referencia tras esguinces: el ligamento peroneoastragalino anterior está justo delante.' },
  { id: 'calcaneo', nombre: 'Calcáneo', region: 'Tobillo y pie', pasos: ['Toma el talón con la mano.', 'Observa si cae hacia dentro o hacia fuera en apoyo.'], uso: 'Mano en el talón para alinear el retropié en Footwork y elevaciones.' },
  { id: 'metatarso1', nombre: 'Cabeza del 1.er metatarsiano', region: 'Tobillo y pie', pasos: ['Sigue el borde interno del pie hasta la base del dedo gordo.', 'El relieve en la articulación con el dedo es la cabeza.'], uso: 'Apoyo del antepié; zona dolorosa en hallux valgus.' },
];

/** Reglas de contacto manual: se aplican según los movimientos y características del ejercicio */
export const CONTACTOS: { si: (e: any) => boolean; punto: string; txt: string }[] = [
  { si: (e) => e.tags.includes('cabeza_elevada'), punto: 'occipital', txt: 'Mano bajo el occipital para dar apoyo y guiar la flexión craneocervical.' },
  { si: (e) => e.tags.includes('escapula_estabilidad') || e.movimientos.some((m: string) => m.includes('escapula')), punto: 'angulo_inferior', txt: 'Mano plana en el ángulo inferior de la escápula: que no se despegue del tórax.' },
  { si: (e) => e.movimientos.includes('estab_lumbar') || e.tags.includes('control_neutro'), punto: 'eias', txt: 'Manos sobre las EIAS para detectar balanceo o rotación de la pelvis.' },
  { si: (e) => e.movimientos.includes('ext_tronco'), punto: 'yugular', txt: 'Una mano bajo el esternón para iniciar la extensión torácica y otra en el sacro para que la lumbar no se arquee.' },
  { si: (e) => e.movimientos.includes('flex_tronco'), punto: 'reborde', txt: 'Manos en las costillas inferiores para que se cierren al flexionar.' },
  { si: (e) => e.movimientos.includes('rot_tronco'), punto: 'cresta', txt: 'Una mano en el acromion y otra en la cresta ilíaca para disociar tórax y pelvis.' },
  { si: (e) => e.movimientos.includes('incl_tronco'), punto: 'cresta', txt: 'Mano en la cresta ilíaca contraria para anclar el isquion.' },
  { si: (e) => e.tags.includes('respiracion'), punto: 'reborde', txt: 'Manos en las costillas laterales para guiar la expansión.' },
  { si: (e) => e.tags.includes('decubito_lateral') || e.tags.includes('gluteo_medio'), punto: 'trocanter', txt: 'Mano en el trocánter mayor o la cresta para mantener la pelvis apilada.' },
  { si: (e) => e.tags.includes('cadena_cerrada_mmii') || e.movimientos.includes('ext_rodilla'), punto: 'rotula', txt: 'Dedos a los lados de la rodilla para alinearla con el segundo dedo del pie.' },
  { si: (e) => e.tags.includes('carga_tobillo') || e.movimientos.includes('flex_plantar'), punto: 'calcaneo', txt: 'Mano en el talón para alinear el retropié.' },
  { si: (e) => e.tags.includes('prono'), punto: 'sacro', txt: 'Mano en el sacro para mantenerlo pesado.' },
];
