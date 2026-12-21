import { EX, PATS, TAGS } from '../data';
import { resolver } from './rules';

export interface Respuesta { titulo: string; analisis: string; riesgo: string; adaptacion: string }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const BASE: (Respuesta & { claves: string[][] })[] = [
  { claves: [['long stretch'], ['menos muelle', 'mas dificil', 'menos muelles']],
    titulo: 'Por qué menos muelle es más difícil en Long Stretch',
    analisis: 'En Long Stretch el muelle frena el carro. Con muelle ligero el carro se desliza con poca resistencia y la plancha se vuelve inestable: el serrato anterior debe fijar la escápula y el core debe impedir que la lumbar se hunda (antiextensión). Con muelle pesado el empuje cuesta más a los brazos, pero el sistema es más estable.',
    riesgo: 'Con poco muelle aparecen escápula alada, hiperextensión lumbar y bloqueo de codos. Es mala elección en inestabilidad escapular, diástasis o embarazo.',
    adaptacion: 'Progresión: plancha en rodillas sobre el carro con rojo + azul → plancha completa con rojo + azul → plancha completa con un rojo. Reduce el recorrido del carro antes de reducir el muelle.' },
  { claves: [['roll up'], ['hernia', 'disco', 'l4', 'l5']],
    titulo: 'Cómo adaptar el Roll Up en hernia L4-L5',
    analisis: 'El Roll Up combina flexión lumbar con el momento máximo de tronco en el despegue. Eso aumenta la presión intradiscal y empuja el núcleo hacia posterior, justo donde suele estar la hernia.',
    riesgo: 'En la fase sensible a la flexión puede aumentar el dolor o la irradiación. Por eso el generador lo excluye para hernia discal lumbar.',
    adaptacion: 'Sustitúyelo por Toe Taps en neutro o Hundred en mesa con la cabeza apoyada. Para movilidad, roll down parcial sentado con banda y sin carga, solo si no reproduce síntomas en 48 h.' },
  { claves: [['footwork', 'femoropatelar', 'rotula', 'patelofemoral', 'rodilla']],
    titulo: 'Footwork y rodilla femoropatelar',
    analisis: 'El momento en la rodilla es F × d, y d crece con la flexión. En cadena cerrada, el estrés femoropatelar es menor entre 0 y 60° de flexión.',
    riesgo: 'Empezar desde el tope bajo (90° o más) concentra la carga en la rótula; el valgo dinámico la empeora.',
    adaptacion: 'Sube el tope para empezar a 60° o menos, muelles moderados (2 rojos), rodillas alineadas con el segundo dedo y trabajo complementario de glúteo medio (Side Kick).' },
  { claves: [['embarazo', 'embarazada', 'gestante', 'trimestre']],
    titulo: 'Pilates en el embarazo',
    analisis: 'La relaxina aumenta la laxitud ligamentosa, el centro de gravedad se adelanta y la línea alba se distiende. El supino prolongado desde el 2.º trimestre puede comprimir la vena cava.',
    riesgo: 'Excluir prono, inversiones, flexión de tronco cargada y esfuerzos con aumento brusco de presión intraabdominal. Ante sangrado, mareo o contracciones, parar y derivar.',
    adaptacion: 'Supino máximo 2-3 minutos o con cuña, trabajo en decúbito lateral (Side Kick), sedestación y cuadrupedia (Bird dog en lugar de Swimming). Respiración costal con activación de suelo pélvico.' },
  { claves: [['posparto', 'postparto', 'puerperio', 'cuarentena']],
    titulo: 'Posparto por etapas',
    analisis: 'Tres etapas orientativas en las que mandan los síntomas, no el calendario: hasta unas 6 semanas, solo actividad ligera, respiración y suelo pélvico a diario; desde unas 6 semanas, fuerza progresiva sin presión alta ni impacto; desde unas 12 semanas y sin pérdidas, pesadez ni abombamiento, prueba de carga e impacto y escalera de saltos.',
    riesgo: 'Las pérdidas de orina, la pesadez vaginal, el abombamiento o el dolor que no cede indican que la carga va por delante: se baja un peldaño y se valora con fisioterapia de suelo pélvico.',
    adaptacion: 'Suelo pélvico a diario y al menos 120 minutos a la semana de actividad moderada repartidos en 4 días (guía canadiense 2025). Antes de saltar: caminar 30 min, equilibrio y sentadilla a una pierna, trote en el sitio, saltos y fuerza (20 puentes y 20 levantadas de silla a una pierna, 20 elevaciones de talón) sin síntomas; después, saltos de tobillo en el jumpboard → en paralelo → a una pierna.' },
  { claves: [['escapula', 'alada', 'serrato', 'inestabilidad escapular', 'discinesia']],
    titulo: 'Inestabilidad escapular',
    analisis: 'El serrato anterior mantiene la escápula pegada al tórax y, con el trapecio inferior, produce la rotación superior. En apoyos sobre manos, un serrato débil deja la escápula alada.',
    riesgo: 'Las planchas completas y la carga por encima de 90° de elevación sobrecargan el manguito rotador.',
    adaptacion: 'Cadena abierta con muelle ligero (Pulling Straps con azul) → apoyo parcial (Elephant) → plancha en rodillas → plancha completa. Trabaja por debajo de 90° hasta que controle la escápula.' },
  { claves: [['escoliosis']],
    titulo: 'Escoliosis',
    analisis: 'La curva combina inclinación lateral y rotación vertebral. No hay ejercicios prohibidos de forma general: el criterio depende de la curva, los grados y el dolor.',
    riesgo: 'Las inversiones y la flexión cargada repetida conviene limitarlas en curvas importantes; las rotaciones se orientan hacia la desrotación.',
    adaptacion: 'Elongación axial antes de cada movimiento, respiración dirigida hacia el lado cóncavo, trabajo asimétrico y extensión torácica (Swimming, Pulling Straps).' },
  { claves: [['hundred'], ['cuello', 'cervical', 'cervicalgia']],
    titulo: 'Hundred y tensión cervical',
    analisis: 'Mantener la cabeza elevada exige flexores cervicales profundos. Si se fatigan, el esternocleidomastoideo toma el control y aparece tensión.',
    riesgo: 'Dolor cervical y apnea durante el bombeo.',
    adaptacion: 'Variante con cabeza apoyada y piernas en mesa; o cabeza sobre una pelota pequeña. Reintroduce la flexión cervical en series cortas.' },
  { claves: [['psoas', 'palanca', 'piernas', 'lumbar se arquea', 'arco']],
    titulo: 'Palanca de piernas y lumbar',
    analisis: 'El psoas se origina en las vértebras lumbares: al sostener las piernas tira de ellas hacia extensión y anteversión. Cuanto más bajan las piernas, mayor es el momento de la gravedad.',
    riesgo: 'Si el core no controla, la lumbar se despega del suelo y aumenta la carga sobre facetas y disco.',
    adaptacion: 'Progresión: mesa (90°/90°) → piernas a 60° → piernas a 45°. Usa el simulador para ver cómo cambia el momento.' },
  { claves: [['going up', 'subida', 'silla'], ['rodilla', 'muelle']],
    titulo: 'Going Up Front y carga en la rodilla',
    analisis: 'El muelle empuja el pie de atrás hacia arriba y asiste la subida: más muelle reduce el peso efectivo sobre la rodilla de apoyo.',
    riesgo: 'Flexión profunda con carga monopodal: excluida en síndrome femoropatelar si supera 60°.',
    adaptacion: 'Escalón más bajo (flexión de 60° o menos), más muelle de asistencia y control del valgo.' },
  { claves: [['muelle', 'muelles', 'color', 'rojo', 'azul', 'verde', 'amarillo']],
    titulo: 'Cómo se calculan los muelles',
    analisis: 'F = F rojo × Σ(nᵢ × factorᵢ). Factores: verde 1,25 · rojo 1 · azul 0,5 · amarillo 0,25. La referencia del rojo es calibrable en el simulador.',
    riesgo: 'Cada fabricante usa tensiones distintas: los kilos son orientativos.',
    adaptacion: 'Mide tu muelle rojo con un dinamómetro a la extensión de trabajo y ajusta el valor de referencia.' },
];

