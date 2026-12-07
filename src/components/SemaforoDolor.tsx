import React from 'react';
import { semaforo, type Despues } from '../engine/dolor';
import { cx } from './ui';

const COLOR = {
  claro: { verde: 'bg-emerald-50 text-emerald-900 border-emerald-200', ambar: 'bg-amber-50 text-amber-900 border-amber-200', rojo: 'bg-red-50 text-red-900 border-red-200' },
  oscuro: { verde: 'bg-emerald-500/15 text-emerald-100 border-emerald-500/40', ambar: 'bg-amber-500/15 text-amber-100 border-amber-500/40', rojo: 'bg-red-500/15 text-red-100 border-red-500/40' },
};
const PUNTO = { verde: 'bg-emerald-500', ambar: 'bg-amber-500', rojo: 'bg-red-600' };

/** Registro de dolor 0–10 (y, si se pide, cómo está a las 24 h) con la decisión del semáforo */
export function SemaforoDolor({ durante, despues, limite, onDurante, onDespues, oscuro, bajar, subir }: {
  durante?: number; despues?: Despues; limite: number;
  onDurante: (n: number | undefined) => void; onDespues?: (d: Despues | undefined) => void;
  oscuro?: boolean; bajar?: string; subir?: string;
}) {
  const s = durante === undefined ? null : semaforo(durante, despues, limite);
  const base = oscuro ? 'border-white/15 hover:border-white/40' : 'border-slate-200 hover:border-slate-400';
  return (
    <div className="mt-3">
      <div className={cx('text-sm', oscuro ? 'text-slate-300' : 'text-slate-600')}>Dolor durante (0–10) · límite {limite}/10</div>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Dolor durante el ejercicio, de 0 a 10">
        {Array.from({ length: 11 }, (_, n) => {
          const act = durante === n;
          const c = n > Math.max(5, limite) ? 'rojo' : n > limite ? 'ambar' : 'verde';
          return <button key={n} onClick={() => onDurante(act ? undefined : n)} aria-pressed={act}
            className={cx('min-h-[40px] min-w-[40px] rounded-lg border text-sm tabular-nums', act ? cx(PUNTO[c], 'border-transparent text-white') : base)}>{n}</button>;
        })}
      </div>
      {onDespues && <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
        <span className={oscuro ? 'text-slate-300' : 'text-slate-600'}>24 h después:</span>
        {(['mejor', 'igual', 'peor'] as Despues[]).map((d) => {
          const act = despues === d;
          return <button key={d} onClick={() => onDespues(act ? undefined : d)} aria-pressed={act}
            className={cx('min-h-[40px] rounded-lg border px-3 capitalize', act ? (d === 'peor' ? 'border-transparent bg-red-600 text-white' : 'border-transparent bg-emerald-600 text-white') : base)}>{d}</button>;
        })}
      </div>}
      {s && <div className={cx('mt-2 rounded-xl border p-3 text-sm', COLOR[oscuro ? 'oscuro' : 'claro'][s.color])} role="status">
        <div className="flex items-center gap-2 font-semibold"><span className={cx('h-3 w-3 rounded-full', PUNTO[s.color])} aria-hidden />{s.titulo}</div>
        <p className="mt-1">{s.texto}</p>
        {(s.accion === 'bajar' || s.color === 'ambar') && bajar && <p className="mt-1"><b>{s.accion === 'bajar' ? 'Bajar a:' : 'Si sube, bajar a:'}</b> {bajar}</p>}
        {s.accion === 'subir' && subir && <p className="mt-1"><b>Subir a:</b> {subir}</p>}
      </div>}
    </div>
  );
}
