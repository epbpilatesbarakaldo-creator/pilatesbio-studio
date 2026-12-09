// Joseph Pilates: historia contrastada, aparatos con sus nombres de origen, para qué se cambia un muelle y mitos para practicar.
// Fechas comprobadas en fuentes públicas (FUENTES_HISTORIA); textos propios, no copiados del cuaderno de Xtensal
// «Si Joseph Pilates entrara hoy» (dic. 2026), que dio la idea.
import type { Pregunta } from './rutas';

export const CRONOLOGIA: { año: string; txt: string }[] = [
  { año: '1883', txt: 'Nace el 9 de diciembre en Mönchengladbach (Alemania).' },
  { año: '1914–1919', txt: 'Vive en Inglaterra cuando empieza la Primera Guerra Mundial y queda internado como civil alemán; desde 1915, en el campo de Knockaloe, en la Isla de Man.' },
  { año: '1919', txt: 'Vuelve a Alemania y sigue enseñando ejercicio en Hamburgo y Berlín.' },
  { año: '1924–1926', txt: 'Solicita en Alemania la patente de una máquina de ejercicio con carro, antecesora del Reformer, y la obtiene en 1926. La solicitud admitía cuerda con peso, muelles, gomas o aire comprimido.' },
  { año: '1926', txt: 'Emigra a Nueva York. En el barco conoce a Clara Zeuner; juntos abren su estudio en la Octava Avenida.' },
  { año: '1934 y 1945', txt: 'Publica «Your Health» y, con William J. Miller, «Return to Life through Contrology». Él llamaba a su método Contrología.' },
  { año: '1967', txt: 'Muere el 9 de octubre en Nueva York, a los 83 años. Clara siguió enseñando en el estudio unos diez años más.' },
];

export const FUENTES_HISTORIA: { t: string; url: string }[] = [
  { t: 'Pilates Method Alliance: historia del método', url: 'https://www.pilatesmethodalliance.org/pilates-history' },
  { t: 'Wikipedia: Joseph Pilates', url: 'https://en.wikipedia.org/wiki/Joseph_Pilates' },
  { t: 'National Geographic: Knockaloe y el origen del método', url: 'https://www.nationalgeographic.com/premium/article/exercise-prisoner-war-camp-pilates' },
  { t: 'Gratz: historia del Reformer y su primera patente', url: 'https://www.gratzpilates.com/blogs/pilates-resources/the-history-of-the-pilates-reformer' },
  { t: 'Popular Science: lo que no está demostrado de Knockaloe', url: 'https://www.popsci.com/health/how-pilates-started/' },
];

/** Aparatos: el nombre con el que nacieron, el que usamos hoy y cómo aparecen en la app */
export const APARATOS_HISTORIA: { origen: string; hoy: string; app?: string; txt: string }[] = [
  { origen: 'Universal Reformer', hoy: 'Reformer', app: 'reformer', txt: 'Carro sobre raíles con muelles, barra de pies y correas.' },
  { origen: 'Trapeze Table', hoy: 'Cadillac', app: 'cadillac', txt: 'Mesa con estructura de barras, trapecio, barra push-through y muelles colgados.' },
  { origen: 'Wunda Chair', hoy: 'Silla', app: 'silla', txt: 'Asiento con un pedal de muelles; hay versiones con el pedal partido.' },
  { origen: 'High Chair', hoy: 'Silla alta', txt: 'Silla de respaldo alto con pedal, para trabajar con más apoyo.' },
  { origen: 'Ladder Barrel', hoy: 'Barril', app: 'barrel', txt: 'Barril con escalera para extensión, flexión lateral y estiramientos.' },
  { origen: 'Spine Corrector', hoy: 'Spine corrector', app: 'barrel', txt: 'Arco con escalón para abrir la columna en extensión y para el trabajo abdominal.' },
  { origen: 'Magic Circle', hoy: 'Aro', txt: 'Aro flexible con apoyos para manos o pies.' },
  { origen: 'Foot Corrector y Toe Corrector', hoy: 'Correctores de pie y de dedos', txt: 'Pequeños aparatos con muelle para trabajar el pie y los dedos.' },
  { origen: '(posterior)', hoy: 'Tower', txt: 'Versión moderna: media cadillac montada sobre el reformer o en la pared.' },
];

/** Ámbito: lo que corresponde al profesor y lo que no */
export const AMBITO = 'El diagnóstico y el tratamiento son del médico o del fisioterapeuta; el ejercicio es del profesor. Tras una cirugía manda el criterio del cirujano.';

