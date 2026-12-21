// Flexibilidad relativa para enseñar (Sahrmann SA. Diagnóstico y tratamiento de las alteraciones del movimiento.
// Paidotribo, 2005; original Mosby, 2002). Redactado con nuestras palabras para la clase de Pilates:
// - las preguntas antes de corregir,
// - la dirección por la que suele escaparse el movimiento en algunos perfiles (guía para mirar, no diagnóstico),
// - práctica: frases para responder y un caso de clase cuyas respuestas salen de los escapes del motor.
import type { Pregunta } from './rutas';

export const LIBRO = 'Sahrmann 2002 (ed. española 2005)';

/** Antes de corregir: cinco preguntas, en orden */
export const PREGUNTAS_CORREGIR: { q: string; txt: string }[] = [
  { q: '¿Qué tiene que moverse y qué tiene que quedarse quieto?', txt: 'Nombra las dos cosas antes de mirar: la articulación que trabaja y la que debe acompañar sin moverse.' },
  { q: '¿Qué se mueve primero?', txt: 'Mira el arranque del gesto, no el final: el escape aparece al principio.' },
  { q: '¿Puedo hacerlo más fácil sin cambiar de ejercicio?', txt: 'Rango, palanca, apoyo y muelle, en ese orden. Cambiar de ejercicio es el último paso.' },
  { q: '¿Necesita mi mano? ¿Para qué?', txt: 'Sobre lo que se escapa y sin empujar: para que note qué se queda quieto. Pide permiso antes de tocar.' },
  { q: '¿Dónde lo va a usar?', txt: 'Termina con un gesto de su día: sentarse, agacharse, alcanzar una balda.' },
];
export const AVISO_DERIVAR = 'Si al corregir aparece dolor, hormigueo o pérdida de fuerza, deja de corregir y deriva.';
export const SIGUIENTE_CLASE = 'En la clase siguiente, repite el ejercicio sin la mano: el objetivo es que lo controle sin ayuda.';

/** Direcciones por las que suele escaparse el movimiento (síndromes de Sahrmann, resumidos para la clase) */
export interface Direccion {
  id: string; nombre: string; resumen: string; vigila: string; clase: string;
  escapes: string[];   // ids de ESCAPES (engine/escapes.ts) donde se ve
  pags: string; refs: string[];
}
export const DIRECCIONES: Direccion[] = [
  { id: 'flexion', nombre: 'Flexión', resumen: 'La zona lumbar se dobla antes que la cadera.',
    vigila: 'Al inclinarse, al sentarse con las piernas estiradas o al llevar las rodillas al pecho: ¿la flexión sale de la cadera o de la cintura?',
    clase: 'Antes de pedir más rango, rodillas algo flexionadas o un cojín bajo los isquiones; entrena la bisagra de cadera con la espalda larga.',
    escapes: ['pelvis_sentado', 'lumbar_bisagra'], pags: 'pp. 118–119', refs: ['esola1996', 'li1996', 'hasebe2014', 'tafazzoli1996'] },
  { id: 'extension', nombre: 'Extensión', resumen: 'La zona lumbar se arquea antes de que la cadera se extienda.',
    vigila: 'Al subir los brazos, al extender la cadera boca abajo y al volver de una inclinación: ¿se arquea la cintura o trabaja la cadera?',
    clase: 'Costillas hacia la pelvis; la extensión se busca en la cadera (el puente sube desde los glúteos) y sin arco lumbar mantenido.',
    escapes: ['costillas_brazos', 'pubis_prono', 'lumbar_extension', 'lumbar_cadera_atras', 'puente', 'pelvis_palanca'], pags: 'pp. 120–121', refs: ['vandillen2001', 'scholtes2010'] },
  { id: 'rotacion', nombre: 'Rotación', resumen: 'La zona lumbar gira cuando se mueven la cadera, un brazo o el tórax.',
    vigila: 'En las rotaciones sentado, al abrir una pierna boca arriba o al extender la cadera en cuadrupedia: ¿se mueve la pelvis?',
    clase: 'Primero colocar la columna y después girar desde el tórax, con la pelvis quieta; la rotación, al principio sin flexión.',
    escapes: ['pelvis_rota', 'pelvis_pierna', 'pelvis_monopodal'], pags: 'pp. 123–126', refs: ['scholtes2010'] },
  { id: 'cadera_anterior', nombre: 'Cadera anterior', resumen: 'La cabeza del fémur no se va hacia atrás al flexionar la cadera.',
    vigila: 'Molestia en la ingle al flexionar la cadera, sobre todo a partir de 90°; de pie, pelvis en retroversión y rodillas en hiperextensión.',
    clase: 'Empezar con menos flexión de cadera (pies en la plataforma antes que en la barra alta) y un glúteo mayor que lleve el fémur hacia atrás; si pincha en la ingle, no forzar el rango.',
    escapes: ['lumbar_cadera_atras'], pags: 'pp. 188–190', refs: ['griffin2016'] },
  { id: 'escapula', nombre: 'Escápula y húmero', resumen: 'La escápula no rota hacia arriba y la cabeza del húmero se adelanta.',
    vigila: 'Al subir el brazo: ¿la escápula acompaña o sube el hombro? En el trabajo de brazos, ¿se adelanta la cabeza del húmero?',
    clase: 'Rangos cerca del tronco antes que por encima de la cabeza. «Escápulas atrás y abajo» no vale para todos: si la escápula ya tiende a rotar hacia abajo, juntarla más con la columna no ayuda.',
    escapes: ['hombros_suben', 'escapula_apoyo', 'hombro_adelante'], pags: 'pp. 264–265 y 272–273', refs: ['kibler2013', 'pieters2020'] },
];

