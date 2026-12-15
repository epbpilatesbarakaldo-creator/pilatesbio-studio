// Escala de modificaciones por variables: en lugar de cambiar el ejercicio por otro,
// se ajusta una variable concreta (palanca, rango, base de apoyo, muelles, cabeza,
// brazos, ritmo) y se explica por qué cambia la carga. Cuando el simulador lo permite,
// el cambio se cuantifica con el modelo biomecánico de la app.
import { PATS } from '../data';
import { segmentos, simular } from './biomech';
import { infracciones } from './rules';

export interface Modificacion {
  variable: string; facil: string; dificil: string; porque: string;
  dato?: string;            // cuantificación con el modelo (persona de referencia)
  quita?: string[];         // tags de riesgo que desaparecen en la versión fácil
  sirvePara?: string[];     // patologías para las que la versión fácil deja de estar excluida
}

const S = segmentos(165, 62); // persona de referencia; los porcentajes apenas dependen del tamaño
const pct = (a: number, b: number) => Math.round((100 * (b - a)) / a);
const fmt = (n: number) => `${n > 0 ? '+' : ''}${n} %`;

function momentoPiernas(ex: any, cad: number, rod: number) {
  const r = simular({ ...ex, biomecanica: { simulador: 'palanca_piernas' } }, S, 0, { cad, rod });
  return r?.principal.valor ?? 0;
}
function momentoTronco(ex: any, ang: number) {
  const r = simular({ ...ex, biomecanica: { simulador: 'flexion_tronco' } }, S, 0, { tronco: ang });
  return r?.principal.valor ?? 0;
}
function momentoRodilla(ex: any, flex: number) {
  const r = simular({ ...ex, biomecanica: { simulador: 'rodilla_reformer' } }, S, 2 * 7 * 9.81, { flex, pie: 'talones' });
  return r?.principal.valor ?? 0;
}

export const MUELLE: Record<string, { facil: string; dificil: string; porque: string }> = {
  carro_empuje: { facil: 'Quitar un muelle', dificil: 'Añadir un muelle', porque: 'El muelle es la resistencia que se empuja: menos muelle, menos carga en las piernas (y menos fuerza de compresión en la rodilla).' },
  carro_inestable: { facil: 'Añadir muelle', dificil: 'Quitar muelle', porque: 'Aquí el carro es una superficie que se escapa: con más muelle está más quieto y es más estable; con menos, el core y la escápula trabajan más para frenarlo.' },
  barra_asiste: { facil: 'Muelle más fuerte', dificil: 'Muelle más suave', porque: 'El muelle ayuda a volver o a subir: cuanto más fuerte, más asistencia y menos trabajo abdominal.' },
  pedal_asiste: { facil: 'Muelle más fuerte', dificil: 'Muelle más suave', porque: 'El pedal empuja hacia arriba y ayuda a subir el peso del cuerpo: más muelle, más ayuda.' },
  barra_resiste: { facil: 'Muelle más suave', dificil: 'Muelle más fuerte', porque: 'El muelle se opone al movimiento: más muelle, más resistencia.' },
  pedal: { facil: 'Muelle más suave', dificil: 'Muelle más fuerte', porque: 'Bajar el pedal es trabajar contra el muelle: más muelle, más carga.' },
  muelles_colgados: { facil: 'Muelle más corto o más suave', dificil: 'Muelle más fuerte', porque: 'Los muelles colgados dan resistencia (o asistencia en las inversiones): ajusta su tensión a la fase que más cuesta controlar.' },
};

