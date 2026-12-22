import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Search, Ban, Sparkles, ClipboardList, Play } from 'lucide-react';
import { EQUIPOS, NIVELES, PATS } from '../data';
import MapaCarga from '../components/MapaCarga';
import { TIPOS, DIAS } from '../data/clase';
import { TAGS } from '../data';
import { generar, planSemanal, ordenar, posDe, POS_LABEL, Sesion, Config } from '../engine/session';
import { Resuelto } from '../engine/rules';
import { claseDesde } from './Directo';
import { Badge, BotonCopiar, Card, Etiqueta, Segmentado, Titulo, cx } from '../components/ui';
import { Tarjeta, ficha } from '../components/TarjetaEjercicio';
import ClaseSemanaVista from '../components/ClaseSemana';
import { PROGRAMAS } from '../engine/claseSemana';
import { DireccionesPat } from '../components/Sahrmann';
import { BotonFichas } from '../components/FichaSala';
import type { Global } from '../App';

const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];
const normP = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Generador({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const pats = useMemo(() => PATS.filter((p) => g.pats.includes(p.id)), [g.pats]);
  const cfg: Config = useMemo(() => ({ equipos: g.equipos, nivel: g.nivel, duracion: g.duracion, pats, ctx: { trimestre: g.trimestre }, tipo: g.tipoClase, extraPrior: g.extraPrior, extraEvitar: g.extraEvitar }), [g.equipos, g.nivel, g.duracion, pats, g.trimestre, g.tipoClase, g.extraPrior, g.extraEvitar]);
  const [semilla, setSemilla] = useState(0);
  const semana = g.modoGen === 'semana', anual = g.modoGen === 'anual';
  const plan = useMemo(() => semana && g.equipos.length ? planSemanal(cfg, DIAS.filter((d) => g.diasSemana[d]).map((d) => ({ dia: d, tipo: g.diasSemana[d] }))) : [], [cfg, semana, g.diasSemana, semilla]);
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [qPat, setQPat] = useState('');
  // Memoria de las últimas clases: penaliza lo ya usado para que cada clase nueva rote el repertorio
  const crear = () => {
    if (!g.equipos.length) { setSesion(null); setSemilla((x) => x + 1); return; }
    const s = generar({ ...cfg, penalizar: new Set(g.recientes || []) });
    setSesion(s); setSemilla((x) => x + 1);
    setG({ recientes: [...s.items.map((i) => i.id), ...(g.recientes || []).filter((id) => !s.items.some((i) => i.id === id))].slice(0, 36) });
  };
  useEffect(() => { if (!anual) crear(); }, [cfg, anual]);

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const grupos = useMemo(() => {
    const m = new Map<number, Resuelto[]>();
    (sesion?.items || []).forEach((r) => m.set(posDe(r), [...(m.get(posDe(r)) || []), r]));
    return [...m.entries()];
  }, [sesion]);
  const texto = () => `CLASE ${g.duracion} MIN · ${NIVELES[g.nivel]} · ${pats.map((p) => p.nombre).join(', ') || 'sin patologías'}\n\n` + (sesion?.items || []).map((r, i) => `${i + 1}. ${ficha(r)}`).join('\n\n');
  let n = 0;

  return (
    <div>
      <div className="print:hidden">
        <Titulo icon={ClipboardList} sub={anual ? 'La clase de mat o de reformer de esta semana, igual para todos los monitores: tema del mes, minutos, curva de intensidad y escalera. El motor la adapta a las patologías del grupo.' : 'Elige aparatos, nivel, duración, tipo de clase y patologías. El motor excluye, sustituye y avisa de precauciones, ordena por posición corporal y calcula el mapa de carga.'}>Generador de clases</Titulo>
        <div className="mb-4 flex rounded-xl bg-slate-100 p-1 sm:w-fit">
          {[['sesion', 'Una sesión'], ['semana', 'Plan semanal'], ['anual', 'Clase de la semana']].map(([k, l]) => <button key={k} onClick={() => setG({ modoGen: k })} aria-pressed={g.modoGen === k} className={cx('min-h-[40px] flex-1 rounded-lg px-2 py-1 text-sm font-medium leading-tight sm:px-5', g.modoGen === k ? 'bg-white shadow' : 'text-slate-600')}>{l}</button>)}
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] print:block">
        <Card className="h-fit print:hidden lg:sticky lg:top-4">
          {anual ? (<>
            <Etiqueta>Programa</Etiqueta>
            <div className="mb-4"><Segmentado label="Programa" valor={g.claseSemanaEquipo || 'mat'} onChange={(v) => setG({ claseSemanaEquipo: v })} opciones={PROGRAMAS.map((p) => ({ v: p.id, l: p.nombre }))} /></div>
          </>) : (<>
          <Etiqueta>Aparatos</Etiqueta>
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.entries(EQUIPOS).map(([k, l]) => (
              <button key={k} aria-pressed={g.equipos.includes(k)} onClick={() => setG({ equipos: toggle(g.equipos, k) })}
                className={cx('min-h-[40px] rounded-full border px-4 text-sm font-medium', g.equipos.includes(k) ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-700')}>{l}</button>
            ))}
          </div>
          </>)}
          <Etiqueta>Nivel del alumno</Etiqueta>
          <div className="mb-4"><Segmentado label="Nivel" valor={g.nivel} onChange={(v) => setG({ nivel: v })} opciones={[1, 2, 3].map((v) => ({ v, l: NIVELES[v] }))} /></div>
          <Etiqueta>Duración</Etiqueta>
          <div className="mb-4"><Segmentado label="Duración" valor={g.duracion} onChange={(v) => setG({ duracion: v })} opciones={[30, 45, 60].map((v) => ({ v, l: `${v} min` }))} /></div>
          {anual ? null : !semana ? (<>
            <label htmlFor="tipo" className="mb-2 block text-sm font-medium text-slate-500">Tipo de clase</label>
            <select id="tipo" value={g.tipoClase} onChange={(e) => setG({ tipoClase: e.target.value })} className="mb-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
              {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select>
            <p className="mb-4 text-xs text-slate-500">{TIPOS.find((t) => t.id === g.tipoClase)?.desc}{g.tipoClase === 'sculpt' && <> <a href="#plan" onClick={() => setG({ planModo: 'reto' })} className="font-medium text-cobalt-600 hover:underline">Para 7 clases que progresan, monta el Reto Sculpt.</a></>}</p>
          </>) : (<>
            <Etiqueta>Días y tipo de clase</Etiqueta>
            <div className="mb-4 space-y-1.5">{DIAS.map((d) => (
              <div key={d} className="flex items-center gap-2">
                <label className="flex min-h-[40px] w-28 shrink-0 items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-cobalt-600" checked={!!g.diasSemana[d]} onChange={(e) => setG({ diasSemana: { ...g.diasSemana, [d]: e.target.checked ? 'general' : '' } })} />{d}</label>
                <select aria-label={`Tipo de clase del ${d}`} disabled={!g.diasSemana[d]} value={g.diasSemana[d] || 'general'} onChange={(e) => setG({ diasSemana: { ...g.diasSemana, [d]: e.target.value } })} className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-sm disabled:opacity-40">
                  {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select>
              </div>
            ))}</div>
          </>)}
          <Etiqueta>Patologías y poblaciones ({PATS.length})</Etiqueta>
          {g.pats.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">{pats.map((p) => (
              <button key={p.id} onClick={() => setG({ pats: toggle(g.pats, p.id) })} className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-cobalt-600 px-3 text-xs font-medium text-white" aria-label={`Quitar ${p.nombre}`}>{p.nombre} ×</button>
            ))}</div>
          )}
          <label className="relative mb-2 block"><span className="sr-only">Buscar patología</span>
            <Search className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
            <input value={qPat} onChange={(e) => setQPat(e.target.value)} placeholder="Buscar patología" className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-10 pr-3 text-base" />
          </label>
          <div className="max-h-[340px] space-y-1 overflow-y-auto">
            {REGIONES.map((reg) => {
              const ps = PATS.filter((p) => p.region === reg && (!qPat || normP(p.nombre + ' ' + (p.alias || []).join(' ')).includes(normP(qPat))));
              if (!ps.length) return null;
              return (
                <details key={reg} open={!!qPat || ps.some((p) => g.pats.includes(p.id))} className="rounded-lg border border-slate-100">
                  <summary className="flex min-h-[40px] cursor-pointer items-center justify-between px-2 text-sm font-semibold">{reg}<span className="text-xs font-normal text-slate-500">{ps.length}</span></summary>
                  {ps.map((p) => (
                    <label key={p.id} className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-slate-50">
                      <input type="checkbox" className="h-5 w-5 accent-cobalt-600" checked={g.pats.includes(p.id)} onChange={() => setG({ pats: toggle(g.pats, p.id) })} />
                      <span className="text-sm">{p.nombre}</span>
                    </label>
                  ))}
                </details>
              );
            })}
          </div>
          {g.pats.includes('embarazo') && (
            <div className="mt-3"><Etiqueta>Trimestre</Etiqueta><Segmentado label="Trimestre" valor={g.trimestre} onChange={(v) => setG({ trimestre: v })} opciones={[1, 2, 3].map((v) => ({ v, l: `${v}.º` }))} /></div>
          )}
          {!anual && <button onClick={crear} className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cobalt-600 font-medium text-white hover:bg-cobalt-700"><Sparkles className="h-5 w-5" />{semana ? 'Generar otro plan' : 'Generar otra clase'}</button>}
        </Card>

        <div className="min-w-0 space-y-4">
          <div className={cx('space-y-4', anual && 'print:hidden')}>
          {pats.some((p) => p.banderas_rojas?.length) && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <div className="mb-1 flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Banderas rojas: si aparecen, no entrenar y derivar</div>
              <ul className="list-disc pl-5">{pats.map((p) => <li key={p.id}><b>{p.nombre}:</b> {p.banderas_rojas.join(', ')}</li>)}</ul>
            </div>
          )}
          <DireccionesPat patIds={g.pats} />
          {pats.length > 0 && <BotonFichas ids={pats.map((p) => p.id)} label={pats.length === 1 ? 'Imprimir su ficha de sala' : `Imprimir sus ${pats.length} fichas de sala`} />}
          {(g.extraPrior.length > 0 || g.extraEvitar.length > 0) && (
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-cobalt-100 bg-cobalt-50 p-4 text-sm">
              <div><b>Valoración aplicada{g.valoracionNombre ? `: ${g.valoracionNombre}` : ''}.</b>
                {g.extraPrior.length > 0 && <div>Prioriza: {g.extraPrior.map((t) => TAGS[t]?.toLowerCase()).join(', ')}</div>}
                {g.extraEvitar.length > 0 && <div>Evita: {g.extraEvitar.map((t) => TAGS[t]?.toLowerCase()).join(', ')}</div>}</div>
              <button onClick={() => setG({ extraPrior: [], extraEvitar: [], valoracionNombre: '' })} className="min-h-[36px] rounded-lg border border-cobalt-200 bg-white px-3 text-sm">Quitar</button>
            </div>
          )}
          </div>
          {anual && <ClaseSemanaVista g={g} setG={setG} pats={pats} />}
          {!anual && !g.equipos.length && <Card><p className="text-slate-600">Selecciona al menos un aparato.</p></Card>}
          {semana && plan.length > 0 && (<>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600"><b className="text-slate-900">{plan.length} sesiones</b> · los ejercicios se reparten para no repetir</p>
              <BotonCopiar label="Copiar plan semanal" texto={() => plan.map((d) => `${d.dia.toUpperCase()} · ${TIPOS.find((t) => t.id === d.tipo)?.nombre}\n` + d.sesion.items.map((r, i) => `${i + 1}. ${r.nombre} (${EQUIPOS[r.base.equipo]}) — ${r.base.dosis}`).join('\n')).join('\n\n')} />
            </div>
            <div className="grid gap-4 xl:grid-cols-2">{plan.map((d) => (
              <Card key={d.dia}>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-lg font-semibold">{d.dia}</h2><span className="flex items-center gap-2"><Badge tono="azul">{TIPOS.find((t) => t.id === d.tipo)?.nombre}</Badge>
                  <a href="#directo" aria-label={`Dar la clase del ${d.dia} en directo`} onClick={() => setG({ directo: claseDesde(`${d.dia} · ${TIPOS.find((t) => t.id === d.tipo)?.nombre}`, 'generador', g.duracion, d.sesion.items, pats, g.trimestre) })} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-medium text-white hover:bg-emerald-700"><Play className="h-3.5 w-3.5" />Directo</a></span></div>
                <ol className="space-y-1">{d.sesion.items.map((r, i) => (
                  <li key={r.key} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0"><span className="mr-1 text-slate-400">{i + 1}.</span>{r.nombre}{r.precauciones.length > 0 && <span className="ml-1 text-amber-600">⚠</span>}</span>
                    <a href="#biomecanica" onClick={() => setG({ exFicha: r.id })} className="shrink-0 text-xs text-cobalt-600">{EQUIPOS[r.base.equipo]}</a></li>
                ))}</ol>
              </Card>
            ))}</div>
            <MapaCarga items={plan.flatMap((d) => d.sesion.items)} titulo="Mapa de carga de la semana" />
          </>)}
          {semana && !plan.length && g.equipos.length > 0 && <Card><p className="text-slate-600">Marca al menos un día.</p></Card>}
          {!semana && !anual && sesion && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600"><b className="text-slate-900">{sesion.items.length} ejercicios</b> de {sesion.disponibles} compatibles · {sesion.excluidos.length} excluidos</p>
                <div className="flex flex-wrap gap-2">
                  <BotonCopiar texto={texto} label="Copiar clase completa" />
                  <a href="#directo" onClick={() => setG({ directo: claseDesde(`Clase ${g.duracion} min · ${NIVELES[g.nivel]}${pats.length ? ' · ' + pats.map((p) => p.nombre).join(', ') : ''}`, 'generador', g.duracion, grupos.flatMap(([, it]) => it), pats, g.trimestre) })}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white hover:bg-emerald-700"><Play className="h-4 w-4" />Dar en directo</a>
                </div>
              </div>
              {grupos.map(([pos, items]) => (
                <section key={pos} className="space-y-3">
                  <h2 className="border-b-2 border-slate-900 pb-1 font-display text-lg font-semibold">{POS_LABEL[pos] || 'Otras'}</h2>
                  {items.map((r) => { n++; const idx = n; return (
                    <Tarjeta key={r.key} r={r} n={idx} cfg={cfg} sesion={sesion.items}
                      onCambiar={(nuevo) => setSesion({ ...sesion, items: ordenar(sesion.items.map((x) => (x.key === r.key ? nuevo : x))) })} onFicha={(id) => setG({ exFicha: id })} onAB={(exId, patId) => setG({ simEx: exId, simPat: patId, simModo: 'ab' })} />
                  ); })}
                </section>
              ))}
              {sesion.excluidos.length > 0 && (
                <details className="rounded-2xl border border-slate-200 bg-white p-4">
                  <summary className="flex min-h-[32px] cursor-pointer items-center gap-2 font-semibold"><Ban className="h-4 w-4 text-red-600" />Excluidos por criterio clínico ({sesion.excluidos.length})</summary>
                  <ul className="mt-3 space-y-3">{sesion.excluidos.map((e) => (
                    <li key={e.ex.id} className="text-sm"><b>{e.ex.nombre}</b> <Badge tono="rojo">Excluido</Badge>
                      <div className="text-slate-600">{e.motivos.join(' · ')}</div>
                      {e.sugerencia && <div className="text-cobalt-700">Alternativa: {e.sugerencia}</div>}</li>
                  ))}</ul>
                </details>
              )}
              <MapaCarga items={sesion.items} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
