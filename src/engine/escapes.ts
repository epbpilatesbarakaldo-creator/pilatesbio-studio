// Escapes de movimiento (flexibilidad relativa, Sahrmann 2002): cuando dos segmentos pueden
// hacer el mismo gesto, se mueve antes el que menos resistencia ofrece. En cada ejercicio
// se indica qué suele escaparse, cómo se ve, dónde va la mano y en qué orden corregirlo:
// rango → palanca → apoyo → resistencia, antes de cambiar de ejercicio.
import { exById } from '../data';
import { modificaciones } from './modificar';

export type Fase = 'rango' | 'palanca' | 'apoyo' | 'resistencia' | 'ritmo';
export const FASES: Record<Fase, string> = { rango: 'Rango', palanca: 'Palanca', apoyo: 'Apoyo', resistencia: 'Resistencia', ritmo: 'Ritmo' };
export type Intencion = 'notar' | 'guiar' | 'fijar';
export const INTENCIONES: Record<Intencion, string> = {
  notar: 'Notar: la mano solo informa, no empuja',
  guiar: 'Guiar: presión ligera en la dirección del gesto correcto',
  fijar: 'Fijar: contacto firme para que ese segmento no acompañe',
};

export interface Escape {
  id: string; que: string; senal: string; porque: string;
  mano: { punto: string; intencion: Intencion; txt: string };
  cue: string; gesto: string;
  propias: { fase: Fase; txt: string }[];
  refs?: string[];
  si: (e: any, t: Set<string>, m: Set<string>) => boolean;
}

const POS = (e: any, ...p: string[]) => p.includes(e.posicion);