// ---------- ¿Para qué cambias el muelle? ----------
export type IntencionMuelle = 'ayudar' | 'retar' | 'estirar' | 'equilibrar';
export const INTENCIONES_MUELLE: { id: IntencionMuelle; l: string; txt: string; ejemplo: string }[] = [
  { id: 'ayudar', l: 'Ayudar', txt: 'El muelle hace parte del trabajo: sostiene el tronco, sube el cuerpo o aligera las piernas. Más muelle, más ayuda.', ejemplo: 'Roll down con la barra del cadillac; subir a la silla con el pedal.' },
  { id: 'retar', l: 'Retar', txt: 'El muelle es la carga que se vence. Más muelle, más trabajo para el músculo que empuja o tira.', ejemplo: 'Footwork en el reformer; bajar el pedal de la silla con las manos.' },
  { id: 'estirar', l: 'Estirar', txt: 'El muelle acompaña hacia el final del rango para ganarlo con control. Más ayuda lleva más lejos: vigila el final y sin rebotes.', ejemplo: 'Roll down con la barra del cadillac buscando alargar la columna.' },
  { id: 'equilibrar', l: 'Equilibrar', txt: 'El muelle decide cuánto se escapa el carro. Menos muelle, más inestable y más trabajo de control; más muelle, más estable.', ejemplo: 'Knee stretches, long stretch o plancha con las manos en el carro.' },
];
/** Qué intención encaja con la física de cada ejercicio (campo `fisica` de los ejercicios con muelles) */
export const INTENCION_FISICA: Record<string, IntencionMuelle[]> = {
  carro_empuje: ['retar'], carro_inestable: ['equilibrar'], barra_asiste: ['ayudar', 'estirar'], pedal_asiste: ['ayudar'],
  barra_resiste: ['retar'], pedal: ['retar'], correas: ['retar'], muelles_colgados: ['retar', 'ayudar'], caja: ['equilibrar'],
};
export const NOTA_FISICA: Record<string, string> = {
  correas: 'Con los pies en las correas, el muelle además sostiene el peso de las piernas: con más muelle, las piernas pesan menos para el abdomen y trabajan más glúteos e isquios.',
  muelles_colgados: 'En las inversiones el muelle ayuda a subir; en el resto es la resistencia que se vence.',
  caja: 'Con la caja sobre el carro, la carga la pone el peso del cuerpo: el muelle decide cuánto se mueve el carro debajo.',
};
export const SIN_RECETA = 'No hay un número de muelles «correcto» para cada ejercicio: decide por la intención, el alumno y el aparato, porque la tensión de los muelles cambia entre fabricantes.';

// ---------- Práctica: ¿verdad, falso o depende? ----------
const VFD = ['Verdad', 'Falso', 'Depende'];
const vfd = (q: string, ok: 0 | 1 | 2, exp: string): Pregunta => ({ q, op: VFD, ok, exp, fijas: true });
export const MITOS_FRASES: Pregunta[] = [
  vfd('Joseph Pilates inventó el Reformer con los muelles de las camas del hospital del campo de internamiento.', 1,
    'Es una leyenda sin pruebas: no consta que trabajara en el hospital de Knockaloe, y la máquina con carro la patentó después, en Alemania.'),
  vfd('La primera patente de la máquina con carro solo podía funcionar con muelles.', 1,
    'La solicitud de 1924 hablaba de cuerda con peso, muelles, gomas o aire comprimido.'),
  vfd('Cada ejercicio tiene un número de muelles correcto.', 1,
    'Depende de para qué lo cambias (ayudar, retar, estirar o equilibrar), del alumno y del aparato: la tensión cambia entre fabricantes.'),
  vfd('Joseph Pilates creó su método como un tratamiento médico.', 2,
    'Trabajó con personas enfermas y lesionadas, pero lo que enseñaba era ejercicio. Hoy el diagnóstico y el tratamiento son del médico o del fisioterapeuta; tras una cirugía manda el cirujano.'),
  vfd('Él no lo llamaba Pilates, sino Contrología.', 0,
    'Así lo llamó en «Return to Life through Contrology» (1945); el nombre Pilates se generalizó después.'),
  vfd('El footwork es solo un calentamiento: no dice nada del alumno.', 1,
    'Es una buena ventana para ver pie, rodilla y pelvis. Anótalo el primer día y compáralo al mes con los mismos muelles (Valoración).'),
  vfd('Para la misma alumna, en el mismo reformer, puede tocar un ejercicio distinto según su lesión.', 0,
    'El aparato es el mismo; cambian el ejercicio, el ajuste y la progresión. Para eso están el motor de patologías y el comparador.'),
];
