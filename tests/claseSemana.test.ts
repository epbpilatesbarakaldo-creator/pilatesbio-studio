// Clase de la semana: semanas ISO, misma clase para todos (determinista), 52-53 semanas de mat y reformer en cada nivel,
// versiones de 45 y 30 min dentro de la de 60, minutos que suman la duración y adaptación segura a cada patología.
import { PATS, exById } from '../src/data';
import { TIPOS } from '../src/data/clase';
import { efectivo, infracciones } from '../src/engine/rules';
import { patsEfectivos } from '../src/engine/session';
import { TEMAS, FASES, infoSemana, rangoSemana, semanasDelAnio, claseDeLaSemana, referencia, version, repartirMinutos } from '../src/engine/claseSemana';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };

// Calendario: 12 temas con tipo de clase existente y 4 fases
if (TEMAS.length !== 12 || TEMAS.some((t, k) => t.mes !== k + 1)) fallo('TEMAS debe tener los 12 meses en orden');
for (const t of TEMAS) if (!TIPOS.some((x) => x.id === t.tipo)) fallo('Tema con tipo de clase inexistente', t.mes, t.tipo);
if (FASES.length !== 4) fallo('FASES debe tener 4 fases');

// Semanas ISO 8601 (la semana es del año y del mes de su jueves)
const casos: [number, number, number, number, number, number, number, string][] = [
  // año, mes (0-11), día → año ISO, semana, mes del tema, índice en el mes, rango
  [2026, 11, 17, 2026, 51, 12, 2, '14–20 dic 2026'],
  [2027, 0, 1, 2026, 53, 12, 4, '28 dic–3 ene 2027'],
  [2026, 0, 1, 2026, 1, 1, 0, '29 dic–4 ene 2026'],
  [2027, 0, 4, 2027, 1, 1, 0, '4–10 ene 2027'],
  [2028, 0, 2, 2027, 52, 12, 4, '27 dic–2 ene 2028'],
  [2027, 2, 28, 2027, 12, 3, 3, '22–28 mar 2027'],
];
for (const [y, m, d, anio, semana, mes, idx, rango] of casos) {
  const i = infoSemana(new Date(y, m, d, 12));
  if (i.anio !== anio || i.semana !== semana || i.mes !== mes || i.indiceMes !== idx || rangoSemana(i) !== rango)
    fallo('Semana ISO mal', `${y}-${m + 1}-${d}`, i.anio, i.semana, i.mes, i.indiceMes, rangoSemana(i));
}
if (semanasDelAnio(2026).length !== 53 || semanasDelAnio(2027).length !== 52) fallo('2026 tiene 53 semanas ISO y 2027, 52');
const s51 = infoSemana(new Date(2026, 11, 17));
if (infoSemana(new Date(2026, 11, 24), -1).semana !== 51 || infoSemana(new Date(2026, 11, 17), 2).semana !== 53) fallo('Desplazar semanas');
if (infoSemana(new Date(2026, 11, 14, 0, 5)).semana !== 51 || infoSemana(new Date(2026, 11, 20, 23, 55)).semana !== 51) fallo('Lunes 00:05 y domingo 23:55 son de la misma semana');

// Determinista: misma semana, aparato y nivel → misma clase (para todos los monitores)
const a = claseDeLaSemana(s51, 'mat', 2, 60).items.map((x) => x.r.key).join();
const b = claseDeLaSemana(infoSemana(new Date(2026, 11, 20)), 'mat', 2, 60).items.map((x) => x.r.key).join();
if (a !== b) fallo('La clase de la semana cambia según el día o la llamada');

