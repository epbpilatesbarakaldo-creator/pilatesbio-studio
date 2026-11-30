// Comparador A/B por lesión: B nunca es menos seguro que A según el motor, los números son
// finitos y dentro de los rangos del simulador, y los casos clave dan el resultado esperado.
import { EX, PATS } from '../src/data';
import { paramsDe, segmentos, simular, G } from '../src/engine/biomech';
import { SIM_VARIANTE, adaptar, ajusteClase, bioDe, cambios, cargaAB, mejorEjemplo } from '../src/engine/comparar';
import { infracciones } from '../src/engine/rules';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const S = segmentos(170, 68);
const SIMS = EX.filter((e: any) => e.biomecanica?.simulador);
const pat = (id: string) => PATS.find((p: any) => p.id === id);
const ex = (id: string) => SIMS.find((e: any) => e.id === id);

// Las variantes con equivalencia en el simulador existen en el catálogo
for (const v of Object.keys(SIM_VARIANTE)) if (!SIMS.some((e: any) => (e.variantes || []).some((x: any) => x.id === v))) fallo('SIM_VARIANTE sin variante en el catálogo', v);

let pares = 0, rescatados = 0, siguen = 0, sinCambio = 0;
for (const e of SIMS) for (const p of PATS) for (const trimestre of p.id === 'embarazo' ? [1, 2, 3] : [2]) {
  pares++;
  const ad = adaptar(e, p, { trimestre });
  const c = cargaAB(e, ad, S, 7);
  if (!c || !Number.isFinite(c.delta) || c.grupos.some((g) => !Number.isFinite(g.a) || !Number.isFinite(g.b))) { fallo('NÚMEROS', e.id, p.id); continue; }
  if (ad.vB.excl.length > ad.vA.excl.length) fallo('B MENOS SEGURO', e.id, p.id, ad.vB.excl);
  for (const q of paramsDe(e)) {
    const v = ad.b.params[q.k];
    if (q.opciones ? !q.opciones.some((o) => o.v === v) : v < q.min! || v > q.max!) fallo('FUERA DE RANGO', e.id, p.id, q.k, v);
  }
  if (Object.values(ad.b.muelles).some((n) => n < 0 || n > 4)) fallo('MUELLES', e.id, p.id);
  if (ad.vA.excl.length && !ad.vB.excl.length) rescatados++;
  if (ad.vB.excl.length) { siguen++; if (!ad.sustituto && !(e.sustitutos || []).length) { /* sin sustituto en catálogo: se informa como excluido */ } }
  if (!cambios(e, ad).length && !ad.razones.length) sinCambio++;
}

// Casos clave
const caso = (eid: string, pid: string) => { const ad = adaptar(ex(eid), pat(pid), { trimestre: 2 }); return { ad, c: cargaAB(ex(eid), ad, S, 7)! }; };
{ const { ad, c } = caso('ref_footwork', 'femoropatelar');
  if (ad.b.params.flex !== 60 || ad.vB.excl.length || c.delta > -30) fallo('Footwork femoropatelar', ad.b.params, c.delta); }
{ const { ad, c } = caso('mat_hundred', 'hernia_lumbar');
  if (!ad.vA.excl.length || ad.vB.excl.length || c.delta > -40 || !ad.variante) fallo('Hundred hernia', c.delta, ad.vB.excl); }
{ const { ad } = caso('mat_roll_up', 'hernia_lumbar');
  if (!ad.vB.excl.length || !ad.sustituto) fallo('Roll Up hernia debe seguir excluido con sustituto', ad.sustituto); }
{ const { ad, c } = caso('ref_long_stretch', 'inestabilidad_escapular');
  if (ad.b.params.apoyo !== 'rodillas' || ad.vB.excl.length || c.delta >= 0) fallo('Long Stretch inestabilidad', ad.b.params, c.delta); }
{ const { ad } = caso('ref_up_stretch', 'manguito_subacromial');
  if (!ad.vB.excl.length || !ad.sustituto) fallo('Up Stretch manguito debe seguir excluido con sustituto'); }
{ const { ad } = caso('ref_footwork', 'tendinopatia_aquilea');
  if (ad.a.params.pie !== 'dedos' || ad.b.params.pie !== 'talones') fallo('Footwork aquílea: de dedos a talones'); }
{ const { ad } = caso('chair_going_up_front', 'femoropatelar');
  if (ad.b.params.flex > 60 || ad.vB.excl.length) fallo('Going Up femoropatelar', ad.b.params.flex, ad.vB.excl); }

