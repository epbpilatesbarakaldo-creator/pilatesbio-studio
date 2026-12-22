// Buscador global: patologías (con su caso resuelto), ejercicios, músculos y articulaciones, fundamentos, tests de
// valoración y secciones de la app. Sin tildes ni mayúsculas, por palabras sueltas y con tolerancia a una errata.
import { EQUIPOS, EX, NIVELES, PATS } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { CASOS_RESUELTOS } from '../data/casosResueltos';
import { TESTS } from '../data/clase';
import { FUNDAMENTOS } from '../data/fundamentos';

export type TipoResultado = 'patologia' | 'ejercicio' | 'estructura' | 'fundamento' | 'test' | 'seccion';
/** A dónde lleva: la vista de la app, lo que se cambia del estado global y, en el móvil, la parte de la página que se muestra */
export interface Destino { vista: string; g?: Record<string, any>; ancla?: string }
export interface Resultado { tipo: TipoResultado; id: string; titulo: string; sub: string; ir: Destino }
export interface Grupo { tipo: TipoResultado; titulo: string; total: number; items: Resultado[] }
/** n: nombre sin tildes; nombres: el nombre entero, sin el paréntesis y lo de dentro («Sirenita (Mermaid)» se encuentra igual por «mermaid») */
interface Entrada extends Resultado { n: string; nombres: string[]; palabras: string[]; otros: string; peso: number }

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ+]+/g, ' ').trim();

const TITULOS: Record<TipoResultado, string> = { patologia: 'Patologías y casos', ejercicio: 'Ejercicios', estructura: 'Músculos y articulaciones', fundamento: 'Fundamentos', test: 'Tests de valoración', seccion: 'Secciones de la app' };

/** Secciones y herramientas que no tienen nombre de ejercicio ni de patología, con las palabras por las que se buscan */
const SECCIONES: [string, string, string, Destino][] = [
  ['laboratorio', 'Laboratorio de rutas', 'inicio aprender rutas guia monitores nuevos primeros minutos', { vista: 'laboratorio' }],
  ['generador', 'Generador de clases', 'crear clase sesion hacer clase', { vista: 'generador', g: { modoGen: 'sesion' } }],
  ['semana', 'Plan semanal', 'semana dias', { vista: 'generador', g: { modoGen: 'semana' } }],
  ['clase_semana', 'Clase de la semana', 'programa anual tema del mes', { vista: 'generador', g: { modoGen: 'anual' } }],
  ['plan', 'Plan mensual', 'alumno registro sesiones', { vista: 'plan', g: { planModo: 'mes' } }],
  ['casa', 'Ejercicios para casa', 'hoja qr deberes plan mensual', { vista: 'plan', g: { planModo: 'mes' } }],
  ['semaforo', 'Semáforo de dolor', 'escala 24 horas registro sesiones plan mensual', { vista: 'plan', g: { planModo: 'mes' } }],
  ['reto', 'Reto Sculpt de 7 clases', 'pesas mancuernas fuerza', { vista: 'plan', g: { planModo: 'reto' } }],
  ['grupo', 'Clase en grupo', 'varios alumnos hoja de montaje muelles', { vista: 'grupo' }],
  ['ensenar', 'Enseñar: fundamentos', 'historia joseph pilates mitos', { vista: 'ensenar' }],
  ['casos', 'Casos resueltos y fichas de sala', 'imprimir ficha a4 pdf patologias hoja', { vista: 'casos' }],
  ['valoracion', 'Sesión de valoración', 'primer dia tests retest', { vista: 'valoracion' }],
  ['simulador', 'Simulador de fuerzas', 'carga muelles kilos', { vista: 'simulador', g: { simModo: 'uno' } }],
  ['comparador', 'Comparador A/B por lesión', 'comparar estandar adaptado', { vista: 'simulador', g: { simModo: 'ab' } }],
  ['biomecanica', 'Biomecánica del ejercicio', 'fases modificar escalera progresion', { vista: 'biomecanica' }],
  ['manos', 'Guiar con las manos', 'contacto correccion tactil palpacion puntos oseos', { vista: 'manos' }],
  ['anatomia', 'Atlas anatómico 3D', 'musculos huesos modelo', { vista: 'anatomia' }],
  ['cadenas', 'Cadenas miofasciales', 'fascia lineas', { vista: 'anatomia', g: { atlasModo: 'cadenas' } }],
  ['tests', 'Tests de conocimientos', 'examen preguntas evaluacion', { vista: 'evaluacion', g: { evalTab: 'tests' } }],
  ['casos_practica', 'Casos clínicos para practicar', 'evaluacion', { vista: 'evaluacion', g: { evalTab: 'casos' } }],
  ['escapes', 'Por dónde se escapa', 'sahrmann flexibilidad relativa compensaciones', { vista: 'evaluacion', g: { evalTab: 'escapes' } }],
  ['historia', 'Historia y mitos', 'joseph pilates', { vista: 'evaluacion', g: { evalTab: 'historia' } }],
  ['tutor', 'Tutor biomecánico', 'preguntar dudas ia', { vista: 'tutor' }],
];

