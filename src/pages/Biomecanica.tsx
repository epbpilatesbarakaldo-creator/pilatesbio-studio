import React, { useMemo, useState } from 'react';
import { Activity, ArrowDown, ArrowUp, Microscope, Search, GraduationCap, Target, SlidersHorizontal, Calculator, PlayCircle, Youtube, Link2 } from 'lucide-react';
import { BLOQUES, COLORES, EQUIPOS, EX, NIVELES, PATS, exById } from '../data';
import { fases, planos, contraindicaciones, FISICA } from '../engine/fichas';
import { aptoPeldano, equivalentes, escaleraDe } from '../engine/escaleras';
import { FASES } from '../engine/escapes';
import { Badge, Card, Titulo, cx } from '../components/ui';
import { cadenasDe } from '../data/cadenas';
import { ensenarDe, fundamentosDe, fundById } from '../engine/ensenar';
import { modificaciones } from '../engine/modificar';
import { PorQueMuelle } from '../components/Historia';
import { MediaEjercicio } from '../components/Media';
import type { Global } from '../App';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const PEST = ['Cómo enseñarlo', 'Modificar', 'Fases', 'Planos y ejes', 'Aparato', 'Técnica', 'Contraindicaciones', 'Progresión', 'Equivalencias'];
const TONO_C: Record<string, string> = { 'Concéntrica': 'azul', 'Excéntrica': 'ambar', 'Isométrica': 'gris' };
const POS: Record<string, string> = { supino: 'Supino', prono: 'Prono', decubito_lateral: 'Decúbito lateral', sentado: 'Sedestación', sentado_sacro: 'Sentado sobre el sacro',
  cuadrupedia: 'Cuadrupedia', arrodillado: 'De rodillas', plancha: 'Plancha', de_pie: 'Bipedestación', de_pie_unipodal: 'Bipedestación unipodal',
  de_pie_manos_en_barra: 'De pie con manos en la barra', prono_long_box: 'Prono en long box', prono_sobre_asiento: 'Prono sobre el asiento' };