export function modificaciones(ex: any): Modificacion[] {
  const t = new Set<string>(ex.tags);
  const b = ex.biomecanica || {};
  const out: Modificacion[] = [];

  // 1. Palanca de piernas
  if (t.has('palanca_larga_piernas') || b.simulador === 'palanca_piernas') {
    const a0 = b.angulo_cadera_deg ?? 45, r0 = b.flexion_rodilla_deg ?? 0;
    const m0 = momentoPiernas(ex, a0, r0);
    const alto = Math.min(90, a0 + 30), bajo = Math.max(15, a0 - 15);
    const mAlto = momentoPiernas(ex, alto, r0), mRod = momentoPiernas(ex, 90, 90), mBajo = momentoPiernas(ex, bajo, r0);
    out.push({ variable: 'Palanca de las piernas', facil: `Subir las piernas de ${a0}° a ${alto}° o flexionar las rodillas (mesa)`, dificil: `Bajar las piernas a ${bajo}°, solo si la lumbar no se despega`,
      porque: 'Cuanto más lejos queda el peso de las piernas de la cadera, mayor es el momento que el psoas genera y que el abdomen tiene que frenar para que la pelvis no se vaya a anteversión.',
      dato: `Momento en la cadera: ${fmt(pct(m0, mAlto))} al subirlas, ${fmt(pct(m0, mRod))} en mesa (rodillas a 90°) y ${fmt(pct(m0, mBajo))} al bajarlas`,
      quita: ['palanca_larga_piernas'] });
  }

  // 2. Peso del tronco al enrollar
  if (b.simulador === 'flexion_tronco' || (t.has('flexion_espinal_cargada') && t.has('supino'))) {
    const m0 = momentoTronco(ex, 0), m30 = momentoTronco(ex, 30);
    out.push({ variable: 'Peso del tronco', facil: 'Empezar con el tronco ya elevado (cuña, Spine Corrector o fitball) o rodillas flexionadas con banda en los pies', dificil: 'Brazos por encima de la cabeza al despegar',
      porque: 'El momento del tronco sobre L5-S1 es máximo en el despegue, con el tronco horizontal. Empezar más inclinado elimina el tramo más exigente para el abdomen y para el disco.',
      dato: `Empezar con el tronco a 30° reduce el momento en L5-S1 un ${Math.abs(pct(m0, m30))} %` });
  }

  // 3. Cabeza
  if (t.has('cabeza_elevada')) out.push({ variable: 'Cabeza y cuello', facil: 'Cabeza apoyada (o una mano o una toalla sosteniendo la nuca)', dificil: 'Cabeza elevada con los brazos más largos',
    porque: 'La cabeza pesa unos 5 kg: sostenerla elevada exige a los flexores profundos del cuello. Si no aguantan, trabajan el ECM y el trapecio y se carga la cervical.', quita: ['cabeza_elevada'] });

  // 4. Rodilla en carga
  if (t.has('cadena_cerrada_mmii') && (b.simulador === 'rodilla_reformer' || b.simulador === 'rodilla_sentadilla' || t.has('flexion_rodilla_profunda_carga'))) {
    const m90 = momentoRodilla(ex, 90), m60 = momentoRodilla(ex, 60);
    out.push({ variable: 'Flexión de rodilla', facil: 'Limitar la flexión a 60° (tope del carro más alto o bajar menos)', dificil: 'Rango completo hasta 90° o más',
      porque: 'Con la rodilla más flexionada, la línea de fuerza se aleja de la articulación y aumentan el momento y la compresión femoropatelar.',
      dato: `Pasar de 90° a 60° de flexión reduce el momento en la rodilla un ${Math.abs(pct(m90, m60))} %`, quita: ['flexion_rodilla_profunda_carga'] });
  } else if (t.has('cadena_cerrada_mmii') && Math.max(b.flexion_rodilla_deg ?? 0, b.flexion_rodilla_inicial_deg ?? 0) > 60 && !t.has('impacto')) {
    out.push({ variable: 'Flexión de rodilla', facil: 'Bajar solo hasta 60° de flexión (o tope del carro más alto)', dificil: 'Rango completo hasta 90°',
      porque: 'Con la rodilla más flexionada, la línea de fuerza se aleja de la articulación y aumentan el momento y la compresión femoropatelar.', quita: ['flexion_rodilla_profunda_carga'] });
  }

  // 5. Muelles
  const m = MUELLE[ex.fisica];
  if (m) out.push({ variable: 'Muelles', ...m });
  if (ex.fisica === 'correas') {
    const asisten = t.has('palanca_larga_piernas') || t.has('flexion_espinal_cargada');
    out.push({ variable: 'Muelles', facil: asisten ? 'Muelle algo más fuerte' : 'Muelle más suave', dificil: asisten ? 'Muelle más suave' : 'Muelle más fuerte',
      porque: asisten ? 'Con las correas en piernas o en ejercicios de abdominales, el muelle sostiene parte del peso: más muelle, más ayuda para el abdomen.' : 'Con las correas en los brazos, el muelle es la resistencia: más muelle, más carga para hombro y escápula.' });
  }

  // 6. Base de apoyo
  if (t.has('apoyo_manos_carga_alta')) out.push({ variable: 'Base de apoyo', facil: 'Rodillas apoyadas, antebrazos en vez de manos o manos en la pared o en un banco', dificil: 'Elevar una pierna o un brazo', porque: 'En plancha, las manos soportan cerca de dos tercios del peso corporal. Acortar la palanca (rodillas) o inclinar el cuerpo (pared) reduce esa carga y la exigencia para la escápula.', quita: ['apoyo_manos_carga_alta'] });
  if (t.has('monopodal_carga')) out.push({ variable: 'Base de apoyo', facil: 'Una mano en la pared o en la barra, o las dos piernas', dificil: 'Sin apoyo, con ojos cerrados o sobre superficie blanda', porque: 'Una sola pierna exige al glúteo medio nivelar la pelvis y al pie equilibrar. Un punto de apoyo extra reduce el reto de equilibrio sin quitar la fuerza.', quita: ['monopodal_carga'] });
  if (t.has('decubito_lateral') && !t.has('apoyo_manos_carga_alta')) out.push({ variable: 'Base de apoyo', facil: 'Pierna de abajo flexionada y cabeza apoyada en el brazo', dificil: 'Elevar el tronco sobre el antebrazo', porque: 'Flexionar la pierna de abajo amplía la base y facilita mantener la pelvis apilada.' });
  if (t.has('cuadrupedia')) out.push({ variable: 'Base de apoyo', facil: 'Mover primero solo una extremidad', dificil: 'Rodillas flotantes o mover brazo y pierna contrarios', porque: 'Cada apoyo que se retira obliga al core a resistir la rotación de la pelvis y del tronco.' });

  // 7. Brazos
  if (t.has('overhead')) out.push({ variable: 'Posición de los brazos', facil: 'Brazos en V más abiertos o a la altura del pecho', dificil: 'Brazos estirados junto a las orejas', porque: 'Los brazos por encima de la cabeza alargan la palanca, cierran el espacio subacromial y tiran de las costillas: abrirlos o bajarlos protege el hombro y facilita mantener las costillas cerradas.', quita: ['overhead'] });

  // 8. Rango de columna
  if (t.has('extension_espinal')) out.push({ variable: 'Rango de extensión', facil: 'Elevar solo el pecho unos centímetros, con la frente apoyada al inicio', dificil: 'Extensión completa o sin apoyo de manos', porque: 'Reducir el rango mantiene la extensión en la zona dorsal y evita que el movimiento se concentre en la bisagra lumbar.' });
  if (t.has('rodar_columna') || t.has('inversion')) out.push({ variable: 'Rango de rodada', facil: 'Rodar solo hasta la punta de las escápulas; sin inversión', dificil: 'Rodada completa o inversión', porque: 'Al rodar más allá de las escápulas el peso pasa a la cervical. Limitar el rango protege el cuello; en osteoporosis o hernia, la rodada sigue excluida aunque sea corta.' });
  if (t.has('flexion_espinal') && !t.has('rodar_columna') && !t.has('flexion_espinal_cargada')) out.push({ variable: 'Rango de flexión', facil: 'Flexión solo dorsal (redondear la parte alta) con la pelvis vertical', dificil: 'Flexión completa de toda la columna', porque: 'Repartir la flexión en la zona dorsal reduce la carga en los discos lumbares.' });

  // 9. Superficie
  if (ex.equipo === 'mat' && (t.has('control_neutro') || t.has('supino')) && !t.has('inversion') && ex.fisica === 'gravedad' && !/^de_pie/.test(ex.posicion))
    out.push({ variable: 'Superficie', facil: 'Suelo firme', dificil: 'Sobre foam roller o fitball', porque: 'Una superficie inestable aumenta la demanda de los estabilizadores profundos sin añadir carga.' });

  // Variables propias de accesorios y posiciones
  if (t.has('carga_externa')) out.push({ variable: 'Carga externa', facil: /tobillera/i.test(ex.nombre) ? 'Sin tobillera o con la más ligera (0,5 kg)' : 'Sin peso o con la mancuerna más ligera (0,5 kg)', dificil: 'Subir 0,5 kg o añadir una serie con el mismo peso',
    porque: 'El peso en la mano o en el tobillo queda lejos de la articulación que trabaja: alarga el brazo de palanca y sube el momento en el hombro, el codo o la cadera. Se sube solo cuando las últimas repeticiones salen limpias, sin compensar.',
    quita: ['carga_externa'] });
  if (ex.fisica === 'banda') out.push({ variable: 'Tensión de la banda', facil: 'Banda más suave o agarre más largo', dificil: 'Banda más dura o agarre más corto', porque: 'La resistencia de la banda crece con el estiramiento: acortar el agarre la tensa antes y aumenta la carga en todo el recorrido.' });
  if (ex.fisica === 'aro') out.push({ variable: 'Presión del aro', facil: 'Presión suave (30-50 %) y mantenida', dificil: 'Presión máxima con pulsos o aro más duro', porque: 'El aro da una resistencia isométrica: la intensidad la regula el propio alumno con la fuerza que aplica.' });
  if (ex.fisica === 'barril') out.push({ variable: 'Altura y apoyo en el barril', facil: 'Arco más bajo (o cojín encima) y contacto cerca del centro del cuerpo', dificil: 'Barril más alto o apoyo más lejos del centro, sin manos', porque: 'La altura del arco marca cuánto se extiende o se flexiona la columna, y el punto de contacto decide la palanca: más bajo y más cerca es más fácil de controlar.' });
  if (ex.fisica === 'fitball') out.push({ variable: 'Apoyo en la pelota', facil: 'Pelota más cerca del cuerpo (pantorrillas o muslos)', dificil: 'Pelota más lejos (talones) o un solo pie', porque: 'Cuanto más lejos está el apoyo de la pelota, más larga es la palanca y más inestable la base.' });
  if (t.has('impacto')) out.push({ variable: 'Altura del salto', facil: 'Saltos bajos (los pies apenas despegan) o empujar la plataforma sin despegar', dificil: 'Saltos más altos, a una pierna o con cambios de posición en el aire', porque: 'Cuanto más alto es el salto, mayor es la velocidad al aterrizar y la carga que reciben tobillos, rodillas y suelo pélvico; quedarse en contacto con la plataforma elimina el impacto.', quita: ['impacto'] });
  if (ex.fisica === 'rulo' && /^Automasaje|^Liberación/.test(ex.nombre)) out.push({ variable: 'Presión del rulo', facil: 'Más peso en las manos o en la otra pierna, o un rulo más blando', dificil: 'Menos apoyo de las manos, una pierna sobre la otra o un rulo más firme o con relieve', porque: 'La presión la decide cuánto peso dejas caer sobre el rulo: se empieza suave y se sube poco a poco, sin pasar de molestia a dolor y sin rodar sobre articulaciones ni huesos.' });
  else if (ex.fisica === 'rulo') out.push({ variable: 'Apoyo sobre el rulo', facil: 'Media caña con el lado plano abajo, apoyos más separados o manos en el suelo', dificil: 'Rulo redondo con los apoyos juntos o sin manos', porque: 'El rulo es una superficie inestable: un lado plano o una base más ancha reducen el reto de equilibrio sin cambiar el ejercicio; juntar los apoyos lo aumenta.' });
  if (ex.equipo === 'mat' && ex.posicion === 'prono' && ex.fisica === 'gravedad' && !t.has('extension_espinal')) out.push({ variable: 'Apoyo bajo la pelvis', facil: 'Cojín fino bajo el abdomen y la pelvis', dificil: 'Sin cojín y con las piernas despegadas del suelo', porque: 'El cojín reduce la extensión lumbar de partida y ayuda a mantener el pubis apoyado mientras trabajan glúteos e isquiotibiales.' });
  if (ex.fisica === 'caja' || ex.id.startsWith('bar_short')) out.push({ variable: 'Posición de los brazos', facil: 'Manos en la cintura o cruzadas en el pecho', dificil: 'Brazos al frente o por encima de la cabeza', porque: 'Los brazos son una palanca más sobre el tronco: cuanto más lejos del centro, más momento tiene que controlar el abdomen.' });
  if (['sentado', 'sentado_sacro'].includes(ex.posicion)) out.push({ variable: 'Postura sentada', facil: 'Cojín bajo los isquiones o rodillas flexionadas', dificil: 'Piernas estiradas y sin apoyo de manos', porque: 'Con los isquiotibiales cortos, la pelvis cae hacia atrás y la columna se redondea para compensar. Elevar la pelvis o flexionar las rodillas permite sentarse vertical.' });
  if (t.has('rotacion_espinal') || t.has('inclinacion_lateral')) out.push({ variable: t.has('rotacion_espinal') ? 'Rango de rotación' : 'Rango de inclinación', facil: 'Menos recorrido, con las manos en el pecho', dificil: 'Recorrido completo con los brazos largos', porque: 'Reducir el rango y acortar los brazos permite mantener la pelvis quieta y crecer antes de girar o inclinar.' });
  if (t.has('carga_tobillo') && ex.posicion === 'de_pie') out.push({ variable: 'Base de apoyo', facil: 'Dos pies y una mano en la pared', dificil: 'Una sola pierna o en el borde de un escalón', porque: 'Con un solo pie, el tríceps sural soporta el doble de carga y el tobillo tiene que estabilizar.' });
  if (ex.equipo === 'mat' && ex.posicion === 'de_pie' && (t.has('control_neutro') || t.has('carga_externa')) && !t.has('asimetrico') && !out.some((m) => m.variable === 'Base de apoyo'))
    out.push({ variable: 'Base de apoyo', facil: 'Pies algo más separados o una mano en la pared', dificil: 'Pies juntos o uno delante del otro', porque: 'Con una base más estrecha, la cadera y el tronco tienen que estabilizar más para que el movimiento (o el peso) no desequilibre; una mano en la pared quita ese reto y deja solo la fuerza.' });

  if (t.has('rodillas_apoyo')) out.push({ variable: 'Apoyo de rodillas', facil: 'Colchoneta doble o cojín bajo las rodillas; base más ancha', dificil: 'Rodillas juntas o despegar una rodilla', porque: 'Apoyar sobre las rodillas carga la rótula; acolchar el apoyo y ensanchar la base lo hace tolerable y más estable.' });
  if (t.has('flexion_cadera_profunda') && !t.has('supino')) out.push({ variable: 'Rango de flexión de cadera', facil: 'Menos altura del apoyo o rodilla algo flexionada', dificil: 'Más altura con la rodilla estirada', porque: 'La flexión profunda de cadera tensa los isquiotibiales y puede provocar choque en la cadera; ajustar la altura controla el rango.' });

  // 10. Ritmo (siempre)
  out.push({ variable: 'Ritmo', facil: 'Más lento, con una respiración completa por movimiento', dificil: 'Pausas isométricas en el punto más difícil o fase excéntrica de 3-4 s', porque: 'Ir despacio da tiempo a controlar; las pausas y las bajadas lentas aumentan la exigencia sin cambiar el ejercicio.' });

  // Para qué patologías la versión fácil deja de estar excluida
  for (const mo of out) {
    if (!mo.quita?.length) continue;
    const sin = ex.tags.filter((x: string) => !mo.quita!.includes(x));
    mo.sirvePara = PATS.filter((p) => infracciones(ex.tags, b, [p]).length && !infracciones(sin, b, [p]).length).map((p) => p.nombre);
  }
  return out;
}
