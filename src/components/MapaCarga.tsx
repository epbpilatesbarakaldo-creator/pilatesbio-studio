import React from 'react';
import { AlertTriangle, BarChart3 } from 'lucide-react';
import { mapaCarga } from '../engine/carga';
import { Resuelto } from '../engine/rules';
import { Card } from './ui';

export default function MapaCarga({ items, titulo = 'Mapa de carga de la clase' }: { items: Resuelto[]; titulo?: string }) {
  if (!items.length) return null;
  const m = mapaCarga(items);
  const max = Math.max(...m.demandas.map((d) => d.n), 1);
  return (
    <Card>
      <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-semibold"><BarChart3 className="h-5 w-5 text-cobalt-600" />{titulo}</h2>
      <p className="mb-4 text-sm text-slate-500">Reparto por región (ponderado por nivel) y número de ejercicios por tipo de demanda.</p>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">{m.regiones.map(({ r, pct }) => (
          <div key={r}><div className="mb-0.5 flex justify-between text-sm"><span>{r}</span><span className="tabular-nums text-slate-500">{Math.round(pct)} %</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-cobalt-600" style={{ width: `${pct}%` }} /></div></div>
        ))}</div>
        <div className="space-y-2">{m.demandas.map(({ d, n }) => (
          <div key={d} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm"><span>{d}</span>
            <span className="flex items-center gap-2"><span className="h-2.5 rounded-full bg-slate-700" style={{ width: `${(n / max) * 80}px` }} /><span className="w-5 text-right tabular-nums">{n}</span></span></div>
        ))}</div>
      </div>
      {m.alertas.length > 0 && <ul className="mt-4 space-y-1.5">{m.alertas.map((a) => <li key={a} className="flex gap-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{a}</li>)}</ul>}
      {m.alertas.length === 0 && <p className="mt-4 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-800">Clase equilibrada según los criterios del mapa.</p>}
    </Card>
  );
}
