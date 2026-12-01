// Modo grupo: una clase para todos y, para cada alumno, qué hacer distinto,
// en lenguaje sencillo que se le puede decir en voz alta en clase.
import { EX, PATS, exById } from '../data';
import { resolver, type Resuelto } from './rules';
import { alternativas, type Config } from './session';
import { ajusteClase, muellesDe, txtMuelles, type AjusteClase } from './comparar';

export interface Alumno { id: string; nombre: string; pats: string[]; trimestre?: number; cama?: number }
export type Estado = 'igual' | 'cuidado' | 'variante' | 'cambia' | 'no';
/** Ajuste de la máquina para este alumno según el comparador A/B (muelles, rango, apoyo) */
export interface Maquina { extra: string[]; finales: string[]; muelles?: string; delta: number; zona: string }
export interface Ajuste { alumno: Alumno; estado: Estado; frase: string; tecnico: string[]; ejercicio?: string; maquina?: Maquina }

function maquinaDe(exId: string, pats: any[], ctx: { trimestre: number }, frase: string): Maquina | undefined {
  const aj: AjusteClase | null = ajusteClase(exById(exId), pats, ctx);
  if (!aj) return undefined;
  const extra = aj.partes.filter((x) => x.toLowerCase() !== frase.toLowerCase() && !x.startsWith('muelles '));
  const finales = aj.finales.filter((x) => x.toLowerCase() !== frase.toLowerCase());
  return { extra, finales, muelles: aj.muelles ? txtMuelles(aj.muelles) : undefined, delta: aj.delta, zona: aj.zona };
}
/** Texto corto del ajuste de máquina, para notas y para la clase en directo */
export const textoMaquina = (m?: Maquina) => !m ? '' : [...m.extra, m.muelles ? `muelles ${m.muelles}` : '', `−${Math.abs(m.delta)} % en ${m.zona}`].filter(Boolean).join(' · ');

// Frases para el alumno, por característica del ejercicio
const SENCILLO: Record<string, string> = {
  cabeza_elevada: 'cabeza apoyada en la colchoneta',
  palanca_larga_piernas: 'rodillas dobladas o piernas más altas',
  flexion_espinal_cargada: 'sin levantar el tronco del suelo',
  overhead: 'brazos a la altura del pecho',
  apoyo_manos_carga_alta: 'rodillas apoyadas',
  apoyo_manos_carga_parcial: 'apoyo en los antebrazos si molestan las muñecas',
  monopodal_carga: 'con una mano en la pared',
  extension_espinal: 'sube el pecho solo un poco',
  flexion_rodilla_profunda_carga: 'dobla menos las rodillas',
  rodillas_apoyo: 'cojín debajo de las rodillas',
  presion_intraabdominal_alta: 'suelta el aire al hacer fuerza, sin apretar hacia abajo',
  supino: 'poco tiempo boca arriba, con un cojín bajo la cabeza',
  inversion: 'sin subir las piernas por encima de la cabeza',
  rodar_columna: 'sin rodar: mantén el equilibrio sentado',
  cadena_cerrada_mmii: 'rodillas mirando al segundo dedo del pie',
  rotacion_espinal: 'gira menos',
  flexion_rotacion: 'gira sin redondear la espalda',
  flexion_espinal: 'redondea solo la parte alta de la espalda',
  inclinacion_lateral: 'inclínate menos',
  carga_tobillo: 'sube menos de puntillas',
  impacto: 'sin despegar: empuja la plataforma',
  flexion_cadera_profunda: 'sin acercar tanto las rodillas al pecho',
  prono: 'hazlo de lado o sentado',
  asimetrico: 'más despacio y con la pelvis quieta',
  gluteo_medio: 'pelvis quieta, recorrido pequeño',
  aduccion_cadera: 'sin cruzar la pierna de la línea del cuerpo',
  decubito_lateral: 'cojín entre las rodillas',
  control_neutro: 'muévete solo hasta donde la espalda no cambie',
};

const patsDe = (a: Alumno) => a.pats.map((id) => PATS.find((p) => p.id === id)).filter(Boolean);
const unico = (xs: string[]) => Array.from(new Set(xs));