// Todo el año 2027 y la semana 53 de 2026, en mat y reformer, niveles 1-3
let clases = 0, solape = 0, comparadas = 0;
for (const eq of ['mat', 'reformer']) for (const nivel of [1, 2, 3]) {
  let prev: string[] = [];
  for (const w of [...semanasDelAnio(2027), infoSemana(new Date(2027, 0, 1))]) {
    const ref = referencia(w, eq, nivel);
    const ids60 = ref.map((r) => r.id);
    for (const dur of [60, 45, 30]) {
      const c = claseDeLaSemana(w, eq, nivel, dur); clases++;
      const n = { 60: 12, 45: 9, 30: 6 }[dur]!;
      const ids = c.items.map((x) => x.r.id);
      if (c.items.length !== n) fallo('Clase con', c.items.length, 'ejercicios en vez de', n, eq, nivel, dur, w.anio, w.semana);
      if (new Set(ids).size !== ids.length) fallo('Ejercicio repetido', eq, nivel, dur, w.semana);
      if (ids.some((id) => !ids60.includes(id))) fallo('La versión corta no sale de la de 60 min', eq, nivel, dur, w.semana);
      const max = Math.min(nivel, TIPOS.find((t) => t.id === w.tema.tipo)?.nivelMax ?? 3);
      for (const x of c.items) {
        if (x.r.base.equipo !== eq) fallo('Ejercicio de otro aparato', x.r.id, eq);
        if (x.r.base.nivel > max) fallo('Ejercicio por encima del nivel', x.r.id, nivel, w.tema.tipo);
        if (x.intensidad < 1 || x.intensidad > 5) fallo('Intensidad fuera de 1-5', x.r.id);
        if (x.min < 2) fallo('Menos de 2 minutos', x.r.id, dur);
        if (x.dificil?.tipo === 'ejercicio' && (x.dificil.equipo !== eq || x.dificil.nivel > nivel + 1)) fallo('Peldaño difícil fuera del programa', x.r.id, x.dificil.id);
        if (x.facil?.tipo === 'ejercicio' && (x.facil.equipo !== eq || x.facil.nivel > nivel)) fallo('Peldaño fácil fuera del programa', x.r.id, x.facil.id);
      }
      const sum = c.items.reduce((s, x) => s + x.min, 0);
      if (sum !== dur || c.items.some((x, k) => k && x.inicio !== c.items[k - 1].inicio + c.items[k - 1].min)) fallo('Los minutos no suman la duración', eq, nivel, dur, sum);
      // Sin patologías, todo pasa el motor con el tipo de clase del mes
      const pe = patsEfectivos({ equipos: [eq], nivel, duracion: dur, pats: [], ctx: { trimestre: 2 }, tipo: w.tema.tipo });
      for (const x of c.items) { const e = efectivo(exById(x.r.id), x.r.variante); if (infracciones(e.tags, e.params, pe).length) fallo('No encaja con el tema', x.r.id, w.tema.tipo); }
    }
    if (prev.length && w.semana !== 53) { solape += ids60.filter((id) => prev.includes(id)).length; comparadas++; }
    prev = ids60;
  }
}
const solapeMedio = solape / comparadas;
if (solapeMedio > 5) fallo('Poca variedad: de media se repiten', solapeMedio.toFixed(1), 'ejercicios de la semana anterior');

// Versión corta: respeta las cuotas por bloque cuando las hay
const corta = version(referencia(s51, 'mat', 2), 'general', 30);
if (corta.length !== 6) fallo('Versión de 30 min con', corta.length);

// Reparto de minutos
const m = repartirMinutos(referencia(s51, 'reformer', 2), 60);
if (m.reduce((s, x) => s + x, 0) !== 60) fallo('repartirMinutos no suma 60');

// Adaptación: cada patología, mat y reformer, varias semanas: nada excluido, sin repetir, misma longitud
let adaptadas = 0, cambios = 0, sinAlt = 0;
const muestra = semanasDelAnio(2027).filter((_, k) => k % 5 === 0);
for (const p of PATS) for (const eq of ['mat', 'reformer']) for (const w of muestra) {
  const ctx = { trimestre: 2 };
  const c = claseDeLaSemana(w, eq, 2, 45, { pats: [p], ctx }); adaptadas++;
  cambios += c.cambios; sinAlt += c.sinAlternativa.length;
  const pe = patsEfectivos({ equipos: [eq], nivel: 2, duracion: 45, pats: [p], ctx, tipo: w.tema.tipo });
  const ids = c.items.map((x) => x.r.id);
  if (new Set(ids).size !== ids.length) fallo('Adaptada con ejercicio repetido', p.id, eq, w.semana);
  if (c.items.length + c.sinAlternativa.length !== 9) fallo('Adaptada pierde ejercicios', p.id, eq, w.semana);
  for (const x of c.items) {
    const e = efectivo(exById(x.r.id), x.r.variante);
    if (infracciones(e.tags, e.params, pe).length) fallo('EXCLUIDO EN LA CLASE ADAPTADA', p.id, x.r.id, infracciones(e.tags, e.params, pe));
    if (x.r.base.equipo !== eq) fallo('Adaptada con otro aparato', p.id, x.r.id);
  }
  // Lo que ya era seguro no cambia: el grupo hace la misma clase que el resto salvo lo que el motor tiene que tocar
  const base = claseDeLaSemana(w, eq, 2, 45);
  const iguales = base.items.filter((x) => c.items.some((y) => y.r.key === x.r.key)).length;
  if (iguales + c.cambios < 9 - c.sinAlternativa.length) fallo('Cambia más de lo necesario', p.id, eq, w.semana);
}
// Varias patologías a la vez
const varias = claseDeLaSemana(s51, 'reformer', 2, 60, { pats: PATS.filter((p) => ['hernia_lumbar', 'protesis_cadera', 'osteoporosis'].includes(p.id)) });
for (const x of varias.items) { const e = efectivo(exById(x.r.id), x.r.variante); if (infracciones(e.tags, e.params, PATS.filter((p) => ['hernia_lumbar', 'protesis_cadera', 'osteoporosis'].includes(p.id))).length) fallo('Varias patologías: excluido', x.r.id); }

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log(`Clase de la semana: ${clases} clases (2 programas × 3 niveles × 53 semanas × 3 duraciones), se repiten de media ${solapeMedio.toFixed(1)} de 12 ejercicios con la semana anterior; ${adaptadas} adaptaciones (${(cambios / adaptadas).toFixed(2)} cambios de media, ${sinAlt} sin alternativa)`);
