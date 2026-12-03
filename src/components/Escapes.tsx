import React, { useState } from 'react';
import { ChevronDown, Eye, Hand, Info, Repeat } from 'lucide-react';
import { PUNTOS } from '../data/clase';
import { ESCAPES, FASES, INTENCIONES, REFS_REGLAS, REGLAS_ESCAPE, escalera, escapesDe } from '../engine/escapes';
import { Evidencia } from './Evidencia';
import { cx } from './ui';

const TONO_FASE: Record<string, string> = {
  rango: 'bg-sky-100 text-sky-800', palanca: 'bg-violet-100 text-violet-800', apoyo: 'bg-emerald-100 text-emerald-800',
  resistencia: 'bg-amber-100 text-amber-800', cambiar: 'bg-slate-200 text-slate-700',
};

/** Qué se escapa en un ejercicio, dónde va la mano y en qué orden corregirlo. */
export function Escapes({ ex, onPunto }: { ex: any; onPunto?: (id: string) => void }) {
  const lista = escapesDe(ex);
  const [abierto, setAbierto] = useState(0);
  if (!lista.length) return <p className="text-sm text-slate-500">Sin escape típico registrado para este ejercicio: guía con la voz y la demostración.</p>;
  return (
    <div>
      <p className="mb-3 flex gap-2 text-sm text-slate-600"><Info className="mt-0.5 h-4 w-4 shrink-0" />El movimiento sale por donde menos cuesta: antes de pedir más rango, decide qué segmento se queda quieto.</p>
      <ol className="space-y-2">
        {lista.map((e, i) => {
          const pt = PUNTOS.find((x) => x.id === e.mano.punto)!;
          const pasos = escalera(ex, e);
          const on = abierto === i;
          return (
            <li key={e.id} className="rounded-xl border border-slate-200">
              <button onClick={() => setAbierto(on ? -1 : i)} aria-expanded={on} className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3 text-left">
                <span className="flex items-center gap-2 font-semibold"><Eye className="h-4 w-4 shrink-0 text-amber-600" />{e.que}</span>
                <ChevronDown className={cx('h-5 w-5 shrink-0 text-slate-400 transition', on && 'rotate-180')} />
              </button>
              {on && <div className="space-y-3 border-t border-slate-100 p-3 text-sm">
                <p><b>Lo verás:</b> {e.senal}</p>
                <p className="text-slate-600"><b className="text-slate-800">Por qué:</b> {e.porque}</p>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-cobalt-50 p-3">
                  <Hand className="mt-0.5 h-5 w-5 text-cobalt-600" />
                  <div>
                    <p>{e.mano.txt}</p>
                    <p className="mt-1 text-xs text-slate-600">{INTENCIONES[e.mano.intencion]}</p>
                    {onPunto && <button onClick={() => onPunto(pt.id)} className="mt-1 min-h-[32px] text-xs font-medium text-cobalt-600">Cómo palpar: {pt.nombre} →</button>}
                  </div>
                </div>
                <p className="text-base font-medium">«{e.cue}»</p>
                <div>
                  <h4 className="mb-1.5 font-semibold">Si se escapa, en este orden</h4>
                  <ol className="space-y-1.5">{pasos.map((p, k) => (
                    <li key={k} className="flex items-start gap-2">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">{k + 1}</span>
                      <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium', TONO_FASE[p.fase])}>{p.fase === 'cambiar' ? 'Cambiar' : FASES[p.fase]}</span>
                      <span>{p.txt}</span>
                    </li>))}</ol>
                </div>
                <p className="flex gap-2 rounded-xl bg-emerald-50 p-3"><Repeat className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><span><b>Llévalo a su día a día:</b> {e.gesto}</span></p>
                <Evidencia ids={e.refs} />
              </div>}
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">{REGLAS_ESCAPE.map((r) => <li key={r}>{r}</li>)}</ul>
      <Evidencia ids={REFS_REGLAS} className="mt-3" />
    </div>
  );
}

/** Versión compacta para el modo directo (fondo oscuro). */
export function EscapeDirecto({ ex }: { ex: any }) {
  const e = escapesDe(ex)[0];
  if (!e) return null;
  const pt = PUNTOS.find((x) => x.id === e.mano.punto)!;
  const paso = escalera(ex, e)[0];
  return (
    <div className="mt-6 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-amber-300">Escape probable · {e.que.toLowerCase()}</div>
      <p className="mt-1 text-xl">{e.senal}</p>
      <p className="mt-2 text-base text-slate-300"><b className="text-cobalt-300">Mano ({pt.nombre.toLowerCase()}):</b> {e.mano.txt}</p>
      {paso && <p className="mt-1 text-base text-slate-300"><b className="text-emerald-300">Si se escapa:</b> {paso.txt.charAt(0).toLowerCase() + paso.txt.slice(1)}</p>}
    </div>
  );
}

export const nEscapes = ESCAPES.length;