/** Perfiles en los que el libro asocia una dirección (o en los que comparten el gesto que la provoca) */
export const DIRECCION_PAT: Record<string, { dirs: string[]; nota?: string }> = {
  hernia_lumbar: { dirs: ['flexion', 'rotacion'], nota: 'El libro asocia a menudo la hernia discal con la flexión y con la rotación-flexión.' },
  protrusion_prolapso: { dirs: ['flexion', 'rotacion'], nota: 'El libro asocia la protrusión discal con la rotación-flexión.' },
  estenosis: { dirs: ['extension'], nota: 'En mayores con estenosis la zona lumbar suele ser plana; sentarse y contraer el abdomen alivian.' },
  hiperlordosis: { dirs: ['extension'] },
  lumbalgia_inespecifica: { dirs: ['flexion', 'extension', 'rotacion'], nota: 'Es el perfil en el que el libro clasifica por dirección: mira cuál de las tres reproduce el dolor y vigila esa.' },
  espondilolistesis: { dirs: ['extension'], nota: 'Tener la imagen no es tener dolor: en la población adulta, la espondilólisis en el TAC no se asoció al dolor lumbar.' },
  escoliosis: { dirs: ['rotacion'], nota: 'El libro asocia la escoliosis con la rotación-flexión.' },
  choque_femoroacetabular: { dirs: ['cadera_anterior'], nota: 'No es el mismo diagnóstico: comparten la ingle, la flexión de cadera y el glúteo mayor.' },
  manguito_subacromial: { dirs: ['escapula'] },
  inestabilidad_escapular: { dirs: ['escapula'] },
};
export const direccionesDe = (patIds: string[]) => {
  const ids = [...new Set(patIds.flatMap((p) => DIRECCION_PAT[p]?.dirs || []))];
  return DIRECCIONES.filter((d) => ids.includes(d.id));
};