// Modelo: con rodillas apoyadas, las manos cargan 49/64 del peso de la plancha (Suprak 2011)
{ const ls = ex('ref_long_stretch');
  const pl = simular(ls, S, 2 * 7 * G, { desp: 20, apoyo: 'pies' })!, ro = simular(ls, S, 2 * 7 * G, { desp: 20, apoyo: 'rodillas' })!;
  if (Math.abs(ro.principal.valor / pl.principal.valor - 0.49 / 0.64) > 0.001) fallo('Coeficiente rodillas'); }
// Plancha en el suelo: sin carro, mismos coeficientes; Hundred en Reformer: el muelle va en los brazos
{ const pu = ex('mat_push_up'); const a = simular(pu, S, 0, { apoyo: 'pies' })!, r = simular(pu, S, 0, { apoyo: 'rodillas' })!;
  if (Math.abs(a.principal.valor - 0.64 * 68) > 0.01 || Math.abs(r.principal.valor - 0.49 * 68) > 0.01) fallo('Push Up en el suelo', a.principal.valor, r.principal.valor);
  const { ad } = caso('mat_push_up', 'inestabilidad_escapular');
  if (ad.b.params.apoyo !== 'rodillas' || ad.vB.excl.length || ad.b.muelles.azul) fallo('Push Up inestabilidad: rodillas, sin muelles'); }
{ const h = ex('ref_hundred'); if (simular(h, S, 4 * 7 * G, { cad: 45, rod: 0, n: 2 })!.principal.valor !== simular(h, S, 0, { cad: 45, rod: 0, n: 2 })!.principal.valor) fallo('Hundred Reformer: el muelle no debe sostener las piernas'); }
// Pies apoyados: sin momento de las piernas
{ const h = ex('mat_hundred'); if (simular(h, S, 0, { cad: 45, rod: 0, n: 0 })!.principal.valor !== 0) fallo('n = 0'); }

// Ajuste para clase (Generador y Directo): nunca propone algo excluido por otra patología del grupo
{ const a1 = ajusteClase(ex('ref_footwork'), [pat('femoropatelar')], { trimestre: 2 });
  if (!a1 || a1.delta > -30 || !a1.texto.includes('Tope alto') || !a1.muelles) fallo('Ajuste Footwork femoropatelar', a1);
  if (ajusteClase(ex('ref_long_stretch'), [pat('inestabilidad_escapular'), pat('protesis_rodilla')], { trimestre: 2 })) fallo('Long Stretch en rodillas no vale con prótesis de rodilla');
  const muestra = ['hernia_lumbar', 'hernia_cervical', 'osteoporosis', 'embarazo', 'suelo_pelvico', 'manguito_subacromial', 'inestabilidad_escapular', 'choque_femoroacetabular', 'protesis_cadera', 'femoropatelar', 'protesis_rodilla', 'tendinopatia_aquilea'].map(pat);
  let ajustes = 0;
  for (const e of SIMS) for (let i = 0; i < muestra.length; i++) for (let j = i + 1; j < muestra.length; j++) {
    const ps = [muestra[i], muestra[j]], aj = ajusteClase(e, ps, { trimestre: 2 });
    if (!aj) continue; ajustes++;
    const ad = adaptar(e, pat(aj.pat), { trimestre: 2 });
    if (infracciones(ad.b.tags, bioDe(e, ad.b, ad.varId), ps).length) fallo('AJUSTE INVÁLIDO para el grupo', e.id, ps.map((p: any) => p.id));
    if (aj.delta > -5) fallo('AJUSTE sin bajar la carga', e.id, aj.delta);
  }
  console.log('ajustes en parejas de patologías', ajustes); }

const conEjemplo = PATS.filter((p: any) => mejorEjemplo(SIMS, p, { trimestre: 2 })).length;
if (conEjemplo < 35) fallo('Pocas patologías con ejemplo A/B', conEjemplo);
console.log('pares', pares, '· de excluido a permitido', rescatados, '· siguen excluidos', siguen, '· sin adaptación', sinCambio, '· patologías con ejemplo', conEjemplo, '· problemas', mal);
if (mal) process.exit(1);