export const ESCAPES: Escape[] = [
  { id: 'cuello', que: 'Cuello en la flexión de tronco',
    senal: 'La barbilla se adelanta y el cuello tira de la cabeza.',
    porque: 'Si los flexores profundos del cuello no sostienen la cabeza, la levanta el esternocleidomastoideo adelantando la barbilla.',
    mano: { punto: 'occipital', intencion: 'guiar', txt: 'Mano bajo el occipital sosteniendo el peso de la cabeza y guiando el gesto de asentir.' },
    cue: 'Asiente primero; la nuca, larga.', gesto: 'Incorporarse de la cama o mirar el móvil sin adelantar la barbilla.',
    propias: [{ fase: 'rango', txt: 'Subir menos: solo hasta las puntas de las escápulas' }, { fase: 'apoyo', txt: 'Manos en la nuca o cabeza apoyada' }],
    si: (e, t) => t.has('cabeza_elevada') },
  { id: 'pelvis_palanca', que: 'Pelvis y lumbar con las piernas largas',
    senal: 'La lumbar se despega y la pelvis bascula hacia delante cuando las piernas se alejan o bajan.',
    porque: 'El peso de las piernas tira de la pelvis hacia delante a través de los flexores de cadera; si el abdomen no frena antes, la extensión aparece en la lumbar.',
    mano: { punto: 'eias', intencion: 'notar', txt: 'Dedos sobre las dos EIAS: si se inclinan hacia los pies, la pelvis se ha ido.' },
    cue: 'Las piernas se alejan; la pelvis no las sigue.', gesto: 'Tumbarse y levantarse de la cama o del suelo.',
    propias: [{ fase: 'rango', txt: 'Piernas más altas: bajar solo hasta donde la pelvis no se mueve' }, { fase: 'palanca', txt: 'Rodillas dobladas o piernas en mesa' }, { fase: 'apoyo', txt: 'Un pie apoyado (suelo, barra o plataforma)' }],
    refs: ['scholtes2010'],
    si: (e, t) => t.has('palanca_larga_piernas') && POS(e, 'supino') },
  { id: 'costillas_brazos', que: 'Costillas y lumbar al subir los brazos',
    senal: 'Las costillas bajas se abren y la lumbar se arquea cuando los brazos pasan por encima de la cabeza.',
    porque: 'Si el dorsal ancho y el pectoral resisten el estiramiento más de lo que cuesta extender la columna, la flexión del hombro se completa arqueando la espalda.',
    mano: { punto: 'reborde', intencion: 'notar', txt: 'Mano abierta sobre las costillas bajas: no deben separarse cuando suben los brazos.' },
    cue: 'Los brazos suben; las costillas se quedan.', gesto: 'Coger algo de una balda alta o tender la ropa.',
    propias: [{ fase: 'rango', txt: 'Subir los brazos solo hasta donde las costillas no se mueven' }, { fase: 'apoyo', txt: 'Rodillas flexionadas y pies apoyados, o espalda contra la pared' }, { fase: 'resistencia', txt: 'Muelle o banda más ligera si tira de los brazos' }],
    si: (e, t) => t.has('overhead') && !t.has('inversion') && !POS(e, 'prono', 'prono_long_box', 'prono_sobre_asiento', 'decubito_lateral') },
  { id: 'pubis_prono', que: 'Pubis y lumbar en prono',
    senal: 'El pubis se despega y la lumbar se arquea en cada flexión de rodilla o elevación de pierna.',
    porque: 'Con el recto femoral o los flexores de cadera más rígidos que el control lumbopélvico, doblar la rodilla o extender la cadera arrastra la pelvis hacia delante.',
    mano: { punto: 'sacro', intencion: 'notar', txt: 'Palma sobre el sacro: no debe subir hacia el techo ni bascular.' },
    cue: 'El pubis pesa en la colchoneta todo el tiempo.', gesto: 'Subir escaleras o dar un paso largo sin arquear la espalda.',
    propias: [{ fase: 'rango', txt: 'Menos flexión de rodilla o pierna menos alta' }, { fase: 'apoyo', txt: 'Cojín fino bajo el abdomen' }],
    refs: ['vandillen2001', 'scholtes2010'],
    si: (e, t, m) => POS(e, 'prono', 'prono_long_box', 'prono_sobre_asiento') && (m.has('flex_rodilla') || m.has('ext_cadera')) },
  { id: 'lumbar_extension', que: 'Lumbar en la extensión de tronco',
    senal: 'La extensión se concentra en la lumbar y la zona dorsal se queda plana.',
    porque: 'La lumbar baja es el segmento que con menos esfuerzo se extiende: si la columna torácica está rígida, la extensión sale de ahí.',
    mano: { punto: 'espinosas_lumbares', intencion: 'notar', txt: 'Dorso de la mano sobre las espinosas lumbares: no deben hundirse; la extensión empieza en el esternón.' },
    cue: 'El esternón avanza y sube; la lumbar, larga.', gesto: 'Mirar hacia arriba o colgar un cuadro sin hundir la cintura.',
    propias: [{ fase: 'rango', txt: 'Menos altura: solo hasta las costillas bajas' }, { fase: 'apoyo', txt: 'Antebrazos apoyados o cojín bajo el abdomen' }],
    si: (e, t) => t.has('extension_espinal') && !POS(e, 'supino') },
  { id: 'pelvis_sentado', que: 'Pelvis al flexionar sentado',
    senal: 'La pelvis cae hacia atrás desde el principio y toda la flexión sale de la lumbar.',
    porque: 'Si los isquiotibiales son más rígidos que la columna lumbar, con las piernas estiradas la pelvis no se adelanta y la lumbar compensa.',
    mano: { punto: 'sacro', intencion: 'guiar', txt: 'Palma sobre el sacro con una ligera presión hacia delante para que la pelvis se mantenga vertical.' },
    cue: 'Siéntate sobre los isquiones antes de redondear.', gesto: 'Sentarse en el suelo o atarse los zapatos sentado.',
    propias: [{ fase: 'rango', txt: 'Rodillas algo flexionadas' }, { fase: 'apoyo', txt: 'Cojín bajo los isquiones' }],
    refs: ['esola1996', 'li1996'],
    si: (e, t, m) => POS(e, 'sentado') && (t.has('flexion_espinal') || t.has('flexion_rotacion') || t.has('flexion_espinal_cargada') || m.has('flex_tronco')) },
  { id: 'pelvis_rota', que: 'Pelvis en las rotaciones',
    senal: 'Un isquion o una cresta ilíaca se adelanta: la pelvis gira con el tronco.',
    porque: 'La lumbar rota poco y la cadera mucho: si la columna torácica está rígida, el giro se completa rotando la pelvis sobre las caderas.',
    mano: { punto: 'cresta', intencion: 'fijar', txt: 'Manos en las dos crestas ilíacas, firmes, para que la pelvis no acompañe el giro.' },
    cue: 'Gira desde las costillas; la pelvis mira al frente.', gesto: 'Girarse en la silla o mirar atrás al aparcar.',
    propias: [{ fase: 'rango', txt: 'Menos rotación' }, { fase: 'palanca', txt: 'Brazos cruzados sobre el pecho en vez de abiertos' }, { fase: 'apoyo', txt: 'Sentado sobre un cojín o a horcajadas para bloquear la pelvis' }],
    si: (e, t) => (t.has('rotacion_espinal') || t.has('flexion_rotacion')) && POS(e, 'sentado', 'arrodillado', 'de_pie', 'cuadrupedia') },
  { id: 'isquion_lateral', que: 'Pelvis en la inclinación lateral',
    senal: 'El isquion del lado que se alarga se despega y la pelvis se inclina con el tronco.',
    porque: 'Si el costado está rígido, la inclinación se completa con la cadera en vez de con la columna.',
    mano: { punto: 'cresta', intencion: 'fijar', txt: 'Mano plana en la cresta ilíaca del lado que se alarga, con presión suave hacia el suelo.' },
    cue: 'Alarga hacia arriba antes de inclinar.', gesto: 'Coger algo de una mesa a un lado sin levantar la cadera.',
    propias: [{ fase: 'rango', txt: 'Inclinar menos' }, { fase: 'palanca', txt: 'Mano en la cabeza o en la cintura en vez del brazo arriba' }],
    si: (e, t) => t.has('inclinacion_lateral') && POS(e, 'sentado', 'arrodillado', 'de_pie') },
  { id: 'pelvis_monopodal', que: 'Pelvis en el apoyo a una pierna',
    senal: 'La pelvis cae o rota hacia el lado que no apoya.',
    porque: 'Si el glúteo medio del apoyo no sostiene, la pelvis bascula y la columna lumbar se inclina para compensar.',
    mano: { punto: 'cresta', intencion: 'notar', txt: 'Manos en las crestas ilíacas: deben quedarse a la misma altura.' },
    cue: 'Crece desde la cadera de apoyo.', gesto: 'Subir escaleras o ponerse los pantalones de pie.',
    propias: [{ fase: 'rango', txt: 'Movimiento más corto de la pierna libre' }, { fase: 'apoyo', txt: 'Una mano en la pared, el poste o la barra' }],
    si: (e, t) => t.has('monopodal_carga') || (t.has('cadena_cerrada_mmii') && t.has('asimetrico') && !POS(e, 'decubito_lateral')) },
  { id: 'pelvis_lateral', que: 'Pelvis tumbado de lado',
    senal: 'La pelvis rueda hacia atrás o la cintura se hunde mientras se mueve la pierna.',
    porque: 'Abrir la pierna o llevarla atrás cuesta menos rodando la pelvis que trabajando el glúteo medio.',
    mano: { punto: 'cresta', intencion: 'fijar', txt: 'Mano sobre la cresta ilíaca de arriba: la pelvis, apilada y quieta.' },
    cue: 'Pelvis apilada; la pierna se mueve sola.', gesto: 'Caminar sin balancear la cadera.',
    propias: [{ fase: 'rango', txt: 'Abrir o llevar atrás menos' }, { fase: 'apoyo', txt: 'Espalda contra la pared o rodilla de abajo flexionada' }],
    si: (e, t, m) => POS(e, 'decubito_lateral') && ['abd_cadera', 'circ_cadera', 'flex_cadera', 'ext_cadera', 'rot_ext_cadera'].some((x) => m.has(x)) },
  { id: 'escapula_apoyo', que: 'Escápulas en los apoyos de manos',
    senal: 'El borde de la escápula se despega o el pecho se hunde entre los hombros.',
    porque: 'Con el serrato anterior poco activo, el peso cae entre las escápulas en lugar de empujar el suelo.',
    mano: { punto: 'borde_medial', intencion: 'notar', txt: 'Mano plana en el borde medial de la escápula: no debe despegarse del tórax.' },
    cue: 'Empuja el suelo y separa las escápulas.', gesto: 'Levantarse del suelo apoyando las manos o empujar una puerta pesada.',
    propias: [{ fase: 'palanca', txt: 'Rodillas apoyadas o manos más altas (barra, pared)' }, { fase: 'apoyo', txt: 'Antebrazos en vez de manos si molesta la muñeca' }],
    refs: ['kibler2013'],
    si: (e, t) => t.has('apoyo_manos_carga_alta') || (t.has('apoyo_manos_carga_parcial') && POS(e, 'cuadrupedia', 'plancha', 'arrodillado')) },
  { id: 'hombros_suben', que: 'Hombros al tirar o al subir los brazos',
    senal: 'Los hombros suben hacia las orejas al tirar de las correas o al elevar los brazos.',
    porque: 'Con resistencia alta o el brazo arriba, el trapecio superior entra antes que el trapecio inferior y el serrato.',
    mano: { punto: 'acromion', intencion: 'guiar', txt: 'Contacto ligero sobre el acromion hacia abajo y afuera para recordar el descenso de la escápula.' },
    cue: 'Lejos de las orejas antes de mover el brazo.', gesto: 'Llevar bolsas de la compra o tender la ropa.',
    propias: [{ fase: 'rango', txt: 'Brazos menos altos' }, { fase: 'resistencia', txt: 'Muelle o banda más ligera' }],
    refs: ['kibler2013'],
    si: (e, t, m) => t.has('escapula_estabilidad') && !t.has('apoyo_manos_carga_alta') && !t.has('apoyo_manos_carga_parcial') && ['ext_hombro', 'add_hombro', 'flex_hombro', 'abd_hombro', 'abd_hombro_h', 'add_hombro_h'].some((x) => m.has(x)) },
  { id: 'lumbar_bisagra', que: 'Lumbar en la flexión de cadera',
    senal: 'La lumbar se redondea antes de que la cadera termine de flexionar.',
    porque: 'Cuando la cadera llega al final de su flexión, por isquiotibiales rígidos o por la propia articulación, el resto del gesto lo hace la lumbar.',
    mano: { punto: 'espinosas_lumbares', intencion: 'notar', txt: 'Dorso de la mano sobre las espinosas lumbares: la curva no debe cambiar.' },
    cue: 'La cadera va atrás; la espalda viaja entera.', gesto: 'Recoger algo del suelo o inclinarse sobre el lavabo.',
    propias: [{ fase: 'rango', txt: 'Menos flexión de cadera' }, { fase: 'apoyo', txt: 'Rodillas más flexionadas o manos en los muslos' }],
    refs: ['esola1996', 'li1996'],
    si: (e, t, m) => !t.has('flexion_espinal') && !t.has('flexion_espinal_cargada') && POS(e, 'de_pie', 'de_pie_unipodal', 'cuadrupedia') && (m.has('flex_cadera') || (t.has('cadena_cerrada_mmii') && m.has('ext_cadera') && m.has('ext_rodilla'))) },
  { id: 'rodilla', que: 'Rodilla en cadena cerrada',
    senal: 'La rodilla se va hacia dentro o se bloquea al final del empuje.',
    porque: 'Si el glúteo medio y los rotadores externos no controlan, el fémur rota hacia dentro y la carga se desplaza a la cara interna de la rodilla; al final, bloquear cuesta menos que sostener.',
    mano: { punto: 'rotula', intencion: 'guiar', txt: 'Mano a un lado de la rodilla como referencia: la rótula apunta al segundo dedo y no se bloquea al estirar.' },
    cue: 'Rodilla sobre el segundo dedo; estira sin bloquear.', gesto: 'Sentarse y levantarse de una silla o bajar escaleras.',
    propias: [{ fase: 'rango', txt: 'Menos flexión de rodilla y parar antes de estirar del todo' }, { fase: 'resistencia', txt: 'Muelle más ligero o banda en las rodillas como referencia' }],
    si: (e, t, m) => t.has('cadena_cerrada_mmii') && (m.has('ext_rodilla') || m.has('flex_rodilla')) },
  { id: 'pelvis_pierna', que: 'Pelvis al mover una pierna en supino',
    senal: 'La pelvis se balancea o rota hacia el lado de la pierna que se mueve, o la lumbar se despega.',
    porque: 'Mover la pierna cuesta menos si la pelvis la acompaña: los flexores de cadera tiran de ella antes de que el abdomen la sujete.',
    mano: { punto: 'eias', intencion: 'notar', txt: 'Dedos sobre las dos EIAS: deben quedarse a la misma altura y sin balancearse.' },
    cue: 'La pierna se mueve; la pelvis no se entera.', gesto: 'Darse la vuelta en la cama o salir del coche con una pierna.',
    propias: [{ fase: 'rango', txt: 'Movimiento más corto de la pierna' }, { fase: 'palanca', txt: 'Rodilla más flexionada' }, { fase: 'apoyo', txt: 'La otra pierna con el pie apoyado' }],
    refs: ['vandillen2001', 'scholtes2010'],
    si: (e, t, m) => POS(e, 'supino') && !t.has('palanca_larga_piernas') && !t.has('inversion') && !t.has('cadena_cerrada_mmii') && ['flex_cadera', 'circ_cadera', 'ext_cadera', 'flex_rodilla', 'ext_rodilla', 'rot_ext_cadera', 'abd_cadera'].some((x) => m.has(x)) },
  { id: 'cuello_inversion', que: 'Cuello en las inversiones',
    senal: 'El peso se va hacia la nuca y la cabeza se aprieta contra la colchoneta.',
    porque: 'Llevar las piernas más lejos cuesta menos dejando caer el peso hacia el cuello que sosteniéndolo con el abdomen y los extensores.',
    mano: { punto: 'c7', intencion: 'notar', txt: 'Referencia visual o mano cerca de C7, sin empujar: el apoyo se queda en las escápulas, nunca en la nuca.' },
    cue: 'Para en las escápulas; la nuca, libre.', gesto: 'Agacharse a mirar debajo de la cama sin cargar el cuello.',
    propias: [{ fase: 'rango', txt: 'Llevar las piernas menos lejos: solo hasta que la pelvis quede sobre los hombros' }, { fase: 'palanca', txt: 'Rodillas flexionadas' }, { fase: 'apoyo', txt: 'Brazos largos presionando la colchoneta o la barra' }],
    si: (e, t) => t.has('inversion') && POS(e, 'supino', 'sentado_sacro') },
  { id: 'forma_c', que: 'Lumbar en equilibrio sobre el sacro',
    senal: 'La lumbar se hunde y el pecho se cierra, o la forma de C se abre al rodar.',
    porque: 'Si los flexores de cadera sostienen las piernas antes que el abdomen, la pelvis se va hacia delante y la lumbar deja de estar redondeada.',
    mano: { punto: 'espinosas_lumbares', intencion: 'notar', txt: 'Dorso de la mano detrás de la lumbar: debe seguir redondeada y no hundirse.' },
    cue: 'El ombligo hacia atrás mantiene la C.', gesto: 'Sentarse en el suelo y levantarse sin tirar de las piernas.',
    propias: [{ fase: 'palanca', txt: 'Rodillas flexionadas o un pie apoyado' }, { fase: 'apoyo', txt: 'Manos detrás de los muslos' }, { fase: 'rango', txt: 'Rodar menos: solo hasta las escápulas' }],
    si: (e, t) => POS(e, 'sentado_sacro') && (t.has('flexion_espinal_cargada') || t.has('rodar_columna') || t.has('palanca_larga_piernas')) },
  { id: 'hombro_adelante', que: 'Cabeza del húmero en el trabajo de brazos',
    senal: 'El hombro se adelanta o el codo se separa del cuerpo al mover el antebrazo.',
    porque: 'Si los rotadores y la escápula no estabilizan, el húmero se desliza hacia delante y el gesto se completa moviendo el hombro en vez del codo.',
    mano: { punto: 'coracoides', intencion: 'notar', txt: 'Dedos delante del hombro, bajo la coracoides: la cabeza del húmero no debe empujar hacia delante.' },
    cue: 'Hombro atrás y abajo; el codo, quieto.', gesto: 'Llevar una bolsa o abrir una puerta pesada sin adelantar el hombro.',
    propias: [{ fase: 'rango', txt: 'Menos recorrido del antebrazo' }, { fase: 'apoyo', txt: 'Toalla entre el codo y el cuerpo' }, { fase: 'resistencia', txt: 'Muelle o banda más ligera' }],
    refs: ['kibler2013'],
    si: (e, t, m) => t.has('escapula_estabilidad') && ['flex_codo', 'ext_codo', 'rot_ext_hombro', 'rot_int_hombro'].some((x) => m.has(x)) },
  { id: 'lumbar_cadera_atras', que: 'Lumbar al llevar la cadera a extensión',
    senal: 'La lumbar se arquea y la pelvis se va hacia delante en lugar de abrir la cadera.',
    porque: 'Si el psoas y el recto femoral son más rígidos que la columna lumbar, la extensión de cadera se completa arqueando la espalda.',
    mano: { punto: 'eias', intencion: 'guiar', txt: 'Mano en las EIAS guiando una ligera retroversión antes de que la cadera avance.' },
    cue: 'Primero el pubis sube; luego la cadera avanza.', gesto: 'Dar un paso largo o subir escaleras sin arquear la espalda.',
    propias: [{ fase: 'rango', txt: 'Avanzar menos la cadera' }, { fase: 'apoyo', txt: 'Cojín bajo la rodilla y una mano en la pared o el aparato' }],
    si: (e, t, m) => m.has('ext_cadera') && (t.has('rodillas_apoyo') || (POS(e, 'de_pie') && t.has('asimetrico'))) && !t.has('apoyo_manos_carga_parcial') && !t.has('apoyo_manos_carga_alta') },
  { id: 'puente', que: 'Lumbar arriba del puente',
    senal: 'Arriba, las costillas se abren y la lumbar se arquea.',
    porque: 'Si la extensión de cadera se acaba (flexores de cadera rígidos o glúteo débil), la altura que falta la pone la lumbar.',
    mano: { punto: 'reborde', intencion: 'notar', txt: 'Mano sobre las costillas bajas: no deben abrirse en el punto más alto.' },
    cue: 'Sube hasta la línea hombro-rodilla, no más.', gesto: 'Levantarse de la silla empujando con los glúteos.',
    propias: [{ fase: 'rango', txt: 'Puente más bajo' }, { fase: 'apoyo', txt: 'Pies más cerca de la pelvis' }],
    si: (e, t, m) => POS(e, 'supino') && t.has('cadena_cerrada_mmii') && m.has('ext_cadera') && !m.has('ext_rodilla') },
];