/** Cómo se llaman también, por si se busca con la palabra de la calle o la inglesa (solo para buscar: el Tutor usa los alias de los datos) */
const TAMBIEN: Record<string, string> = {
  hernia_cervical: 'cuello cervicales', artrosis_cervical: 'cuello cervicales', latigazo: 'cuello cervicales accidente coche', alteraciones_cervicales: 'cuello cervicales cabeza adelantada',
  hipercifosis: 'espalda alta dorsal joroba', protrusion_prolapso: 'espalda baja lumbares', hernia_lumbar: 'espalda baja lumbares', espondilolistesis: 'espalda baja lumbares', estenosis: 'espalda baja lumbares', hiperlordosis: 'espalda baja lumbares',
  ciatica_piramidal: 'espalda baja pierna', manguito_subacromial: 'pinzamiento tendinitis supraespinoso', cintilla_iliotibial: 'correr corredor running', tendinopatia_aquilea: 'correr corredor running tendinitis', femoropatelar: 'correr corredor running rotula', fascitis_plantar: 'correr corredor running espolon planta del pie',
  hallux_valgus: 'juanete', osteoporosis: 'huesos', sarcopenia: 'mayores tercera edad', cancer_mama: 'pecho mastectomia', suelo_pelvico: 'perdidas de orina prolapso', posparto: 'cesarea diastasis', posparto_inicial: 'cesarea', tendinopatias: 'tendinitis',
  fund_superman: 'bird dog', fund_gato: 'cat cow', fund_hover: 'bear oso', mat_shoulder_bridge: 'glute bridge', ref_running: 'prancing',
};

const entrada = (tipo: TipoResultado, id: string, titulo: string, sub: string, otros: string, ir: Destino, peso = 0): Entrada => {
  const n = norm(titulo), par = titulo.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  return { tipo, id, titulo, sub, ir, n, nombres: [n, ...(par ? [norm(par[1]), norm(par[2])] : [])], palabras: n.split(' '), otros: norm(`${otros} | ${TAMBIEN[id] || ''}`), peso };
};

export const INDICE: Entrada[] = [
  ...PATS.map((p) => { const c = CASOS_RESUELTOS.find((x) => x.pat === p.id)!;
    return entrada('patologia', p.id, p.nombre, `${p.region} · caso: ${c.titulo}`, [...(p.alias || []), p.region, c.titulo].join(' | '), { vista: 'casos', g: { casoResSel: c.id }, ancla: 'caso-detalle' }); }),
  ...EX.map((e) => entrada('ejercicio', e.id, e.nombre, `${EQUIPOS[e.equipo]} · ${NIVELES[e.nivel]} · ${e.enfoque.join(', ')}`, `${EQUIPOS[e.equipo]} ${e.enfoque.join(' ')} ${e.id.replace(/_/g, ' ')}${e.tags.includes('impacto') ? ' jumpboard salto' : ''}`,
    { vista: 'biomecanica', g: { exFicha: e.id }, ancla: 'ficha' }, -e.nivel)),
  ...ESTRUCTURAS.map((x) => entrada('estructura', x.id, x.nombre, `${x.tipo} · ${x.region}`, `${x.region} ${x.claves.join(' ')}`, { vista: 'anatomia', g: { atlasSel: x.id, atlasModo: 'estructuras' } })),
  ...FUNDAMENTOS.map((f) => entrada('fundamento', f.id, f.nombre, `Fundamento ${f.orden} · cómo enseñarlo`, f.corto, { vista: 'ensenar', g: { fundSel: f.id }, ancla: 'fund-detalle' })),
  ...TESTS.map((t) => entrada('test', t.id, t.nombre, 'Sesión de valoración', '', { vista: 'valoracion', ancla: `test-${t.id}` })),
  ...SECCIONES.map(([id, l, otros, ir]) => entrada('seccion', id, l, 'Abrir la sección', otros, ir)),
];