export function ajusteDe(r: Resuelto, a: Alumno, cfg?: Config, items: Resuelto[] = []): Ajuste {
  const pats = patsDe(a);
  if (!pats.length) return { alumno: a, estado: 'igual', frase: 'Igual que el grupo', tecnico: [] };
  const ctx = { trimestre: a.trimestre ?? 2 };
  const x = resolver(r.base, pats, ctx, r.variante);
  if (x.excl) {
    // Busca una alternativa segura para este alumno en el mismo aparato y posición
    const c: Config = { ...(cfg || { equipos: [r.base.equipo], nivel: r.base.nivel, duracion: 45, pats: [] }), pats, ctx };
    const alt = alternativas(r, items, c).find((o) => o.base.equipo === r.base.equipo) || alternativas(r, items, c)[0];
    if (alt) { const frase = `Hace ${alt.nombre}`; return { alumno: a, estado: 'cambia', frase, tecnico: [...x.excl.motivos, ...alt.precauciones.map((p) => p.txt)], ejercicio: alt.id, maquina: maquinaDe(alt.id, pats, ctx, frase) }; }
    return { alumno: a, estado: 'no', frase: x.excl.sugerencia ? `En su lugar: ${x.excl.sugerencia}` : 'Descansa con respiración costal', tecnico: x.excl.motivos };
  }
  const ok = x.ok!;
  if (ok.id !== r.id) { const frase = `Hace ${ok.nombre}`; return { alumno: a, estado: 'cambia', frase, tecnico: ok.precauciones.map((p) => p.txt), ejercicio: ok.id, maquina: maquinaDe(ok.id, pats, ctx, frase) }; }
  if (ok.variante && ok.variante !== r.variante) {
    const v = (r.base.variantes || []).find((y: any) => y.id === ok.variante);
    const frase = v ? v.descripcion : ok.nombre;
    return { alumno: a, estado: 'variante', frase, tecnico: ok.precauciones.map((p) => p.txt), maquina: maquinaDe(r.id, pats, ctx, frase) };
  }
  if (ok.precauciones.length) {
    const tags = unico(pats.flatMap((p: any) => (p.precaucion || []).filter((pr: any) => pr.tags.some((t: string) => ok.tags.includes(t))).flatMap((pr: any) => pr.tags.filter((t: string) => ok.tags.includes(t)))));
    const frases = unico(tags.map((t) => SENCILLO[t]).filter(Boolean)).slice(0, 2);
    const frase = frases.length ? frases.join('; ') : 'con cuidado, recorrido pequeño';
    return { alumno: a, estado: 'cuidado', frase, tecnico: ok.precauciones.map((p) => p.txt), maquina: maquinaDe(r.id, pats, ctx, frase) };
  }
  return { alumno: a, estado: 'igual', frase: 'Igual que el grupo', tecnico: [] };
}

/** Busca un ejercicio que sirva tal cual a todo el grupo para sustituir a uno con muchos cambios */
export function alternativaGrupo(r: Resuelto, items: Resuelto[], c: Config, alumnos: Alumno[]): Resuelto | null {
  const pats = unico(alumnos.flatMap((a) => a.pats)).map((id) => PATS.find((p) => p.id === id)).filter(Boolean);
  const tri = Math.min(...alumnos.map((a) => a.trimestre ?? 2), 2);
  const ops = alternativas(r, items, { ...c, pats, ctx: { trimestre: tri } });
  return ops.find((o) => !o.precauciones.length) || ops[0] || null;
}

export const reconstruir = (lista: { id: string; variante?: string }[]): Resuelto[] =>
  lista.map((x) => { const ex = exById(x.id); return ex ? resolver(ex, [], { trimestre: 2 }, x.variante).ok! : null; }).filter(Boolean) as Resuelto[];

export const TODOS = EX;

/** Hoja de montaje: para un alumno, qué hace en cada ejercicio y cómo se prepara su máquina */
export interface FilaHoja { n: number; ejercicio: string; equipo: string; muelles?: string; muellesCambian: boolean; ajustes: string[]; estado: Estado; nota?: string }
export function hojaCama(items: Resuelto[], a: Alumno, cfg?: Config): FilaHoja[] {
  return items.map((r, i) => {
    const x = ajusteDe(r, a, cfg, items);
    const grupo = r.base.muelles?.length ? txtMuelles(muellesDe(r.base)) : undefined;
    if (x.estado === 'no') return { n: i + 1, ejercicio: r.nombre, equipo: r.base.equipo, muellesCambian: false, ajustes: [], estado: x.estado, nota: x.frase };
    const hace = x.ejercicio ? exById(x.ejercicio) : r.base;
    const propios = hace.muelles?.length ? txtMuelles(muellesDe(hace)) : undefined;
    const muelles = x.maquina?.muelles ?? propios;
    const ajustes = [...(x.estado === 'variante' ? [x.frase] : []), ...(x.maquina?.finales ?? [])];
    return {
      n: i + 1, ejercicio: x.ejercicio ? hace.nombre : r.nombre, equipo: hace.equipo, muelles, muellesCambian: !!muelles && muelles !== grupo,
      ajustes: unico(ajustes), estado: x.estado, nota: x.estado === 'cuidado' ? x.frase : undefined,
    };
  });
}
/** Cama de cada alumno: la asignada o, si falta, el orden de la lista */
export const camaDe = (alumnos: Alumno[], a: Alumno) => a.cama ?? alumnos.indexOf(a) + 1;
