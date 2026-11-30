import { EX, PATS, TAGS, EQUIPOS, NIVELES, COLORES, FREF_DEFAULT } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { CADENAS } from '../data/cadenas';
import { EVIDENCIA_ART, EVIDENCIA_PAT, refsDe } from '../data/evidencia';
import { resolver } from './rules';
import type { Respuesta } from './tutor';

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export type TipoFuente = 'ejercicio' | 'patologia' | 'estructura' | 'cadena';
export interface Fuente { id: string; tipo: TipoFuente; nombre: string }

const nombreBase = (n: string) => norm(n).split(' (')[0].trim();
const tag = (t: string) => TAGS[t] || t;

// ---------- Recuperación: qué fichas de la app son relevantes para la pregunta ----------
export function recuperar(texto: string) {
  const q = norm(texto);
  const ej: { e: any; s: number }[] = [];
  for (const e of EX) {
    const nb = nombreBase(e.nombre);
    const idTxt = norm(e.id.split('_').slice(1).join(' '));
    let s = 0;
    if (nb.length > 3 && q.includes(nb)) s = nb.length + 10;
    else if (idTxt.length > 3 && q.includes(idTxt)) s = idTxt.length + 5;
    if (s) ej.push({ e, s });
  }
  ej.sort((a, b) => b.s - a.s);

  const pat: { p: any; s: number }[] = [];
  for (const p of PATS) {
    let s = 0;
    for (const a of [norm(p.nombre), ...(p.alias || []).map(norm)]) if (a.length > 2 && q.includes(a)) s = Math.max(s, a.length);
    if (s) pat.push({ p, s });
  }
  if (!pat.length && q.includes('hernia')) pat.push({ p: PATS.find((p) => p.id === 'hernia_lumbar'), s: 1 });
  pat.sort((a, b) => b.s - a.s);

  const est = ESTRUCTURAS.map((x) => {
    let s = 0;
    for (const k of [norm(x.nombre), ...x.claves.map(norm)]) if (k.length > 3 && q.includes(k)) s = Math.max(s, k.length);
    return { x, s };
  }).filter((r) => r.s).sort((a, b) => b.s - a.s);

  const cad = CADENAS.filter((c) => q.includes(norm(c.nombre)) || (q.includes('cadena') && c.recorrido.some((r) => q.includes(norm(r).split(' ')[0]))));

  return {
    ejercicios: ej.slice(0, 4).map((r) => r.e),
    patologias: pat.slice(0, 2).map((r) => r.p),
    estructuras: est.slice(0, 3).map((r) => r.x),
    cadenas: cad.slice(0, 2),
  };
}

// ---------- Fichas en texto compacto ----------
function fichaEj(e: any): string {
  const l: string[] = [`EJERCICIO ${e.id} · ${e.nombre} · ${EQUIPOS[e.equipo]} · ${NIVELES[e.nivel]} · bloque ${e.bloque} · posición ${e.posicion}`];
  if (e.dosis) l.push(`Dosis: ${e.dosis}`);
  if (e.muelles?.length) l.push(`Muelles: ${JSON.stringify(e.muelles)}`);
  if (e.respiracion?.length) l.push(`Respiración: ${e.respiracion.map((r: any) => `${r.fase}: ${r.accion}`).join(' | ')}`);
  if (e.enfoque) l.push(`Enfoque: ${Array.isArray(e.enfoque) ? e.enfoque.join(', ') : e.enfoque}`);
  l.push(`Características: ${e.tags.map(tag).join('; ')}`);
  if (e.movimientos?.length) l.push(`Movimientos: ${e.movimientos.join(', ')}`);
  if (e.claves?.length) l.push(`Claves técnicas: ${e.claves.join(' | ')}`);
  if (e.errores?.length) l.push(`Errores: ${e.errores.join(' | ')}`);
  if (e.variantes) l.push(`Variantes: ${JSON.stringify(e.variantes)}`);
  if (e.sustitutos?.length) l.push(`Sustitutos: ${e.sustitutos.join(', ')}`);
  if (e.biomecanica) l.push(`Biomecánica: ${JSON.stringify(e.biomecanica)}`);
  if (e.fuente) l.push(`Fuente: ${e.fuente}`);
  return l.join('\n');
}

const citar = (r: ReturnType<typeof refsDe>[number]) => `${r.autor} ${r.ano}, ${r.revista} (${r.tipo}), PMID ${r.pmid}: ${r.titulo}`;