function dinamica(q: string): Respuesta | null {
  const ex = EX.find((e) => q.includes(norm(e.nombre).split(' (')[0]) || q.includes(norm(e.id.split('_').slice(1).join(' '))));
  let pat: any = null, largo = 0;
  for (const p of PATS) for (const a of [norm(p.nombre), ...(p.alias || []).map(norm)]) if (a.length > largo && q.includes(a)) { pat = p; largo = a.length; }
  if (!pat && q.includes('hernia')) pat = PATS.find((p) => p.id === 'hernia_lumbar');
  if (!ex || !pat) return null;
  const r = resolver(ex, [pat], { trimestre: 2 });
  const tags = ex.tags.map((t: string) => TAGS[t]).join('; ');
  if (r.excl) return {
    titulo: `${ex.nombre} con ${pat.nombre.toLowerCase()}`,
    analisis: `Características biomecánicas: ${tags}.`,
    riesgo: `Excluido. ${r.excl.motivos.join('. ')}. Motivo clínico: ${pat.excluir.motivo}.`,
    adaptacion: r.excl.sugerencia ? `Alternativa: ${r.excl.sugerencia}.` : `Sin sustitución directa en la base; prioriza ejercicios con: ${pat.priorizar.map((t: string) => TAGS[t]).join(', ')}.`,
  };
  const ok = r.ok!;
  return {
    titulo: `${ex.nombre} con ${pat.nombre.toLowerCase()}`,
    analisis: `Características biomecánicas: ${tags}.`,
    riesgo: ok.sustituidoDe ? `El original se excluye; se propone ${ok.nombre}.` : ok.precauciones.length ? 'Permitido con precaución.' : 'Compatible según las reglas actuales.',
    adaptacion: [ok.sustituidoDe ? `Usa: ${ok.nombre}.` : '', ...ok.precauciones.map((p) => p.txt)].filter(Boolean).join(' ') || `Progresión: ${pat.progresion}.`,
  };
}

