// Flexibilidad relativa en la clase: preguntas antes de corregir, qué vigilar según el perfil y el caso de práctica.
import React, { useMemo, useState } from 'react';
import { AlertTriangle, Compass, HelpCircle, RotateCcw } from 'lucide-react';
import { exById } from '../data';
import { ESCAPES, FASES } from '../engine/escapes';
import { barajar } from '../engine/evaluacion';
import { AVISO_DERIVAR, CASO_CLASE, DIRECCION_PAT, LIBRO, PREGUNTAS_CORREGIR, SIGUIENTE_CLASE, direccionesDe } from '../data/sahrmann';
import { Evidencia } from './Evidencia';
import { cx } from './ui';

/** Las cinco preguntas antes de corregir, plegables. «oscuro» para la pantalla de Directo. */
export function PreguntasCorregir({ oscuro = false, abierto = false }: { oscuro?: boolean; abierto?: boolean }) {
  return (
    <details open={abierto} className={cx('group rounded-2xl border p-4', oscuro ? 'mt-4 border-white/15 bg-white/5' : 'border-cobalt-100 bg-cobalt-50/60')}>
      <summary className={cx('flex min-h-[32px] cursor-pointer list-none items-center gap-2 font-semibold', oscuro ? 'text-lg text-slate-100' : 'text-sm text-cobalt-700')}>
        <HelpCircle className="h-5 w-5 shrink-0" />Antes de corregir: 5 preguntas<span className={cx('ml-auto text-xs font-normal', oscuro ? 'text-slate-400' : 'text-slate-500')}>{LIBRO}</span>
      </summary>
      <ol className={cx('mt-3 space-y-2', oscuro ? 'text-base text-slate-200' : 'text-sm text-slate-700')}>
        {PREGUNTAS_CORREGIR.map((p, i) => (
          <li key={p.q} className="flex gap-3"><span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', oscuro ? 'bg-cobalt-500 text-white' : 'bg-cobalt-600 text-white')}>{i + 1}</span>
            <span><b className={oscuro ? 'text-white' : 'text-slate-900'}>{p.q}</b> {p.txt}</span></li>
        ))}
      </ol>
      <p className={cx('mt-3 flex gap-2 rounded-xl p-2.5 text-sm', oscuro ? 'bg-red-500/15 text-red-200' : 'bg-red-50 text-red-800')}><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{AVISO_DERIVAR}</p>
      <p className={cx('mt-2 text-sm', oscuro ? 'text-slate-400' : 'text-slate-500')}>{SIGUIENTE_CLASE}</p>
    </details>
  );
}

/** Por dónde suele escaparse el movimiento en las patologías elegidas */
export function DireccionesPat({ patIds, className = '' }: { patIds: string[]; className?: string }) {
  const dirs = direccionesDe(patIds);
  if (!dirs.length) return null;
  const notas = patIds.map((p) => DIRECCION_PAT[p]?.nota).filter(Boolean) as string[];
  const refs = [...new Set(dirs.flatMap((d) => d.refs))];
  return (
    <div className={cx('rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800', className)}>
      <div className="mb-2 flex items-center gap-2 font-semibold text-amber-900"><Compass className="h-4 w-4" />Qué vigilar: por dónde suele escaparse el movimiento</div>
      <div className="space-y-3">
        {dirs.map((d) => (
          <div key={d.id}>
            <p><b>{d.nombre}.</b> {d.resumen} <span className="text-slate-500">({LIBRO}, {d.pags})</span></p>
            <p className="mt-0.5"><span className="font-medium text-amber-900">Mira:</span> {d.vigila}</p>
            <p className="mt-0.5"><span className="font-medium text-emerald-800">En clase:</span> {d.clase}</p>
            <p className="mt-0.5 text-slate-600">Se ve en los escapes: {d.escapes.map((id) => ESCAPES.find((e) => e.id === id)?.que.toLowerCase()).filter(Boolean).join(' · ')}.</p>
          </div>
        ))}
      </div>
      {notas.map((n) => <p key={n} className="mt-2 text-slate-600">{n}</p>)}
      <p className="mt-2 text-xs text-slate-500">Guía para mirar, no un diagnóstico: clasificar es tarea del fisioterapeuta. En tres ensayos, tratar según la categoría no mejoró el resultado; practicar los gestos del día sí ayudó.</p>
      <Evidencia ids={refs} className="mt-2" />
    </div>
  );
}