function fichaPat(p: any): string {
  const tr = (ts: string[]) => ts.map(tag).join(', ');
  const l = [`PATOLOGÍA ${p.id} · ${p.nombre} · región ${p.region}`, `Perfil: ${p.perfil}`];
  if (p.banderas_rojas?.length) l.push(`Banderas rojas (derivar): ${p.banderas_rojas.join(' | ')}`);
  if (p.excluir?.tags?.length) l.push(`Excluir: ${tr(p.excluir.tags)}. Motivo: ${p.excluir.motivo}`);
  for (const c of p.precaucion || []) l.push(`Precaución con ${tr(c.tags)}${c.condicion ? ` (${JSON.stringify(c.condicion)})` : ''}: ${c.modificacion}`);
  if (p.limites) l.push(`Límites: ${JSON.stringify(p.limites)}`);
  if (p.sustituciones) l.push(`Sustituciones: ${Object.entries(p.sustituciones).map(([k, v]: any) => `${k} → ${v.por || v.texto || JSON.stringify(v)}`).join('; ')}`);
  if (p.priorizar?.length) l.push(`Priorizar: ${tr(p.priorizar)}`);
  if (p.progresion) l.push(`Progresión: ${p.progresion}`);
  const ev = refsDe(EVIDENCIA_PAT[p.id]);
  if (ev.length) l.push(`Evidencia (verificada en PubMed): ${ev.map(citar).join(' | ')}`);
  return l.join('\n');
}

const pares = (ps: [string, string][]) => ps.map(([a, b]) => `${a}: ${b}`).join(' | ');
const fichaEst = (x: (typeof ESTRUCTURAS)[number]) =>
  [`ESTRUCTURA ${x.id} · ${x.nombre} · ${x.tipo} · ${x.region}`, `Anatomía: ${pares(x.anatomia)}`, `Biomecánica: ${pares(x.biomecanica)}`,
    `Patología: ${pares(x.patologia)}`, `Tests: ${x.test.join(' | ')}`,
    ...(refsDe(EVIDENCIA_ART[x.id]).length ? [`Evidencia (verificada en PubMed): ${refsDe(EVIDENCIA_ART[x.id]).map(citar).join(' | ')}`] : [])].join('\n');
const fichaCad = (c: (typeof CADENAS)[number]) =>
  [`CADENA ${c.id} · ${c.nombre} · evidencia ${c.evidencia} (${c.evidenciaTexto})`, `Recorrido: ${c.recorrido.join(' → ')}`, `Función: ${c.funcion}`, `En Pilates: ${c.pilates}`].join('\n');

export function fichaPorId(id: string): string | null {
  const e = EX.find((x) => x.id === id); if (e) return fichaEj(e);
  const p = PATS.find((x) => x.id === id); if (p) return fichaPat(p);
  const s = ESTRUCTURAS.find((x) => x.id === id); if (s) return fichaEst(s);
  const c = CADENAS.find((x) => x.id === id); if (c) return fichaCad(c);
  return null;
}

export function fuentePorId(id: string): Fuente | null {
  const e = EX.find((x) => x.id === id); if (e) return { id, tipo: 'ejercicio', nombre: e.nombre };
  const p = PATS.find((x) => x.id === id); if (p) return { id, tipo: 'patologia', nombre: p.nombre };
  const s = ESTRUCTURAS.find((x) => x.id === id); if (s) return { id, tipo: 'estructura', nombre: s.nombre };
  const c = CADENAS.find((x) => x.id === id); if (c) return { id, tipo: 'cadena', nombre: c.nombre };
  return null;
}

// Veredicto del motor de reglas de la app para cada par ejercicio × patología
function veredictos(ejs: any[], pats: any[]): string[] {
  const out: string[] = [];
  for (const e of ejs) for (const p of pats) {
    const r = resolver(e, [p], { trimestre: 2 });
    if (r.excl) out.push(`${e.nombre} con ${p.nombre}: EXCLUIDO (${r.excl.motivos.join('; ')}).${r.excl.sugerencia ? ` Alternativa del motor: ${r.excl.sugerencia}.` : ''}`);
    else if (r.ok) {
      const ok = r.ok;
      out.push(`${e.nombre} con ${p.nombre}: ${ok.sustituidoDe ? `SUSTITUIDO por ${ok.nombre}` : ok.precauciones.length ? 'PERMITIDO CON PRECAUCIÓN' : 'COMPATIBLE'}.${ok.precauciones.length ? ' ' + ok.precauciones.map((x: any) => x.txt).join(' ') : ''}`);
    }
  }
  return out;
}

const CATALOGO = [
  'EJERCICIOS: ' + EX.map((e) => `${e.id}=${e.nombre} [${e.equipo}, N${e.nivel}]`).join('; '),
  'PATOLOGÍAS: ' + PATS.map((p) => `${p.id}=${p.nombre}`).join('; '),
  'ESTRUCTURAS: ' + ESTRUCTURAS.map((x) => `${x.id}=${x.nombre}`).join('; '),
  'CADENAS: ' + CADENAS.map((c) => `${c.id}=${c.nombre}`).join('; '),
].join('\n');