export function responder(pregunta: string): Respuesta {
  const q = norm(pregunta);
  let best: (typeof BASE)[number] | null = null, bestScore = 0, completo = false;
  for (const b of BASE) {
    const grupos = b.claves.map((g) => g.some((k) => q.includes(norm(k))));
    const score = grupos.filter(Boolean).length / grupos.length + (grupos.every(Boolean) ? 1 : 0);
    if (score > bestScore) { best = b; bestScore = score; completo = grupos.every(Boolean) && b.claves.length >= 2; }
  }
  if (best && completo) return best;
  const d = dinamica(q);
  if (d) return d;
  if (best && bestScore > 0) return best;
  return {
    titulo: 'No tengo una respuesta específica',
    analisis: `Puedo razonar sobre los ${EX.length} ejercicios y las ${PATS.length} patologías y poblaciones de la base (Mat del manual del estudio, Reformer, Cadillac, Silla y Barrel) y sobre hernia discal, escoliosis, síndrome femoropatelar, inestabilidad escapular y embarazo.`,
    riesgo: 'Fuera de la base no doy recomendaciones clínicas para no inventar.',
    adaptacion: 'Prueba con un ejercicio y una patología, por ejemplo: “¿Puedo hacer Swimming en embarazo?”.',
  };
}

export const SUGERENCIAS = [
  '¿Cómo adapto el Roll Up en hernia L4-L5?',
  '¿Por qué menos muelle es más difícil en Long Stretch?',
  '¿Footwork con dolor femoropatelar?',
  '¿Puedo hacer Swimming en embarazo?',
  '¿Qué hago con una escápula alada?',
  '¿Por qué se arquea la lumbar con las piernas bajas?',
];