const PRIORIDAD = ['cuello_inversion', 'forma_c', 'pelvis_palanca', 'pelvis_pierna', 'pubis_prono', 'lumbar_cadera_atras', 'hombro_adelante', 'pelvis_sentado', 'pelvis_rota', 'isquion_lateral', 'lumbar_extension', 'lumbar_bisagra', 'escapula_apoyo', 'pelvis_monopodal', 'pelvis_lateral', 'rodilla', 'puente', 'costillas_brazos', 'hombros_suben', 'cuello'];

/** Escapes probables de un ejercicio, del más relevante al menos (máximo 3) */
export function escapesDe(ex: any): Escape[] {
  const t = new Set<string>(ex.tags || []), m = new Set<string>(ex.movimientos || []);
  return ESCAPES.filter((x) => x.si(ex, t, m)).sort((a, b) => PRIORIDAD.indexOf(a.id) - PRIORIDAD.indexOf(b.id)).slice(0, 3);
}

// Variables de "Cómo modificarlo" → fase de la escalera
const FASE_VAR: [RegExp, Fase][] = [
  [/^Rango|^Flexión de rodilla|^Altura del salto/, 'rango'],
  [/^Palanca|^Peso del tronco|^Posición de los brazos/, 'palanca'],
  [/^Base de apoyo|^Apoyo|^Altura y apoyo|^Superficie|^Postura sentada|^Cabeza y cuello/, 'apoyo'],
  [/^Muelles|^Tensión|^Presión|^Carga externa/, 'resistencia'],
  [/^Ritmo/, 'ritmo'],
];
export const faseDe = (variable: string): Fase | undefined => FASE_VAR.find(([r]) => r.test(variable))?.[1];