export default function Biomecanica({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [q, setQ] = useState('');
  const [eq, setEq] = useState('todos');
  const [tab, setTab] = useState(0);
  const [editVid, setEditVid] = useState(false);
  const [vid, setVid] = useState('');
  const ex = exById(g.exFicha) || EX[0];
  const lista = EX.filter((e) => (eq === 'todos' || e.equipo === eq) && (!q || norm(e.nombre + ' ' + e.enfoque.join(' ')).includes(norm(q))));
  const ci = useMemo(() => contraindicaciones(ex), [ex]);
  const esc = useMemo(() => escaleraDe(ex), [ex]);
  const eqv = useMemo(() => equivalentes(ex), [ex]);
  const pats = PATS.filter((p) => g.pats.includes(p.id));
  const abrir = (id: string) => { setG({ exFicha: id }); setTimeout(() => { if (window.innerWidth < 1024) document.getElementById('ficha')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
  const hex = (c: string) => COLORES.find((x) => x.id === c)?.hex;

  return (
    <div>
      <Titulo icon={Microscope} sub={`Análisis de cada ejercicio por fases: tipo de contracción, planos y ejes, física del aparato, técnica, contraindicaciones en las ${PATS.length} patologías, cómo enseñarlo, modificaciones por variables, progresiones y equivalencias entre aparatos.`}>Biomecánica del ejercicio</Titulo>
      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit">
          <label className="relative mb-3 block"><span className="sr-only">Buscar ejercicio</span>
            <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ejercicio o músculo" className="min-h-[44px] w-full rounded-xl border border-slate-200 pl-10 pr-3 text-base" />
          </label>
          <select aria-label="Aparato" value={eq} onChange={(e) => setEq(e.target.value)} className="mb-3 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
            <option value="todos">Todos los aparatos ({EX.length})</option>
            {Object.entries(EQUIPOS).map(([k, l]) => <option key={k} value={k}>{l} ({EX.filter((e) => e.equipo === k).length})</option>)}
          </select>
          <div className="max-h-[60vh] space-y-1 overflow-y-auto">
            {lista.map((e) => (
              <button key={e.id} onClick={() => abrir(e.id)} aria-pressed={e.id === ex.id}
                className={cx('flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-sm', e.id === ex.id ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>
                <span className="min-w-0">{e.nombre}</span><span className="shrink-0 text-xs text-slate-500">{EQUIPOS[e.equipo]}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 scroll-mt-4">
          <h2 id="ficha" className="scroll-mt-4 font-display text-2xl font-bold">{ex.nombre}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tono="azul">{EQUIPOS[ex.equipo]}</Badge><Badge>{NIVELES[ex.nivel]}</Badge><Badge>{BLOQUES[ex.bloque]}</Badge><Badge>{POS[ex.posicion] || ex.posicion}</Badge>
            {ex.muelles && ex.muelles.map((m: any, i: number) => <Badge key={i}><span className="h-2.5 w-2.5 rounded-full" style={{ background: hex(m.color) }} />{m.n} {m.color}</Badge>)}
            {ex.fuente && <Badge tono={/EPB/.test(ex.fuente) ? 'verde' : 'gris'}>{/EPB/.test(ex.fuente) ? 'Manual del estudio' : ex.fuente}</Badge>}
          </div>
          <p className="mt-2 text-sm text-slate-600"><b>Dosis:</b> {ex.dosis} · <b>Enfoque:</b> {ex.enfoque.join(', ')}</p>
          <MediaEjercicio id={ex.id} nombre={ex.nombre} className="mt-3 max-w-[220px]" />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {g.videos?.[ex.id] && /^https:\/\//.test(g.videos[ex.id]) && <a href={g.videos[ex.id]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white hover:bg-emerald-700"><PlayCircle className="h-4 w-4" />Tu vídeo</a>}
            <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`pilates ${ex.nombre.split(' (')[0]} ${ex.equipo === 'mat' ? 'mat' : EQUIPOS[ex.equipo]} técnica`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium hover:border-cobalt-500"><Youtube className="h-4 w-4 text-red-600" />Buscar vídeos</a>
            <button onClick={() => { setVid(g.videos?.[ex.id] || ''); setEditVid(true); }} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm text-slate-600 hover:text-cobalt-700"><Link2 className="h-4 w-4" />{g.videos?.[ex.id] ? 'Cambiar mi vídeo' : 'Añadir mi vídeo'}</button>
          </div>
          {editVid && <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const u = vid.trim(); const v = { ...(g.videos || {}) }; if (/^https:\/\//.test(u)) v[ex.id] = u; else delete v[ex.id]; setG({ videos: v }); setEditVid(false); }}>
            <label htmlFor="mi-video" className="sr-only">Enlace de tu vídeo</label>
            <input id="mi-video" value={vid} onChange={(e) => setVid(e.target.value)} placeholder="https://… (YouTube, Drive, Instagram). Vacío para quitarlo" className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-base" />
            <button type="submit" className="min-h-[44px] rounded-xl bg-cobalt-600 px-4 font-medium text-white">Guardar</button>
            <button type="button" onClick={() => setEditVid(false)} className="min-h-[44px] rounded-xl px-3 text-slate-600">Cancelar</button>
          </form>}
          {ex.biomecanica?.simulador && (
            <span className="flex flex-wrap gap-x-4"><a href="#simulador" onClick={() => setG({ simEx: ex.id, simModo: 'uno' })} className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-cobalt-600"><Activity className="h-4 w-4" />Abrir en el simulador de fuerzas</a>
              <a href="#simulador" onClick={() => setG({ simEx: ex.id, simModo: 'ab' })} className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-cobalt-600"><Activity className="h-4 w-4" />Comparar A/B por lesión</a></span>
          )}
          <div role="tablist" className="my-4 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {PEST.map((t, i) => <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={cx('min-h-[38px] flex-none rounded-lg px-3 text-sm font-medium', tab === i ? 'bg-white shadow' : 'text-slate-600')}>{t}</button>)}
          </div>

          {tab === 0 && (() => { const en = ensenarDe(ex.id); const fs = fundamentosDe(ex); return (
            <div className="space-y-4">
              <div className="rounded-xl bg-cobalt-50 p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-cobalt-800"><GraduationCap className="h-4 w-4" />Antes, el alumno debe dominar</div>
                <div className="flex flex-wrap gap-1.5">{fs.map((id) => <a key={id} href="#ensenar" onClick={() => setG({ fundSel: id })} className="min-h-[34px] rounded-full bg-white px-3 py-1.5 text-sm font-medium text-cobalt-700 shadow-sm hover:bg-cobalt-100">{fundById(id)?.corto}</a>)}</div>
              </div>
              {en && <>
                <div><h3 className="mb-2 font-semibold">Pasos para enseñarlo</h3>
                  <ol className="space-y-2">{en.pasos.map((p, i) => <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span><span className="pt-0.5 text-sm">{p}</span></li>)}</ol></div>
                <blockquote className="rounded-xl border-l-4 border-cobalt-500 bg-slate-50 p-3"><div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Indicación clave</div><p className="mt-0.5 text-lg font-medium">«{en.cue}»</p></blockquote>
                <div><h3 className="mb-2 font-semibold">Si ves… corrige…</h3>
                  <ul className="space-y-2">{en.errores.map((e, i) => <li key={i} className="grid gap-1 rounded-xl border border-slate-100 p-3 sm:grid-cols-2 sm:gap-4"><p className="text-sm text-red-800"><b>Ves:</b> {e.error}</p><p className="text-sm text-emerald-800"><b>Corrige:</b> {e.corregir}</p></li>)}</ul></div>
                <p className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><Target className="mt-0.5 h-4 w-4 shrink-0" /><span><b>Lo domina cuando:</b> {en.senal}</span></p>
              </>}
            </div>); })()}
          {tab === 1 && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">Antes de cambiar de ejercicio, ajusta una variable. Cada fila explica qué cambia en la carga; cuando el modelo lo permite, lo cuantifica.</p>
              <PorQueMuelle ex={ex} />
              {modificaciones(ex).map((m, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-3">
                  <div className="mb-2 flex items-center gap-2 font-semibold"><SlidersHorizontal className="h-4 w-4 text-cobalt-600" />{m.variable}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg bg-emerald-50 p-2.5 text-sm"><div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-emerald-700"><ArrowDown className="h-3.5 w-3.5" />Más fácil</div>{m.facil}</div>
                    <div className="rounded-lg bg-amber-50 p-2.5 text-sm"><div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-amber-700"><ArrowUp className="h-3.5 w-3.5" />Más difícil</div>{m.dificil}</div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{m.porque}</p>
                  {m.dato && <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-cobalt-800"><Calculator className="mt-0.5 h-4 w-4 shrink-0" /><span>{m.dato} <span className="font-normal text-slate-500">(modelo de la app)</span></span></p>}
                  {!!m.sirvePara?.length && <p className="mt-1.5 text-xs text-slate-600"><b>Con la versión fácil deja de estar excluido en:</b> {m.sirvePara.join(', ')}. Revisa sus precauciones.</p>}
                </div>
              ))}
            </div>
          )}
          {tab === 2 && (
            <ol className="space-y-3">
              {fases(ex).map((f, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-slate-50 p-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span>
                  <div><div className="flex flex-wrap items-center gap-2"><b className={f.fase === 'Inhala' ? 'text-cobalt-600' : 'text-emerald-700'}>{f.fase}</b><Badge tono={TONO_C[f.tipo]}>{f.tipo}</Badge></div>
                    <p className="text-sm">{f.accion}</p><p className="text-xs text-slate-500">Músculos: {f.musculos}</p></div>
                </li>
              ))}
              <p className="text-xs text-slate-500">El tipo de contracción se deduce de la acción de cada fase; revísalo en los ejercicios con asistencia del muelle.</p>
            </ol>
          )}
          {tab === 3 && (
            <div className="scroll"><table className="stack"><thead><tr className="text-left text-slate-500"><th className="py-2 pr-3">Movimiento</th><th className="pr-3">Articulación</th><th className="pr-3">Plano</th><th>Eje</th></tr></thead>
              <tbody>{planos(ex).map((m) => <tr key={m.c} className="border-t border-slate-100"><td className="py-2 pr-3 font-medium">{m.n}</td><td className="pr-3">{m.art}</td><td className="pr-3">{m.plano}</td><td>{m.eje}</td></tr>)}</tbody></table></div>
          )}
          {tab === 3 && (
            <div className="mt-4"><h3 className="mb-2 text-sm font-semibold">Cadenas miofasciales implicadas</h3>
              <div className="flex flex-wrap gap-1.5">{cadenasDe(ex).map((c) => <a key={c.id} href="#anatomia" onClick={() => setG({ cadenaSel: c.id, atlasModo: 'cadenas' })} className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs hover:border-cobalt-500"><span className="h-2.5 w-2.5 rounded-full" style={{ background: '#' + c.color.toString(16).padStart(6, '0') }} />{c.nombre}<span className="text-slate-400">· {c.evidencia.toLowerCase()}</span></a>)}</div>
              <p className="mt-1 text-xs text-slate-500">Estimación por movimientos. El enlace abre la cadena en el atlas (pestaña Cadenas).</p></div>
          )}
          {tab === 4 && (
            <div className="rounded-xl bg-slate-900 p-4 text-slate-100"><div className="mb-1 font-semibold">{FISICA[ex.fisica]?.t}</div><p className="text-sm text-slate-300">{FISICA[ex.fisica]?.texto}</p>
              {ex.biomecanica?.simulador && <p className="mt-2 text-sm text-cobalt-100">Este ejercicio tiene cálculo de fuerzas en el simulador.</p>}</div>
          )}
          {tab === 5 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div><h3 className="mb-2 font-semibold">Claves técnicas</h3><ul className="list-disc space-y-1 pl-5 text-sm">{ex.claves.map((c: string) => <li key={c}>{c}</li>)}</ul></div>
              <div><h3 className="mb-2 font-semibold">Compensaciones típicas</h3><ul className="list-disc space-y-1 pl-5 text-sm">{ex.errores.length ? ex.errores.map((c: string) => <li key={c}>{c}</li>) : <li>Sin datos todavía</li>}</ul></div>
            </div>
          )}
          {tab === 6 && (
            <div className="space-y-4">
              <section><h3 className="mb-2 font-semibold text-red-700">Excluido en {ci.excl.length} patologías</h3>
                <ul className="space-y-1 text-sm">{ci.excl.map(({ p, motivo }) => <li key={p.id}><b>{p.nombre}</b> <span className="text-slate-500">· {motivo}</span></li>)}</ul></section>
              <section><h3 className="mb-2 font-semibold text-cobalt-700">Se sustituye en {ci.sust.length}</h3>
                <ul className="space-y-1 text-sm">{ci.sust.map(({ p, por }) => <li key={p.id}><b>{p.nombre}</b> <span className="text-slate-500">→ {por}</span></li>)}</ul></section>
              <section><h3 className="mb-2 font-semibold text-amber-700">Con precaución en {ci.prec.length}</h3>
                <ul className="space-y-1 text-sm">{ci.prec.map(({ p, txt }) => <li key={p.id}><b>{p.nombre}</b> <span className="text-slate-500">· {txt}</span></li>)}</ul></section>
              <p className="text-xs text-slate-500">Seguro en las {PATS.length - ci.excl.length - ci.sust.length - ci.prec.length} patologías restantes según las reglas actuales.</p>
            </div>
          )}
          {tab === 7 && (
            <div>
              <p className="mb-3 text-sm text-slate-600">De más difícil (arriba) a más fácil (abajo), sin cambiar la dirección del movimiento de la columna. Antes de cambiar de ejercicio, prueba los ajustes del mismo ejercicio.{pats.length ? ` Marcado según: ${pats.map((p) => p.nombre.split(' y ')[0]).join(', ')}.` : ''}</p>
              <ol className="space-y-1.5">
                {esc.peldanos.map((pl, i) => ({ pl, i })).reverse().map(({ pl, i }) => {
                  const apto = aptoPeldano(pl, pats);
                  const esBase = pl.tipo === 'base';
                  const otro = pl.tipo === 'ejercicio';
                  return (
                    <li key={pl.tipo + pl.id + (pl.variante || '') + i}>
                      <button onClick={() => otro && abrir(pl.id)} disabled={!otro} className={cx('flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm',
                        esBase ? 'bg-slate-900 text-white' : 'border border-slate-200', otro && 'hover:border-cobalt-500', !apto && 'opacity-60')}>
                        <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold', esBase ? 'bg-white text-slate-900' : i > esc.base ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}>{i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{pl.tipo === 'variante' ? `Variante: ${pl.nombre}` : pl.tipo === 'ajuste' ? pl.nombre : pl.nombre}</span>
                          <span className={cx('block text-xs', esBase ? 'text-slate-300' : 'text-slate-500')}>
                            {pl.tipo === 'ajuste' ? `Ajuste de ${pl.fase ? FASES[pl.fase].toLowerCase() : 'variable'}: ${pl.cambia.toLowerCase()}` : pl.cambia}
                            {pl.tipo === 'ejercicio' && ` · ${NIVELES[pl.nivel]}`}</span>
                        </span>
                        {!apto && <Badge tono="rojo">No apto</Badge>}
                        {otro && pl.equipo !== ex.equipo && <Badge>{EQUIPOS[pl.equipo]}</Badge>}
                        {i > esc.base ? <ArrowUp className="h-4 w-4 shrink-0 text-emerald-600" /> : i < esc.base ? <ArrowDown className="h-4 w-4 shrink-0 text-amber-600" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 text-xs text-slate-500">Verde: progresiones (conservan toda la carga del ejercicio y añaden más). Ámbar: regresiones (menos carga o menos nivel). Los ajustes salen de la pestaña Modificar.</p>
            </div>
          )}
          {tab === 8 && (
            eqv.length ? <ul className="space-y-2">{eqv.map(({ eq: e2, o }) => (
              <li key={o.id}><button onClick={() => abrir(o.id)} className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 text-left hover:border-cobalt-500">
                <span><span className="block text-xs text-slate-500">{EQUIPOS[e2]}</span><span className="text-sm font-medium">{o.nombre}</span></span><Badge>{NIVELES[o.nivel]}</Badge></button></li>
            ))}<li className="pt-1 text-xs text-slate-500">Mismo patrón de columna, mismo gesto principal y misma familia de posición; hasta dos por aparato, para cuando uno está ocupado.</li></ul> : <p className="text-sm text-slate-500">No hay un equivalente claro en otros aparatos.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