/** Caso de clase: en cada ejercicio, ¿qué se escapa? La solución sale de los escapes del motor. */
export function CasoClaseEscapes({ onNota }: { onNota: (n: number) => void }) {
  const c = CASO_CLASE;
  const [resp, setResp] = useState<Record<number, string>>({});
  const [corregido, setCorregido] = useState(false);
  const opciones = useMemo(() => c.items.map((it) => barajar(c.items.map((x) => x.escape), c.id + it.ex)), [c]);
  const aciertos = c.items.filter((it, i) => resp[i] === it.escape).length;
  return (
    <div className="space-y-4">
      <div><h2 className="font-display text-xl font-semibold">{c.titulo}</h2><p className="mt-1 text-slate-700">{c.alumno}</p></div>
      {c.items.map((it, i) => {
        const ex = exById(it.ex); const esc = ESCAPES.find((e) => e.id === it.escape)!;
        return (
          <fieldset key={it.ex} className="rounded-xl border border-slate-200 p-4">
            <legend className="px-1 text-sm font-semibold">{i + 1}. {ex?.nombre}</legend>
            <p className="text-sm text-slate-700"><b>Ves:</b> {it.ves}</p>
            <p className="mt-2 text-sm font-medium">¿Qué se escapa?</p>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              {opciones[i].map((id) => {
                const sel = resp[i] === id, ok = id === it.escape;
                return <button key={id} disabled={corregido} onClick={() => setResp({ ...resp, [i]: id })}
                  className={cx('min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm', corregido && ok ? 'border-emerald-500 bg-emerald-50' : corregido && sel ? 'border-red-400 bg-red-50' : sel ? 'border-cobalt-600 bg-cobalt-50' : 'border-slate-200 hover:bg-slate-50')}>
                  {ESCAPES.find((e) => e.id === id)!.que}</button>;
              })}
            </div>
            {corregido && (
              <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                <p>{resp[i] === it.escape ? '✓' : '✗'} <b>{esc.que}.</b> {esc.porque}</p>
                <p><b className="text-emerald-800">Qué cambias:</b> {esc.propias.map((p) => `${FASES[p.fase]}: ${p.txt.charAt(0).toLowerCase() + p.txt.slice(1)}`).join(' · ')}</p>
                <p><b className="text-cobalt-700">Mano:</b> {esc.mano.txt}</p>
                <p><b>Qué dices:</b> «{esc.cue}»</p>
              </div>
            )}
          </fieldset>
        );
      })}
      {!corregido ? (
        <button disabled={Object.keys(resp).length < c.items.length} onClick={() => { setCorregido(true); onNota(Math.round((100 * aciertos) / c.items.length)); }}
          className="min-h-[44px] rounded-xl bg-cobalt-600 px-5 font-medium text-white disabled:opacity-40">Corregir ({Object.keys(resp).length}/{c.items.length})</button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <p><b>En los cuatro se escapa lo que menos le cuesta mover en ese momento.</b> Ninguno se arregla pidiendo más rango: se baja la exigencia, se sujeta lo que se escapa y se repite.</p>
            <p className="mt-2"><b>Para terminar la clase, un gesto de su día:</b> {c.gesto}</p>
          </div>
          <p className="flex gap-2 text-sm text-red-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{AVISO_DERIVAR}</p>
          <div className="flex flex-wrap items-center gap-3"><span className="font-display text-2xl font-bold">{aciertos}/{c.items.length}</span>
            <button onClick={() => { setResp({}); setCorregido(false); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm"><RotateCcw className="h-4 w-4" />Repetir</button></div>
        </div>
      )}
    </div>
  );
}
