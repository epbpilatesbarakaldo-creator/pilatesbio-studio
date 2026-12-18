// Clase de la semana (Generador): la clase de mat o reformer de esta semana, igual para todos los monitores,
// con tema del mes, fase, minutos, curva de intensidad, escalera, modo directo, copia e impresión.
import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, ChevronLeft, ChevronRight, Play, Printer, Users } from 'lucide-react';
import { BLOQUES, NIVELES } from '../data';
import { Badge, BotonCopiar, Card, cx } from './ui';
import { Tarjeta } from './TarjetaEjercicio';
import { claseDesde } from '../pages/Directo';
import { ajusteClase } from '../engine/comparar';
import type { Config } from '../engine/session';
import type { Resuelto } from '../engine/rules';
import {
  MESES, TEMAS, infoSemana, rangoSemana, semanasDelAnio, claseDeLaSemana, nombrePrograma, tituloClase, textoClase,
  type ClaseSemana, type InfoSemana, type ItemSemana,
} from '../engine/claseSemana';
import type { Global } from '../App';

const SEMANA_MS = 7 * 86400000;
const AZUL = '#1f47d6';

/** Curva de intensidad: un escalón por ejercicio, ancho según sus minutos; bloques y minutos debajo */
function Curva({ items, duracion, impresa = false }: { items: ItemSemana[]; duracion: number; impresa?: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const X = (min: number) => (min / duracion) * 1000, Y = (v: number) => 100 - v * 20;
  let d = '';
  items.forEach((it, k) => { d += `${k ? 'L' : 'M'}${X(it.inicio)},${Y(it.intensidad)}L${X(it.inicio + it.min)},${Y(it.intensidad)}`; });
  const bloques: { bloque: string; desde: number; hasta: number }[] = [];
  for (const it of items) {
    const ult = bloques[bloques.length - 1];
    if (ult && ult.bloque === it.r.base.bloque) ult.hasta = it.inicio + it.min;
    else bloques.push({ bloque: it.r.base.bloque, desde: it.inicio, hasta: it.inicio + it.min });
  }
  const paso = duracion === 30 ? 10 : 15;
  const ticks = Array.from({ length: duracion / paso + 1 }, (_, k) => k * paso);
  const pct = (min: number) => `${(min / duracion) * 100}%`;
  const max = Math.max(...items.map((x) => x.intensidad)), pico = items.find((x) => x.intensidad === max);
  const resumen = items.length ? `Intensidad de la clase de 1 a 5: empieza en ${items[0].intensidad}, llega a ${max} en el minuto ${pico!.inicio} y acaba en ${items[items.length - 1].intensidad}.` : '';
  const it = sel !== null ? items[sel] : null;
  return (
    <div role="group" aria-label={`Curva de intensidad. ${resumen}`} className={cx('select-none', impresa ? 'mt-2' : '')}>
      <div className="flex">
        <div className={cx('relative w-6 shrink-0 text-[10px] text-slate-500', impresa ? 'h-16' : 'h-28')} aria-hidden>
          {[1, 3, 5].map((v) => <span key={v} className="absolute right-1.5 translate-y-1/2" style={{ bottom: `${v * 20}%` }}>{v}</span>)}
        </div>
        <div className={cx('relative min-w-0 flex-1 border-b border-slate-300', impresa ? 'h-16' : 'h-28')}>
          {[1, 3, 5].map((v) => <div key={v} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${v * 20}%` }} aria-hidden />)}
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path d={`${d}L${X(duracion)},100L0,100Z`} fill={AZUL} fillOpacity={0.1} />
            <path d={d} fill="none" stroke={AZUL} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {!impresa && items.map((x, k) => (
            <button key={k} type="button" aria-label={`${k + 1}. ${x.r.nombre}: minutos ${x.inicio} a ${x.inicio + x.min}, intensidad ${x.intensidad} de 5`}
              onMouseEnter={() => setSel(k)} onMouseLeave={() => setSel(null)} onFocus={() => setSel(k)} onBlur={() => setSel(null)} onClick={() => setSel(sel === k ? null : k)}
              className={cx('absolute inset-y-0 outline-none focus-visible:ring-2 focus-visible:ring-cobalt-500', sel === k && 'bg-cobalt-600/5')}
              style={{ left: pct(x.inicio), width: pct(x.min) }} />
          ))}
          {it && (
            <div role="status" className="pointer-events-none absolute z-10 w-max max-w-[220px] -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
              style={{ left: `min(max(${pct(it.inicio + it.min / 2)}, 110px), calc(100% - 110px))`, bottom: `calc(${it.intensidad * 20}% + 8px)` }}>
              <b>{sel! + 1}. {it.r.nombre}</b><span className="block text-slate-300">Min {it.inicio}–{it.inicio + it.min} · intensidad {it.intensidad} de 5</span>
            </div>
          )}
        </div>
      </div>
      <div className="relative ml-6 h-5 text-[11px] text-slate-600" aria-hidden>
        {bloques.map((b) => (
          <span key={b.desde} title={BLOQUES[b.bloque]} className="absolute top-0 truncate border-l border-slate-300 pl-1 leading-5" style={{ left: pct(b.desde), width: pct(b.hasta - b.desde) }}>{BLOQUES[b.bloque]}</span>
        ))}
      </div>
      <div className="relative ml-6 h-4 text-[10px] text-slate-500" aria-hidden>
        {ticks.map((t) => <span key={t} className={cx('absolute top-0 whitespace-nowrap', t === 0 ? '' : t === duracion ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: pct(t) }}>{t === duracion ? `${t} min` : t}</span>)}
      </div>
    </div>
  );
}

function Escalera({ x, fase }: { x: ItemSemana; fase: string }) {
  if (!x.facil && !x.dificil) return null;
  const caja = (on: boolean) => cx('flex gap-2 rounded-xl border p-2.5 text-sm', on ? 'border-cobalt-200 bg-cobalt-50' : 'border-slate-200');
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {x.facil && <div className={caja(fase === 'aprender')}><ArrowDown className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" /><span><b>Si cuesta:</b> {x.facil.nombre}</span></div>}
      {x.dificil && <div className={caja(fase === 'retar')}><ArrowUp className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" /><span><b>Para retar:</b> {x.dificil.nombre}</span></div>}
    </div>
  );
}

const resp = (b: any) => b.respiracion.map((f: any) => `${f.fase === 'inhala' ? 'Inhala' : 'Exhala'}: ${f.accion}`).join(' · ');

/** Hoja para imprimir: una tabla con minutos, ejercicio, dosis, respiración, claves y errores, y escalera */
function Hoja({ clase, items, nivel, patsNombre, pats, trimestre }: { clase: ClaseSemana; items: ItemSemana[]; nivel: string; patsNombre: string; pats: any[]; trimestre: number }) {
  const i = clase.info;
  return (
    <div className="hidden text-slate-900 print:block">
      <h1 className="font-display text-xl font-bold">Clase de la semana · {tituloClase(clase)}</h1>
      <p className="text-[11px]">{rangoSemana(i)} · {nivel} · <b>Tema de {MESES[i.mes - 1]}:</b> {i.tema.objetivo} · <b>Fase {i.fase.nombre.toLowerCase()}:</b> {i.fase.objetivo}</p>
      {patsNombre && <p className="text-[11px]"><b>Adaptada a:</b> {patsNombre}</p>}
      {pats.some((p) => p.banderas_rojas?.length) && <p className="text-[11px] text-red-800"><b>Banderas rojas (no entrenar y derivar):</b> {pats.filter((p) => p.banderas_rojas?.length).map((p) => `${p.nombre}: ${p.banderas_rojas.join(', ')}`).join(' · ')}</p>}
      <Curva items={items} duracion={clase.duracion} impresa />
      <table className="mt-2 w-full border-collapse text-[10px] leading-snug">
        <thead><tr className="border-b border-slate-400 text-left align-bottom">
          <th className="py-1 pr-2">Min</th><th className="py-1 pr-2">Ejercicio</th><th className="py-1 pr-2">Dosis</th><th className="py-1 pr-2">Respiración</th><th className="py-1 pr-2">Claves · errores</th><th className="py-1">Escalera</th>
        </tr></thead>
        <tbody>{items.map((x, k) => {
          const b = x.r.base, aj = pats.length ? ajusteClase(b, pats, { trimestre }) : null;
          const muelles = aj?.muelles ? Object.entries(aj.muelles).filter(([, n]) => n > 0).map(([c, n]) => `${n} ${c}`).join(' + ') + ' (ajustado)'
            : b.muelles?.length ? b.muelles.map((m: any) => `${m.n} ${m.color}`).join(' + ') : '';
          return (
            <tr key={x.r.key} className="break-inside-avoid border-b border-slate-200 align-top">
              <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{x.inicio}–{x.inicio + x.min}</td>
              <td className="py-1 pr-2"><b>{k + 1}. {x.r.nombre}</b>
                <div className="text-slate-600">{BLOQUES[b.bloque]}{muelles ? ` · Muelles: ${muelles}` : ''}</div>
                {x.r.sustituidoDe && <div>En lugar de {x.r.sustituidoDe}</div>}
                {aj && <div>Ajuste: {aj.texto}</div>}
                {x.r.precauciones.map((p, j) => <div key={j}>⚠ {p.pat}: {p.txt}</div>)}</td>
              <td className="py-1 pr-2">{b.dosis}</td>
              <td className="py-1 pr-2">{resp(b)}</td>
              <td className="py-1 pr-2">{b.claves.join(' · ')}{b.errores?.length > 0 && <div className="text-slate-600">Evita: {b.errores.join(' · ')}</div>}</td>
              <td className="py-1">{x.facil && <div>↓ {x.facil.nombre}</div>}{x.dificil && <div>↑ {x.dificil.nombre}</div>}</td>
            </tr>
          );
        })}</tbody>
      </table>
      <p className="mt-2 text-[9px] text-slate-500">PilatesBio Studio · Estudio Pilates Barakaldo. Minutos e intensidad orientativos; la escalera solo propone peldaños que el motor deja hacer al grupo.</p>
    </div>
  );
}

export default function ClaseSemanaVista({ g, setG, pats }: { g: Global; setG: (p: Partial<Global>) => void; pats: any[] }) {
  const [delta, setDelta] = useState(0);
  const hoy = useMemo(() => infoSemana(new Date()), []);
  const info = useMemo(() => infoSemana(new Date(), delta), [delta]);
  const equipo = g.claseSemanaEquipo || 'mat';
  const ctx = useMemo(() => ({ trimestre: g.trimestre }), [g.trimestre]);
  const clase = useMemo(() => claseDeLaSemana(info, equipo, g.nivel, g.duracion, { pats, ctx, extraPrior: g.extraPrior, extraEvitar: g.extraEvitar }),
    [info, equipo, g.nivel, g.duracion, pats, ctx, g.extraPrior, g.extraEvitar]);
  // «Sustituir» del monitor: solo cambia su copia de esta clase, no la de los demás
  const firma = `${info.anio}|${info.semana}|${equipo}|${g.nivel}|${g.duracion}|${g.pats.join(',')}|${g.trimestre}|${g.extraEvitar.join(',')}`;
  const [propios, setPropios] = useState<{ firma: string; m: Record<number, Resuelto> }>({ firma: '', m: {} });
  const m = propios.firma === firma ? propios.m : {};
  const items: ItemSemana[] = clase.items.map((x, k) => (m[k] ? { ...x, r: m[k] } : x));
  const cfg: Config = useMemo(() => ({ equipos: [equipo], nivel: g.nivel, duracion: g.duracion, pats, ctx, tipo: info.tema.tipo, extraPrior: g.extraPrior, extraEvitar: g.extraEvitar }),
    [equipo, g.nivel, g.duracion, pats, ctx, info.tema.tipo, g.extraPrior, g.extraEvitar]);
  const patsNombre = pats.map((p) => p.nombre).join(', ');
  const semanasMes = useMemo(() => semanasDelAnio(info.anio).filter((w) => w.mes === info.mes), [info.anio, info.mes]);
  const irA = (w: InfoSemana) => setDelta(Math.round((w.lunes - hoy.lunes) / SEMANA_MS));
  const proximas = useMemo(() => [...semanasDelAnio(hoy.anio), ...semanasDelAnio(hoy.anio + 1)]
    .filter((w) => w.anio > hoy.anio || w.mes >= hoy.mes), [hoy]);
  const directo = () => {
    const c = claseDesde(`${tituloClase(clase)} · ${NIVELES[g.nivel]}`, 'generador', g.duracion, items.map((x) => x.r), pats, g.trimestre);
    setG({ directo: { ...c, items: c.items.map((it, k) => ({ ...it, seg: items[k].min * 60 })) } });
  };
  const cuando = delta === 0 ? 'Esta semana' : delta === 1 ? 'La semana que viene' : delta === -1 ? 'La semana pasada' : delta > 0 ? `Dentro de ${delta} semanas` : `Hace ${-delta} semanas`;
  const btnNav = 'grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 hover:border-cobalt-500';
  let n = 0;

  return (
    <div className="space-y-4">
      <div className="space-y-4 print:hidden">
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setDelta(delta - 1)} aria-label="Semana anterior" className={btnNav}><ChevronLeft className="h-5 w-5" /></button>
            <div className="min-w-0 flex-1 text-center">
              <div className="font-display text-lg font-semibold">Semana {info.semana} · {rangoSemana(info)}</div>
              <div className="text-xs text-slate-500">{cuando}</div>
            </div>
            <button onClick={() => setDelta(delta + 1)} aria-label="Semana siguiente" className={btnNav}><ChevronRight className="h-5 w-5" /></button>
            {delta !== 0 && <button onClick={() => setDelta(0)} className="min-h-[44px] rounded-xl border border-slate-200 px-3 text-sm font-medium hover:border-cobalt-500">Hoy</button>}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-cobalt-50 p-3">
              <div className="text-xs font-medium uppercase tracking-wide text-cobalt-700">Tema de {MESES[info.mes - 1]}</div>
              <div className="font-display text-lg font-semibold">{info.tema.titulo}</div>
              <p className="text-sm text-slate-700">{info.tema.objetivo}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Semana {info.indiceMes + 1} del tema</div>
              <div className="font-display text-lg font-semibold">{info.fase.nombre}</div>
              <p className="text-sm text-slate-700">{info.fase.objetivo}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label={`Semanas de ${MESES[info.mes - 1]}`}>
            {semanasMes.map((w) => (
              <button key={w.semana} onClick={() => irA(w)} aria-pressed={w.semana === info.semana}
                className={cx('min-h-[36px] rounded-full border px-3 text-xs font-medium', w.semana === info.semana ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-700 hover:border-cobalt-500')}>
                S{w.semana} · {w.fase.nombre}</button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge tono="azul">{nombrePrograma(equipo)}</Badge><Badge>{g.duracion} min</Badge><Badge>{NIVELES[g.nivel]}</Badge>
            <Badge tono="verde"><Users className="h-3 w-3" />Misma clase para todos los monitores</Badge>
          </div>
          {(pats.length > 0 || g.extraEvitar.length > 0) && (
            <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
              <b>Adaptada{patsNombre ? ` a ${patsNombre}` : ' a la valoración'}:</b> {clase.cambios ? `el motor cambia ${clase.cambios} ${clase.cambios === 1 ? 'ejercicio' : 'ejercicios'}` : 'no hace falta cambiar nada'}; lo demás es la clase de todos.
              {clase.sinAlternativa.length > 0 && <> Sin alternativa segura en {nombrePrograma(equipo)}: {clase.sinAlternativa.join(', ')}.</>}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="#directo" onClick={directo} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 font-medium text-white hover:bg-emerald-700"><Play className="h-4 w-4" />Dar en directo</a>
            <button onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700"><Printer className="h-4 w-4" />Imprimir</button>
            <BotonCopiar texto={() => textoClase({ ...clase, items }, NIVELES[g.nivel], patsNombre)} label="Copiar clase" className="min-h-[44px]" />
          </div>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">Curva de intensidad</h2>
            <span className="text-xs text-slate-500">Orientativa, de 1 a 5: bloque, nivel y exigencia de cada ejercicio</span>
          </div>
          <Curva items={items} duracion={g.duracion} />
        </Card>

        {items.map((x, k) => {
          const nuevoBloque = !k || items[k - 1].r.base.bloque !== x.r.base.bloque;
          const fin = items.slice(k).findIndex((y, j) => j > 0 && y.r.base.bloque !== x.r.base.bloque);
          const ultimo = items[fin < 0 ? items.length - 1 : k + fin - 1];
          n++;
          return (
            <React.Fragment key={`${k}-${x.r.key}`}>
              {nuevoBloque && <h2 className="flex items-baseline justify-between gap-2 border-b-2 border-slate-900 pb-1 pt-2 font-display text-lg font-semibold">{BLOQUES[x.r.base.bloque]}
                <span className="text-sm font-normal text-slate-500">min {x.inicio}–{ultimo.inicio + ultimo.min}</span></h2>}
              <Tarjeta r={x.r} n={n} cfg={cfg} sesion={items.map((y) => y.r)} tiempo={`min ${x.inicio}–${x.inicio + x.min}`}
                onCambiar={(nuevo) => setPropios({ firma, m: { ...m, [k]: nuevo } })} onFicha={(id) => setG({ exFicha: id })}
                onAB={(exId, patId) => setG({ simEx: exId, simPat: patId, simModo: 'ab' })} extra={<Escalera x={x} fase={info.fase.id} />} />
            </React.Fragment>
          );
        })}

        <details className="rounded-2xl border border-slate-200 bg-white p-4">
          <summary className="flex min-h-[32px] cursor-pointer items-center gap-2 font-semibold"><CalendarDays className="h-4 w-4 text-cobalt-600" />El año en 12 temas</summary>
          <p className="mt-2 text-sm text-slate-600">Cada mes tiene un tema y cada semana una fase: aprender, consolidar, retar e integrar. La clase de cada semana sale igual para todos los monitores del mismo programa y nivel.</p>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {TEMAS.map((t) => {
              // La próxima vez que toca ese tema (el mes actual cuenta desde su primera semana)
              const w = proximas.find((x) => x.mes === t.mes);
              return (
                <li key={t.mes}>
                  <button onClick={() => w && irA(w)} className={cx('h-full w-full rounded-xl border p-3 text-left hover:border-cobalt-500', t.mes === info.mes ? 'border-cobalt-500 bg-cobalt-50' : 'border-slate-200')}>
                    <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">{MESES[t.mes - 1]}</span>
                    <span className="block font-semibold">{t.titulo}</span>
                    <span className="block text-xs text-slate-600">{t.objetivo}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </details>
      </div>

      <Hoja clase={clase} items={items} nivel={NIVELES[g.nivel]} patsNombre={patsNombre} pats={pats} trimestre={g.trimestre} />
    </div>
  );
}
