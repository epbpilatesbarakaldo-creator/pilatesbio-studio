// Ejercicios para casa (Plan mensual): propuesta del motor, cambios a mano, hoja imprimible y QR sin datos personales
import React, { useMemo, useState } from 'react';
import { ExternalLink, Home, Plus, Printer, RefreshCw, Shuffle, X } from 'lucide-react';
import { PATS } from '../data';
import { patsPorIds } from '../engine/plan';
import { limiteDolor } from '../engine/dolor';
import { cambiarCasa, enlaceCasa, N_CASA, opcionesCasa, propuestaCasa, resolverCasa, type ItemCasa } from '../engine/casa';
import { CSS_HOJA, hojaCasaHtml, imprimirHoja } from '../engine/casaHoja';
import type { Resuelto } from '../engine/rules';
import { BotonCopiar, Card } from './ui';

const aItems = (rs: Resuelto[]): ItemCasa[] => rs.map((r) => ({ id: r.id, variante: r.variante }));

export function HojaCasa({ para, pats, trimestre, items, setItems }: { para: string; pats: string[]; trimestre: number; items?: ItemCasa[]; setItems: (i: ItemCasa[]) => void }) {
  const ps = useMemo(() => patsPorIds(pats), [pats]);
  const ctx = useMemo(() => ({ trimestre }), [trimestre]);
  const elegidos = useMemo(() => (items ? resolverCasa(items, ps, ctx) : propuestaCasa(ps, ctx)), [items, ps, ctx]);
  const [aviso, setAviso] = useState('');
  const limite = limiteDolor(ps);
  const enlace = enlaceCasa(aItems(elegidos), limite);
  const html = hojaCasaHtml({ para, fecha: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }), items: elegidos, limite, enlace });
  const nombres = pats.map((id) => PATS.find((p) => p.id === id)?.nombre).filter(Boolean).join(', ');
  const hayMas = opcionesCasa(ps, ctx).length > elegidos.length;
  const boton = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50';

  return (
    <Card className="mt-5">
      <h3 className="flex items-center gap-2 font-display text-lg font-semibold"><Home className="h-5 w-5 text-cobalt-600" />Ejercicios para casa</h3>
      <p className="mt-1 text-sm text-slate-600">Solo suelo, sin material y de nivel básico, que el motor deja sin precauciones{nombres ? ` para ${nombres}` : ''}. El QR abre los ejercicios en el móvil del alumno; el enlace no lleva ningún dato personal, solo los ejercicios y el límite de dolor ({limite}/10).</p>
      {!elegidos.length ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Con estas patologías no hay ejercicios de suelo sin precauciones: mejor que los haga solo en clase.</p> : <>
        <ul className="mt-3 space-y-1.5">{elegidos.map((r) => (
          <li key={r.key} className="flex min-h-[40px] flex-wrap items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm">
            <span className="min-w-0 flex-1 font-medium">{r.nombre}</span><span className="text-xs text-slate-500">{r.base.dosis}</span>
            <button onClick={() => { const otro = cambiarCasa(r, elegidos, ps, ctx); if (otro) setItems(aItems(elegidos.map((x) => (x === r ? otro : x)))); }} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-cobalt-700 hover:bg-cobalt-50"><Shuffle className="h-4 w-4" />Cambiar</button>
            {elegidos.length > 2 && <button onClick={() => setItems(aItems(elegidos.filter((x) => x !== r)))} aria-label={`Quitar ${r.nombre}`} className="inline-flex min-h-[36px] items-center rounded-lg px-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>}
          </li>))}</ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => { if (!imprimirHoja(html)) setAviso('El navegador ha bloqueado la ventana de impresión: permite las ventanas emergentes para esta web.'); }} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 text-sm font-medium text-white hover:bg-cobalt-700"><Printer className="h-4 w-4" />Imprimir la hoja</button>
          <BotonCopiar texto={() => enlace} label="Copiar enlace" />
          <a href={enlace} target="_blank" rel="noopener noreferrer" className={boton}><ExternalLink className="h-4 w-4" />Ver en el móvil</a>
          {elegidos.length < N_CASA && hayMas && <button onClick={() => { const otro = cambiarCasa(elegidos[elegidos.length - 1], elegidos, ps, ctx); if (otro) setItems(aItems([...elegidos, otro])); }} className={boton}><Plus className="h-4 w-4" />Añadir</button>}
          {hayMas && <button onClick={() => setItems(aItems(propuestaCasa(ps, ctx, N_CASA, elegidos.map((r) => r.id))))} className={boton}><RefreshCw className="h-4 w-4" />Otra propuesta</button>}
        </div>
        {aviso && <p className="mt-2 text-sm text-amber-800">{aviso}</p>}
        <details className="mt-3">
          <summary className="min-h-[36px] cursor-pointer text-sm font-medium text-cobalt-700">Ver la hoja</summary>
          <style>{CSS_HOJA}</style>
          <div className="mt-2 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
        </details>
      </>}
    </Card>
  );
}