/** Práctica 1: ¿verdad, falso o depende? */
const VFD = ['Verdad', 'Falso', 'Depende'];
const vfd = (q: string, ok: 0 | 1 | 2, exp: string): Pregunta => ({ q, op: VFD, ok, exp, fijas: true });
export const PRACTICA_FRASES: Pregunta[] = [
  vfd('Si dos articulaciones pueden hacer el mismo gesto, suele moverse antes la que menos resistencia ofrece.', 0,
    'Es la idea central de la flexibilidad relativa (Sahrmann, p. 55). Habla de cuál se mueve antes, no de cuál llega más lejos (p. 33).'),
  vfd('Si boca abajo, al flexionar la rodilla, bascula la pelvis, el recto femoral es corto.', 2,
    'Sujeta la pelvis y repite. Si la rodilla sigue llegando igual de lejos, el músculo es rígido pero no corto, y lo que falla es lo que sujeta la pelvis (pp. 34–36).'),
  vfd('Estirar los isquiotibiales corrige que la zona lumbar se doble al inclinarse hacia delante.', 1,
    'Al estirar ganaron flexión de cadera, pero el movimiento lumbar no cambió (Li 1996). Hay que dar control a lo que se escapa y practicarlo donde se usa (Sahrmann, pp. 37 y 64).'),
  vfd('En la sierra o el spine twist, el giro debe salir de la cintura.', 1,
    'La rotación del tronco sale sobre todo de la columna torácica (p. 67): gira desde el esternón con la pelvis quieta.'),
  vfd('«Escápulas atrás y abajo» es una buena consigna para todos los alumnos.', 1,
    'Si la escápula ya tiende a rotar hacia abajo, llevarla siempre hacia la columna es uno de los factores que el libro asocia al problema (p. 265).'),
  vfd('Clasificar al alumno en un síndrome de Sahrmann mejora el resultado del tratamiento.', 1,
    'En tres ensayos con dolor lumbar crónico, tratar según la categoría no fue mejor que otro tratamiento; mejoraron todos los grupos (Henry 2014, Van Dillen 2016, Azevedo 2018).'),
  vfd('Practicar los gestos de su día añade algo a los ejercicios de fuerza y flexibilidad.', 0,
    'En un ensayo con dolor lumbar crónico, entrenar las actividades que limitaba el dolor redujo más la discapacidad que la fuerza y la flexibilidad, también al año (Van Dillen 2021).'),
  vfd('Dos fisioterapeutas entrenados suelen coincidir al clasificar el dolor lumbar con este sistema.', 0,
    'El acuerdo fue sustancial en estudios pequeños con examinadores entrenados (Harris-Hayes 2009). Coincidir no demuestra que la categoría explique el dolor.'),
  vfd('Si al corregir el gesto aparece hormigueo en la pierna, insiste hasta que lo controle.', 1,
    'Dolor, hormigueo o pérdida de fuerza: deja de corregir y deriva.'),
];
export const REFS_PRACTICA = ['li1996', 'henry2014', 'vandillen2016', 'azevedo2018', 'vandillen2021', 'harrishayes2009'];

/** Práctica 2: caso de clase. Las respuestas (ajustes, mano, indicación) salen de los escapes del motor. */
export interface CasoClase { id: string; titulo: string; alumno: string; items: { ex: string; ves: string; escape: string }[]; gesto: string }
export const CASO_CLASE: CasoClase = {
  id: 'lucia', titulo: 'La clase del martes',
  alumno: 'Lucía tiene 44 años y es auxiliar de enfermería: pasa el turno de pie y agachándose a las camas. Tuvo una lumbalgia, su fisioterapeuta le dio el alta y hoy no tiene dolor. En el grupo ves esto (caso inventado para practicar):',
  items: [
    { ex: 'ref_pelvic_curl', ves: 'Arriba del puente, las costillas se abren y la cintura se arquea.', escape: 'puente' },
    { ex: 'mat_mermaid', ves: 'Al inclinarse, se levanta la nalga del lado que se abre.', escape: 'isquion_lateral' },
    { ex: 'mat_swan_neck_roll', ves: 'La extensión se queda en la cintura; la zona dorsal casi no se mueve.', escape: 'lumbar_extension' },
    { ex: 'ref_knee_stretch', ves: 'Las escápulas se hunden entre los hombros y se despegan del tórax.', escape: 'escapula_apoyo' },
  ],
  gesto: 'Agacharse a la altura de una cama con bisagra de cadera y la espalda larga, y volver empujando con los glúteos.',
};