export interface Paso { fase: Fase | 'cambiar'; txt: string; origen: 'escape' | 'variable' | 'sustituto' }

/** Escalera de corrección: primero lo propio del escape, luego las variables del ejercicio, en orden rango → palanca → apoyo → resistencia; cambiar de ejercicio es el último recurso. */
export function escalera(ex: any, esc?: Escape): Paso[] {
  const mods = modificaciones(ex);
  const out: Paso[] = [];
  const vistos = new Set<string>();
  for (const f of ['rango', 'palanca', 'apoyo', 'resistencia'] as Fase[]) {
    const propios = (esc?.propias || []).filter((p) => p.fase === f);
    for (const p of propios) { out.push({ fase: f, txt: p.txt, origen: 'escape' }); vistos.add(f); }
    if (!propios.length) for (const x of mods) if (faseDe(x.variable) === f && !vistos.has(f)) { out.push({ fase: f, txt: x.facil, origen: 'variable' }); vistos.add(f); }
  }
  const sust = (ex.sustitutos || []).map(exById).find(Boolean);
  if (sust) out.push({ fase: 'cambiar', txt: `Si aun así se escapa: ${sust.nombre}`, origen: 'sustituto' });
  return out;
}

export const REGLAS_ESCAPE = [
  'Primero una indicación verbal; si no basta, la mano; en la siguiente clase, repítelo sin la mano: el objetivo es que lo controle el alumno.',
  'Corrige un escape cada vez, el que más se repite.',
  'Cierra el bloque practicando el gesto de la vida diaria donde aparece el mismo escape.',
  'Si aparece dolor que irradia, hormigueo o pérdida de fuerza, deja de corregir y deriva al profesional sanitario.',
];
export const REFS_REGLAS = ['scholtes2010', 'vandillen2021'];