/** Distancia de edición con corte: true si `a` se convierte en `b` con `max` cambios o menos */
function casi(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let ant2: number[] = [], ant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(ant[j] + 1, fila[j - 1] + 1, ant[j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, ant2[j - 2] + 1);
      fila.push(v);
    }
    if (Math.min(...fila) > max) return false;
    ant2 = ant; ant = fila;
  }
  return ant[b.length] <= max;
}

/** Puntos de una entrada para la búsqueda (0 = no sale): el nombre manda sobre los sinónimos, y el principio sobre el medio */
function puntos(e: Entrada, q: string, ps: string[], errata: boolean): number {
  if (!errata) {
    if (e.n === q) return 120;
    if (e.nombres.includes(q)) return 115;
    if (e.n.startsWith(q)) return 100;
    const alias = ` ${e.otros} `;
    if (e.palabras.some((_, i) => e.palabras.slice(i).join(' ').startsWith(q))) return 85;
    if (alias.includes(` ${q} `)) return 70;
    if (ps.every((p) => e.palabras.some((w) => w.startsWith(p)))) return 65;
    if (alias.includes(` ${q}`)) return 55;
    const todo = [...e.palabras, ...e.otros.split(' ')];
    if (ps.every((p) => todo.some((w) => w.startsWith(p)))) return 40;
    if (q.length >= 4 && e.n.includes(q)) return 30;
    return 0;
  }
  // Con errata: cada palabra empieza por lo escrito con un cambio de diferencia (dos si es larga)
  const cerca = (p: string, w: string) => w.startsWith(p) || (p.length >= 4 && [p.length - 1, p.length, p.length + 1].some((n) => n <= w.length + 1 && casi(p, w.slice(0, n), p.length >= 8 ? 2 : 1)));
  if (e.nombres.some((n) => casi(q, n, q.length >= 8 ? 2 : 1))) return 25;
  if (ps.every((p) => e.palabras.some((w) => cerca(p, w)))) return 20;
  const otros = e.otros.split(' ');
  return ps.every((p) => e.palabras.some((w) => cerca(p, w)) || otros.some((w) => cerca(p, w))) ? 10 : 0;
}

const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'en', 'con', 'y', 'a', 'para', 'por', 'un', 'una']);

/** Resultados agrupados por tipo. El grupo con el mejor resultado sale primero. */
export function buscar(texto: string, porGrupo = 6): Grupo[] {
  const q = norm(texto);
  if (q.length < 2) return [];
  const ps = q.split(' ').filter((p, i, a) => !VACIAS.has(p) || a.length === 1);
  if (!ps.length) return [];
  for (const errata of [false, true]) {
    const res = INDICE.map((e) => ({ e, p: puntos(e, q, ps, errata) })).filter((x) => x.p > 0);
    if (!res.length) continue;
    const grupos = (Object.keys(TITULOS) as TipoResultado[]).map((tipo) => {
      const xs = res.filter((x) => x.e.tipo === tipo).sort((a, b) => b.p - a.p || b.e.peso - a.e.peso || a.e.n.length - b.e.n.length || a.e.n.localeCompare(b.e.n));
      return { tipo, titulo: TITULOS[tipo], total: xs.length, mejor: (xs[0]?.p || 0) + (tipo === 'patologia' ? 15 : 0), items: xs.slice(0, porGrupo).map(({ e }) => ({ tipo: e.tipo, id: e.id, titulo: e.titulo, sub: e.sub, ir: e.ir })) };
    }).filter((g) => g.total);
    // Con resultados parecidos se respeta el orden de siempre: patologías, ejercicios, músculos… (y las patologías, con ventaja: «rodilla» suele ser una lesión)
    return grupos.map((g, i) => ({ g, i })).sort((a, b) => Math.floor(b.g.mejor / 25) - Math.floor(a.g.mejor / 25) || a.i - b.i).map(({ g: { mejor: _m, ...g } }) => g);
  }
  return [];
}
