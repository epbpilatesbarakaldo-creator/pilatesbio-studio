// Ruta de fundamentos: lo que el alumno tiene que dominar antes de los ejercicios
// y lo que el instructor tiene que saber enseñar. Cada ejercicio de la app enlaza
// con los fundamentos que necesita (ver engine/ensenar.ts).

export interface Fundamento {
  id: string; orden: number; nombre: string; corto: string;
  porque: string;            // por qué importa (biomecánica, en dos frases)
  ensenar: string[];         // pasos para enseñarlo desde cero
  cues: { tipo: 'verbal' | 'imagen' | 'tactil'; texto: string }[];
  test: string;              // cómo saber que el alumno lo domina
  errores: { error: string; corregir: string }[];
  practicar: string[];       // ids de ejercicios para trabajarlo
}

export const FUNDAMENTOS: Fundamento[] = [
  {
    id: 'respiracion', orden: 1, nombre: 'Respiración costolateral', corto: 'Respiración',
    porque: 'Coordina el diafragma con el transverso y el suelo pélvico, que forman el cilindro que protege la columna. Si el alumno bloquea la respiración o respira con los hombros, sube la presión intraabdominal sin control y se cargan cuello y suelo pélvico.',
    ensenar: [
      'Tumbado en supino con rodillas flexionadas: manos del alumno en los laterales de las costillas bajas.',
      'Inhala por la nariz llevando el aire a las manos: las costillas se abren hacia los lados y hacia atrás, sin que suban los hombros ni se abombe la tripa.',
      'Exhala por la boca, largo, notando cómo las costillas se cierran hacia el centro y el abdomen bajo se recoge suavemente hacia dentro y hacia arriba.',
      'Cuando lo controle tumbado, repítelo sentado y luego mientras mueve un brazo o una pierna.',
      'Regla general: exhalar en el esfuerzo o en la fase que más pide estabilidad; nunca apnea.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'Las costillas son un acordeón que se abre a los lados.' },
      { tipo: 'verbal', texto: 'Cierra las costillas como si abrocharas una cremallera de abajo arriba.' },
      { tipo: 'tactil', texto: 'Tus manos en sus costillas bajas: «empuja mis manos con el aire».' },
    ],
    test: 'Hace 5 respiraciones seguidas con expansión lateral visible, sin elevar hombros ni abombar el abdomen, y mantiene el ritmo mientras desliza una pierna.',
    errores: [
      { error: 'Respiración apical: suben los hombros y se tensa el cuello.', corregir: 'Manos en las costillas bajas y pedir que el aire vaya «a las manos»; hombros pesados hacia el suelo.' },
      { error: 'Abomba el abdomen al exhalar o empuja hacia abajo.', corregir: 'Exhalar como soplando por una pajita y notar que el abdomen bajo se recoge hacia dentro y hacia arriba.' },
      { error: 'Contiene la respiración en el esfuerzo.', corregir: 'Contar en voz alta durante el esfuerzo; si no puede hablar, la carga es excesiva.' },
    ],
    practicar: ['fund_respiracion', 'fund_basculacion', 'fund_costal_oposicion'],
  },
  {
    id: 'neutro', orden: 2, nombre: 'Pelvis y columna en neutro', corto: 'Neutro',
    porque: 'El neutro reparte la carga entre discos y articulaciones y es la posición desde la que el core estabiliza mejor. Encontrarlo y mantenerlo es la base de casi todo el repertorio; la impronta (imprint) es una adaptación temporal, no la norma.',
    ensenar: [
      'Supino, rodillas flexionadas: talones de las manos en las espinas ilíacas (EIAS) y dedos hacia el pubis, formando un triángulo.',
      'Bascula la pelvis exagerando hacia delante (arco lumbar) y hacia atrás (lumbar pegada) para que note los dos extremos.',
      'Busca el punto medio: EIAS y pubis en el mismo plano horizontal, el triángulo «nivelado». Queda un pequeño espacio bajo la lumbar.',
      'Mantén el neutro mientras respira y después mientras desliza un talón por el suelo.',
      'Explica cuándo usar impronta: palancas largas de piernas que todavía no controla en neutro o dolor lumbar en extensión.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'La pelvis es un bol lleno de agua: que no se derrame ni hacia delante ni hacia atrás.' },
      { tipo: 'imagen', texto: 'El triángulo de tus manos es una mesa: que quede plana.' },
      { tipo: 'tactil', texto: 'Una mano bajo su lumbar: «que mi mano no quede aplastada ni libre».' },
    ],
    test: 'Encuentra el neutro sin ayuda en supino, sentado y en cuadrupedia, y lo mantiene durante 5 respiraciones y un deslizamiento de pierna.',
    errores: [
      { error: 'Confunde neutro con aplastar la lumbar contra el suelo.', corregir: 'Volver al triángulo de manos y comprobar que queda un pequeño espacio natural bajo la lumbar.' },
      { error: 'Lo encuentra, pero lo pierde al mover las piernas.', corregir: 'Reducir el movimiento (solo deslizar el talón) y avanzar cuando la pelvis no se mueva.' },
      { error: 'Aprieta glúteos para fijar la pelvis.', corregir: 'Glúteos relajados: la estabilidad viene del abdomen profundo, no de bloquear.' },
    ],
    practicar: ['fund_basculacion', 'fund_liberar_cadera', 'fund_arcos_femur'],
  },
  {
    id: 'estabilidad_pelvica', orden: 3, nombre: 'Estabilidad lumbopélvica con movimiento de piernas', corto: 'Estabilidad pélvica',
    porque: 'Disociar el movimiento de la cadera del de la pelvis protege la lumbar cuando las piernas son una palanca larga o cuando el apoyo es asimétrico. Es la habilidad que más falla en clase y la que más lesiones previene.',
    ensenar: [
      'Desde neutro en supino: desliza un talón por el suelo y vuelve, sin que la pelvis se mueva (manos en las EIAS como testigo).',
      'Arcos de fémur: sube una pierna a mesa y bájala; la rodilla se detiene encima de la cadera y la pelvis no rueda.',
      'Las dos piernas a mesa, de una en una; después toques de pie alternos (toe taps).',
      'Alarga la palanca poco a poco (extender la rodilla, bajar más la pierna) solo mientras la pelvis siga quieta.',
      'Lleva el mismo control a decúbito lateral (pelvis apilada) y de pie sobre una pierna.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'La pierna se mueve sola, como una llave en la cerradura: la pelvis no gira.' },
      { tipo: 'imagen', texto: 'Dos faros en las caderas que siempre alumbran al techo.' },
      { tipo: 'tactil', texto: 'Tus manos en sus crestas ilíacas: «que mis manos no noten nada».' },
    ],
    test: 'Hace 8 toe taps alternos y 5 extensiones de pierna desde mesa sin que la pelvis rote ni se arquee la lumbar.',
    errores: [
      { error: 'La pelvis rueda hacia el lado de la pierna que se mueve.', corregir: 'Reducir el recorrido y activar el oblicuo del lado contrario; comprobar con las manos en las EIAS.' },
      { error: 'Arquea la lumbar al bajar las piernas.', corregir: 'Subir el ángulo de las piernas o flexionar las rodillas: la palanca la marca la lumbar, no la pierna.' },
      { error: 'Compensa con los flexores de cadera y se agarra el psoas.', corregir: 'Exhalar al bajar la pierna y pensar en alargarla, no en sostenerla.' },
    ],
    practicar: ['fund_arcos_femur', 'mat_toe_taps', 'fund_dead_bug', 'fund_clam'],
  },
  {
    id: 'escapula', orden: 4, nombre: 'Estabilidad escapular', corto: 'Escápula',
    porque: 'La escápula es la base del brazo: si no está estable sobre el tórax, el hombro y el cuello compensan. Es imprescindible en apoyos sobre las manos, trabajo con correas y brazos por encima de la cabeza.',
    ensenar: [
      'Sentado o en supino: eleva y desciende los hombros, junta y separa las escápulas, para que sienta los extremos.',
      'Busca el punto medio: escápulas planas sobre la espalda, ni pegadas ni abiertas, hombros lejos de las orejas.',
      'Brazos al techo en supino: empuja hacia el techo (protracción) y vuelve sin perder la posición del tórax.',
      'Lleva el control a cuadrupedia: empuja el suelo sin hundirte entre las escápulas.',
      'Después a apoyos parciales (rodillas flotantes) y por último a la plancha.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'Las escápulas se deslizan hacia los bolsillos traseros del pantalón.' },
      { tipo: 'verbal', texto: 'Empuja el suelo lejos de ti.' },
      { tipo: 'tactil', texto: 'Tu mano en el borde interno de su escápula: «que no se despegue de mi mano».' },
    ],
    test: 'Mantiene 30 s en cuadrupedia con rodillas flotantes sin que el borde de la escápula se despegue ni se hunda el pecho.',
    errores: [
      { error: 'Hombros a las orejas.', corregir: 'Alargar el cuello y llevar las escápulas hacia abajo antes de mover el brazo.' },
      { error: 'Escápula alada en apoyo.', corregir: 'Empujar el suelo (activar el serrato) y bajar la carga: de plancha a rodillas o a la pared.' },
      { error: 'Junta las escápulas en exceso y bloquea.', corregir: 'Buscar escápulas «planas», no pellizcadas.' },
    ],
    practicar: ['fund_porteria', 'acc_aro_press', 'fund_hover', 'fund_wall_slide'],
  },
  {
    id: 'articulacion', orden: 5, nombre: 'Articulación de la columna (vértebra a vértebra)', corto: 'Articular la columna',
    porque: 'Repartir la flexión y la extensión entre todos los segmentos evita que uno solo (normalmente L4-L5 o C5-C6) cargue todo el movimiento. Es la clave de los ejercicios de rodar y de extensión.',
    ensenar: [
      'Gato en cuadrupedia: flexiona empezando por el coxis y termina por la cabeza; extiende al revés.',
      'Puente articulado: sube despegando vértebra a vértebra desde el coxis y baja colocándolas una a una.',
      'Roll down sentado contra la pared: separa la columna de la pared de arriba abajo y vuelve a apoyarla.',
      'Extensión: en prono, alarga primero y extiende desde la columna dorsal, con el abdomen activo.',
      'Solo después pasa a rodar sin apoyo (Roll Up, Rolling like a ball) o a extensiones con más palanca.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'Despega la columna como un collar de perlas, perla a perla.' },
      { tipo: 'imagen', texto: 'En la extensión, la columna es un arco largo, no una bisagra.' },
      { tipo: 'tactil', texto: 'Toca la zona que no se mueve: «lleva el movimiento aquí».' },
    ],
    test: 'Hace un roll down contra la pared y un puente articulado sin zonas planas visibles, y una extensión en prono sin pellizco lumbar.',
    errores: [
      { error: 'Mueve la columna en bloque (zona plana).', corregir: 'Reducir la velocidad y marcar con la mano la zona que no articula.' },
      { error: 'Extensión en bisagra lumbar.', corregir: 'Alargar antes de subir, pubis anclado y extender desde las escápulas.' },
      { error: 'Usa impulso en lugar de control.', corregir: 'Volver a la versión asistida (muelle, pared o rodillas flexionadas).' },
    ],
    practicar: ['fund_gato', 'mat_shoulder_bridge', 'cad_roll_back', 'mat_swan_neck_roll'],
  },
  {
    id: 'cervical', orden: 6, nombre: 'Cabeza y cuello: flexión craneocervical', corto: 'Cabeza y cuello',
    porque: 'Muchos ejercicios de abdominales elevan la cabeza: si no se activan los flexores profundos del cuello, el ECM y el trapecio cargan la cervical. En prono, el cuello debe seguir la línea de la columna, sin hiperextender.',
    ensenar: [
      'Supino, cabeza apoyada: asiente con un «sí» muy pequeño, sin despegar la cabeza (chin tuck).',
      'Mantén 10 s respirando, con el cuello relajado por delante (ECM blando).',
      'Despega la cabeza solo hasta la punta de las escápulas manteniendo ese gesto; mirada al ombligo o a las rodillas.',
      'Si aparece tensión, apoya la cabeza o usa una mano o una toalla como soporte.',
      'En prono: frente apoyada o nariz hacia el suelo; al extender, la cabeza sigue a la columna.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'Sujeta una mandarina entre la barbilla y el pecho, sin aplastarla.' },
      { tipo: 'verbal', texto: 'Alarga la nuca hacia la pared de detrás.' },
      { tipo: 'tactil', texto: 'Tus dedos en su ECM: «que esté blando».' },
    ],
    test: 'Mantiene la cabeza elevada 30 s en el Hundred o en el curl-up con la mirada estable y sin tensión visible del ECM.',
    errores: [
      { error: 'Adelanta la barbilla al subir.', corregir: 'Primero el «sí» pequeño y después despegar; si no puede, cabeza apoyada.' },
      { error: 'Tira del cuello con las manos.', corregir: 'Las manos solo sostienen el peso de la cabeza; los codos abiertos y quietos.' },
      { error: 'Hiperextiende el cuello en prono.', corregir: 'Nariz hacia el suelo y mirada unos centímetros por delante de las manos.' },
    ],
    practicar: ['fund_chin_tuck', 'mat_hundred', 'fund_porteria'],
  },
  {
    id: 'alineacion_mmii', orden: 7, nombre: 'Alineación de piernas en carga', corto: 'Alineación de piernas',
    porque: 'En footwork, sentadillas y apoyos sobre una pierna, la rodilla debe seguir la línea del segundo dedo y el pie repartir el peso en tres puntos. Si la rodilla cae hacia dentro (valgo), se sobrecargan la rótula, el menisco y el ligamento.',
    ensenar: [
      'De pie: encuentra el trípode del pie (talón, base del primer dedo y base del quinto).',
      'Flexiona las rodillas un poco mirando que la rótula apunte al segundo dedo.',
      'Repite en el Reformer (footwork) con la misma alineación y la pelvis en neutro.',
      'Pasa a una pierna: pelvis nivelada y rodilla alineada en una flexión pequeña.',
      'Añade carga o rango solo si la alineación se mantiene.',
    ],
    cues: [
      { tipo: 'imagen', texto: 'Un láser en la rótula que apunta siempre al segundo dedo.' },
      { tipo: 'verbal', texto: 'Empuja el suelo con todo el pie, no solo con el talón.' },
      { tipo: 'tactil', texto: 'Tu mano en la cara externa de su rodilla: «empuja suave mi mano».' },
    ],
    test: 'Hace 8 sentadillas parciales sobre una pierna sin valgo de rodilla ni caída de la pelvis.',
    errores: [
      { error: 'La rodilla cae hacia dentro.', corregir: 'Activar el glúteo medio (rodilla hacia fuera) y reducir el rango.' },
      { error: 'Bloquea la rodilla en extensión.', corregir: 'Terminar con la rodilla «suave», sin empujar hacia atrás.' },
      { error: 'El arco del pie se hunde.', corregir: 'Recuperar el trípode y levantar un poco el arco sin despegar los dedos.' },
    ],
    practicar: ['fund_sentadilla_pared', 'ref_footwork', 'fund_unipodal', 'fund_clam'],
  },
];

export const fundById = (id: string) => FUNDAMENTOS.find((f) => f.id === id);
