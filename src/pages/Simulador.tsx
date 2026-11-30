import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Info, Minus, Plus, Sigma } from 'lucide-react';
import { COLORES, EQUIPOS, EX, PATS } from '../data';
import { fuerzaMuelles, segmentos, simular, relativos, paramsIniciales, paramsDe, muellesCuentan, Counts, G } from '../engine/biomech';
import { estadoDe } from '../engine/rules';
import Diagram from '../components/Diagram';
import Comparador from './Comparador';
import { Badge, Card, Deslizador, Etiqueta, Segmentado, Titulo, cx } from '../components/ui';
import type { Global } from '../App';

const SIMULABLES = EX.filter((e) => e.biomecanica?.simulador);
const fmt = (v: number, d = 0) => v.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d });
const toneDe = (ratio: number) => (ratio < 0.85 ? { hex: '#059669', t: 'verde', l: 'Carga baja' } : ratio < 1.25 ? { hex: '#d97706', t: 'ambar', l: 'Carga media' } : { hex: '#dc2626', t: 'rojo', l: 'Carga alta' });

function inicialesMuelles(ex: any): Counts {
  const c: Counts = {};
  for (const m of ex.muelles || []) c[m.color] = (c[m.color] || 0) + m.n;
  return c;
}

export default function Simulador({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const exId = g.simEx;
  const setExId = (id: string) => setG({ simEx: id });
  const ex = SIMULABLES.find((e) => e.id === exId) || SIMULABLES[0];
  const conMuelles = muellesCuentan(ex);
  const [counts, setCounts] = useState<Counts>(inicialesMuelles(ex));
  const [p, setP] = useState<Record<string, any>>(paramsIniciales(ex));
  useEffect(() => { setCounts(inicialesMuelles(ex)); setP(paramsIniciales(ex)); }, [ex]);

  const pp = { ...paramsIniciales(ex), ...p };
  const s = segmentos(g.altura, g.peso);
  const F = conMuelles ? fuerzaMuelles(counts, g.fref) : { kgf: 0, N: 0 };
  const r = simular(ex, s, F.N, pp);
  const ref = simular(ex, s, conMuelles ? 2 * g.fref * G : 0, paramsIniciales(ex));
  const grupos = r ? relativos(ex, s, g.fref, r) : [];
  const ratio = r && ref && ref.principal.valor > 0 ? r.principal.valor / ref.principal.valor : 1;
  const tono = toneDe(ratio);
  const colores = COLORES.flatMap((c) => Array(counts[c.id] || 0).fill(c.hex));
  const grosor = Math.max(2.5, Math.min(14, 2.5 + (conMuelles ? F.kgf : r?.principal.valor || 0) / (conMuelles ? 3 : 12)));
  const pats = useMemo(() => PATS.filter((x) => g.pats.includes(x.id)), [g.pats]);
  const est = pats.length ? estadoDe(ex, pats, { trimestre: g.trimestre }) : null;
  const setC = (id: string, d: number) => setCounts({ ...counts, [id]: Math.max(0, Math.min(4, (counts[id] || 0) + d)) });

  return (
    <div>
      <Titulo icon={Activity} sub={g.simModo === 'ab' ? 'Elige un ejercicio y una lesión: la app compara la versión estándar (A) con la adaptada (B) y te dice cuánto cambia la carga y qué opina el motor de reglas.' : 'Cambia muelles, palancas y medidas del alumno y mira cómo cambian el momento articular y la demanda de cada grupo muscular respecto a una configuración de referencia.'}>Simulador biomecánico</Titulo>
      <div className="mb-4 max-w-md"><Segmentado label="Modo del simulador" valor={g.simModo || 'uno'} onChange={(v) => setG({ simModo: v })} opciones={[{ v: 'uno', l: 'Un ejercicio' }, { v: 'ab', l: 'Comparar A/B por lesión' }]} /></div>
      {g.simModo === 'ab' ? <Comparador g={g} setG={setG} /> : (
      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit">
          <label htmlFor="ej" className="mb-2 block text-sm font-medium text-slate-500">Ejercicio</label>
          <select id="ej" value={exId} onChange={(e) => setExId(e.target.value)} className="mb-4 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
            {Object.keys(EQUIPOS).map((eq) => (
              <optgroup key={eq} label={EQUIPOS[eq]}>{SIMULABLES.filter((e) => e.equipo === eq).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</optgroup>
            ))}
          </select>
          <Deslizador id="alt" label="Altura" valor={g.altura} min={150} max={200} unidad=" cm" onChange={(v) => setG({ altura: v })} />
          <Deslizador id="peso" label="Peso" valor={g.peso} min={45} max={110} unidad=" kg" onChange={(v) => setG({ peso: v })} />
          {paramsDe(ex).map((q) => q.opciones ? (
            <div key={q.k} className="mb-4"><Etiqueta>{q.label}</Etiqueta>
              <div className="flex rounded-xl bg-slate-100 p-1">{q.opciones.map((o) => (
                <button key={String(o.v)} onClick={() => setP({ ...pp, [q.k]: o.v })} aria-pressed={pp[q.k] === o.v}
                  className={cx('min-h-[40px] flex-1 rounded-lg text-sm font-medium', pp[q.k] === o.v ? 'bg-white shadow' : 'text-slate-600')}>{o.l}</button>
              ))}</div></div>
          ) : (
            <Deslizador key={q.k} id={q.k} label={q.label} valor={pp[q.k] ?? 0} min={q.min!} max={q.max!} unidad={q.unidad} onChange={(v) => setP({ ...pp, [q.k]: v })} />
          ))}
          <Etiqueta>Muelles</Etiqueta>
          {conMuelles ? (
            <div className="space-y-2">
              {COLORES.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <span className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white" style={{ background: c.hex }} />
                  <span className="min-w-0 flex-1 text-sm"><b>{c.nombre}</b> <span className="text-slate-500">{fmt(c.factor * g.fref, 1)} kgf · {fmt(c.factor * g.fref * G)} N</span></span>
                  <button aria-label={`Quitar ${c.nombre}`} onClick={() => setC(c.id, -1)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"><Minus className="h-4 w-4" /></button>
                  <span className="w-5 text-center font-semibold tabular-nums">{counts[c.id] || 0}</span>
                  <button aria-label={`Añadir ${c.nombre}`} onClick={() => setC(c.id, 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"><Plus className="h-4 w-4" /></button>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2 text-white"><span className="text-sm">Total</span><span className="font-display font-semibold tabular-nums">{fmt(F.kgf, 1)} kgf · {fmt(F.N)} N</span></div>
              <label htmlFor="fref" className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-600">Referencia del muelle rojo (kgf)
                <input id="fref" type="number" min={1} max={30} step={0.5} value={g.fref} onChange={(e) => setG({ fref: Math.max(1, +e.target.value || 7) })} className="min-h-[40px] w-24 rounded-lg border border-slate-200 px-2 text-right text-base" /></label>
              <p className="text-xs text-slate-500">Calíbrala con un dinamómetro: cada fabricante usa tensiones distintas.</p>
            </div>
          ) : <p className="text-sm text-slate-600">{ex.muelles?.length ? 'El muelle va en los brazos: no cambia la carga de las piernas que mide el modelo.' : 'Sin muelles: la carga es la gravedad.'}</p>}
        </Card>

        {r && (
          <div className="min-w-0 space-y-4">
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm text-slate-500">{r.principal.label}</div>
                  <div className="font-display text-5xl font-bold tabular-nums" style={{ color: tono.hex }}>{fmt(r.principal.valor, r.principal.unidad === 'N·m' ? 0 : 1)} <span className="text-xl font-medium text-slate-500">{r.principal.unidad}</span></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tono={tono.t}>{tono.l} · {fmt(ratio * 100)} % de la referencia</Badge>
                  {est && <Badge tono={{ seguro: 'verde', precaucion: 'ambar', sustituido: 'azul', excluido: 'rojo' }[est.estado]}>{{ seguro: 'Seguro', precaucion: 'Con precaución', sustituido: 'Usar variante', excluido: 'Excluido' }[est.estado]} para {pats.map((x) => x.nombre).join(', ')}</Badge>}
                </div>
              </div>
              <Diagram geom={r.geom} colores={colores} color={tono.hex} grosor={grosor} />
              <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {r.extras.map((x) => <div key={x.label}><dt className="text-xs text-slate-500">{x.label}</dt><dd className="font-semibold tabular-nums">{x.valor}</dd></div>)}
              </dl>
            </Card>
            <Card>
              <h2 className="mb-1 font-display text-lg font-semibold">Demanda por grupo muscular</h2>
              <p className="mb-4 text-sm text-slate-500">Respecto a la referencia ({conMuelles ? '2 muelles rojos' : 'posición inicial'}). La barra completa equivale al 200 %.</p>
              <div className="space-y-3">
                {grupos.map((gr) => {
                  const sinRef = gr.pct === null;
                  const t = sinRef ? { hex: '#64748b' } : toneDe(gr.pct / 100);
                  return (
                    <div key={gr.nombre}>
                      <div className="mb-1 flex justify-between gap-2 text-sm"><span>{gr.nombre} <span className="text-xs text-slate-400">{gr.rol}</span></span><span className="font-semibold tabular-nums">{sinRef ? 'Activo (0 en la referencia)' : `${fmt(gr.pct!)} %`}</span></div>
                      <div className="relative h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none" style={{ width: sinRef ? '50%' : `${Math.min(100, gr.pct! / 2)}%`, background: t.hex }} />
                        <div className="absolute inset-y-0 left-1/2 w-px bg-slate-400" title="Referencia 100 %" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="bg-slate-900 text-slate-100">
              <div className="mb-2 flex items-center gap-2 font-semibold"><Sigma className="h-4 w-4" />Fórmula</div>
              <code className="block break-words font-mono text-sm text-cobalt-100">{r.formula}</code>
              <div className="mt-4 flex gap-2 text-sm text-slate-300"><Info className="mt-0.5 h-4 w-4 shrink-0" /><p>{r.idea}</p></div>
              <p className="mt-3 text-xs text-slate-400">Modelo simplificado con segmentos de Winter: sirve para comparar configuraciones, no son mediciones reales.</p>
            </Card>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