const MUELLES = `Muelles: F = ${FREF_DEFAULT} kgf (rojo, calibrable) × Σ(n × factor); factores ${COLORES.map((c) => `${c.nombre} ${c.factor}`).join(', ')}. Kilos orientativos: cada fabricante usa tensiones distintas.`;

const REGLAS = `Eres el tutor biomecánico de PilatesBio Studio, la herramienta de Andoni, instructor de Pilates y Gyrotonic en Estudio Pilates Barakaldo. Respondes a instructores, en español de España, con tono profesional, claro y concreto.

Reglas:
- Básate en las FICHAS y el VEREDICTO DEL MOTOR que te paso. Son la referencia de la app: si el motor excluye un ejercicio para una patología, no lo recomiendes y explica el motivo.
- Si necesitas otra ficha del CATÁLOGO, pídela con la herramienta consultar_fichas antes de responder (si está disponible). No escribas nada antes de consultar.
- Puedes completar con conocimiento general de anatomía y biomecánica, pero no inventes datos numéricos, estudios ni ejercicios que no existan. Si algo no está en la base, dilo.
- Si citas un estudio, usa solo las referencias de la línea «Evidencia» de las fichas (autor, año y PMID). Nunca cites estudios que no aparezcan ahí.
- Si la pregunta sugiere una bandera roja (pérdida de fuerza progresiva, alteración de esfínteres, dolor nocturno que no cede, sangrado en embarazo…), indica que hay que parar y derivar al médico o fisioterapeuta.
- No diagnosticas ni sustituyes la prescripción sanitaria.
- Sé breve: cada apartado de 2 a 5 frases o una lista corta. Nada de introducciones.

Formato OBLIGATORIO, exactamente con estas cabeceras y en este orden:
TITULO: <título corto>
## ANALISIS
<análisis biomecánico: músculos, palancas, fuerzas, cadenas>
## RIESGO
<riesgo clínico y qué dice el motor de reglas>
## ADAPTACION
<adaptación práctica: variante, muelles, rango, progresión, respiración (inhalar/exhalar)>
## FUENTES
<ids del catálogo que has usado, separados por comas>

${MUELLES}

CATÁLOGO (id=nombre):
${CATALOGO}`;

export function construirContexto(pregunta: string, previo = '') {
  const r = recuperar(pregunta + ' ' + previo);
  const bloques: string[] = [];
  r.ejercicios.forEach((e) => bloques.push(fichaEj(e)));
  r.patologias.forEach((p) => bloques.push(fichaPat(p)));
  r.estructuras.forEach((x) => bloques.push(fichaEst(x)));
  r.cadenas.forEach((c) => bloques.push(fichaCad(c)));
  const v = veredictos(r.ejercicios, r.patologias);
  const ids = [...r.ejercicios, ...r.patologias, ...r.estructuras, ...r.cadenas].map((x: any) => x.id as string);
  const texto = (bloques.length ? 'FICHAS RELEVANTES:\n' + bloques.join('\n\n') : 'FICHAS RELEVANTES: ninguna coincidencia directa; consulta el catálogo si hace falta.')
    + (v.length ? '\n\nVEREDICTO DEL MOTOR DE REGLAS:\n' + v.join('\n') : '');
  return { texto, ids };
}

export const instrucciones = () => REGLAS;

// ---------- Lectura progresiva de la respuesta ----------
export interface Parcial extends Respuesta { fuentes: string[] }

export function parsear(texto: string): Parcial {
  const i = texto.search(/TITULO\s*:/i);
  const t = i >= 0 ? texto.slice(i) : texto;
  const out: Parcial = { titulo: '', analisis: '', riesgo: '', adaptacion: '', fuentes: [] };
  const m = t.match(/TITULO\s*:\s*(.*)/i);
  out.titulo = m ? m[1].trim() : '';
  const partes = t.split(/^\s*#{1,3}\s*/m).slice(1);
  for (const p of partes) {
    const salto = p.indexOf('\n');
    const cab = norm(salto >= 0 ? p.slice(0, salto) : p).trim();
    const cuerpo = salto >= 0 ? p.slice(salto + 1).trim() : '';
    if (cab.startsWith('analisis')) out.analisis = cuerpo;
    else if (cab.startsWith('riesgo')) out.riesgo = cuerpo;
    else if (cab.startsWith('adaptacion')) out.adaptacion = cuerpo;
    else if (cab.startsWith('fuentes')) out.fuentes = cuerpo.split(/[,\s]+/).map((s) => s.replace(/[^\w]/g, '')).filter((s) => !!fuentePorId(s));
  }
  if (!out.titulo && !out.analisis && i < 0) out.analisis = texto.trim();
  return out;
}

export function aTexto(r: Respuesta): string {
  return `TITULO: ${r.titulo}\n## ANALISIS\n${r.analisis}\n## RIESGO\n${r.riesgo}\n## ADAPTACION\n${r.adaptacion}`;
}
