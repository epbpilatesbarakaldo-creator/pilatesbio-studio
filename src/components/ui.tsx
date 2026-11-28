import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cx('rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm', className)}>{children}</div>;
}

export function Titulo({ icon: Icon, children, sub }: { icon: any; children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-5">
      <h1 className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl"><Icon className="h-7 w-7 text-cobalt-600" />{children}</h1>
      {sub && <p className="mt-1 max-w-3xl text-slate-600">{sub}</p>}
    </div>
  );
}

export function Etiqueta({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 text-sm font-medium text-slate-500">{children}</div>;
}

const TONOS: Record<string, string> = {
  azul: 'bg-cobalt-50 text-cobalt-700 ring-cobalt-100',
  verde: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  ambar: 'bg-amber-50 text-amber-800 ring-amber-100',
  rojo: 'bg-red-50 text-red-700 ring-red-100',
  gris: 'bg-slate-100 text-slate-700 ring-slate-200',
};
export function Badge({ tono = 'gris', children }: { tono?: string; children: React.ReactNode }) {
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1', TONOS[tono])}>{children}</span>;
}

export function Segmentado<T extends string | number>({ valor, opciones, onChange, label }: { valor: T; opciones: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-slate-100 p-1">
      {opciones.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={valor === o.v} onClick={() => onChange(o.v)}
          className={cx('min-h-[40px] flex-1 rounded-lg px-2 text-sm font-medium transition', valor === o.v ? 'bg-white text-slate-900 shadow' : 'text-slate-600 hover:text-slate-900')}>{o.l}</button>
      ))}
    </div>
  );
}

export function Deslizador({ id, label, valor, min, max, step = 1, unidad = '', onChange }: { id: string; label: string; valor: number; min: number; max: number; step?: number; unidad?: string; onChange: (v: number) => void }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 flex justify-between text-sm text-slate-600"><span>{label}</span><span className="font-semibold tabular-nums text-slate-900">{valor}{unidad}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={valor} onChange={(e) => onChange(+e.target.value)} className="w-full" />
    </div>
  );
}

export async function copiar(texto: string) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
}

export function BotonCopiar({ texto, label = 'Copiar ficha', className = '' }: { texto: () => string; label?: string; className?: string }) {
  const [estado, setEstado] = useState<'' | 'ok' | 'error'>('');
  return (
    <button onClick={async () => { setEstado((await copiar(texto())) ? 'ok' : 'error'); setTimeout(() => setEstado(''), 1800); }}
      className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50', className)}>
      {estado === 'ok' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
      {estado === 'ok' ? 'Copiado' : estado === 'error' ? 'No se pudo copiar' : label}
    </button>
  );
}
