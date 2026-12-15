import React from 'react';
import { Play, Repeat, TrendingUp, Check, AlertTriangle, Frown, ChevronDown } from 'lucide-react';
import { EQUIPOS } from '../data';
import type { Resuelto } from '../engine/rules';
import { semaforo, type Despues } from '../engine/dolor';
import { SemaforoDolor } from './SemaforoDolor';
import { cx } from './ui';
import type { ClaseDirecto } from '../pages/Directo';
import type { Global } from '../App';

export type Registro = { estado: 'hecha' | 'molestia' | 'dolor'; nota?: string; dolor?: number; a24h?: Despues };
const ESTADO_COLOR = { verde: 'hecha', ambar: 'molestia', rojo: 'dolor' } as const;
export const REG = { hecha: { t: 'Bien', c: 'bg-emerald-600 text-white', I: Check }, molestia: { t: 'Molestia', c: 'bg-amber-500 text-white', I: AlertTriangle }, dolor: { t: 'Dolor', c: 'bg-red-600 text-white', I: Frown } } as const;

/** Una sesión de un plan o de un reto: ejercicios con sus notas, dar en directo, cómo fue y semáforo de dolor */
export function SesionRegistro({ etiqueta, detalle, abierta, onToggle, items, notas, repetidos, registro, onRegistro, limite, directo, setG, placeholder, dosis }: {
  etiqueta: string; detalle?: string; abierta: boolean; onToggle: () => void;
  items: Resuelto[]; notas: Record<string, string>; repetidos: string[];
  registro?: Registro; onRegistro: (r: Registro | undefined) => void; limite: number;
  directo: () => ClaseDirecto; setG: (p: Partial<Global>) => void; placeholder?: string;
  /** Dosis propia de la sesión (si no, la del ejercicio) */
  dosis?: (r: Resuelto) => string | undefined;
}) {
  return (
    <div className="rounded-xl border border-slate-200">
      <button onClick={onToggle} aria-expanded={abierta} className="flex min-h-[52px] w-full items-center gap-2 px-3 text-left">
        <span className="font-medium">{etiqueta}</span><span className="text-sm text-slate-500">{detalle || `${items.length} ejercicios`}</span>
        {registro && (() => { const R = REG[registro.estado]; return <span className={cx('ml-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs', R.c)}><R.I className="h-3.5 w-3.5" />{R.t}</span>; })()}
        <ChevronDown className={cx('ml-auto h-5 w-5 text-slate-400 transition', abierta && 'rotate-180')} />
      </button>
      {abierta && <div className="border-t border-slate-100 p-3">
        <ul className="space-y-2">{items.map((r) => (
          <li key={r.key} className="text-sm">
            <div className="flex flex-wrap items-center gap-x-2"><a href="#biomecanica" onClick={() => setG({ exFicha: r.base.id })} className="font-medium hover:text-cobalt-700">{r.nombre}</a>
              <span className="text-xs text-slate-500">{EQUIPOS[r.base.equipo]} · {dosis?.(r) || r.base.dosis}</span>
              {repetidos.includes(r.id) && <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700"><Repeat className="h-3 w-3" />Repite</span>}</div>
            {notas[r.id] && <p className="mt-0.5 flex gap-1 text-xs text-cobalt-800"><TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0" />{notas[r.id]}</p>}
            {r.precauciones.map((p) => <p key={p.txt} className="mt-0.5 text-xs text-amber-800">⚠ {p.txt}</p>)}
          </li>))}</ul>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a href="#directo" onClick={() => setG({ directo: directo() })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white hover:bg-emerald-700"><Play className="h-4 w-4" />Dar en directo</a>
          <span className="ml-1 text-sm text-slate-600">¿Cómo fue?</span>
          {(Object.keys(REG) as (keyof typeof REG)[]).map((e) => { const R = REG[e]; const act = registro?.estado === e; return (
            <button key={e} onClick={() => onRegistro(act ? undefined : { estado: e, nota: registro?.nota })} aria-pressed={act}
              className={cx('inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 text-sm', act ? R.c : 'border border-slate-200 hover:border-slate-400')}><R.I className="h-4 w-4" />{R.t}</button>); })}
        </div>
        <SemaforoDolor limite={limite} durante={registro?.dolor} despues={registro?.a24h}
          onDurante={(n) => {
            const r: Registro = { ...(registro || { estado: 'hecha' as const }), dolor: n };
            if (n !== undefined) r.estado = ESTADO_COLOR[semaforo(n, r.a24h, limite).color];
            onRegistro(r);
          }}
          onDespues={(d) => {
            const r: Registro = { ...(registro || { estado: 'hecha' as const }), a24h: d };
            if (r.dolor !== undefined) r.estado = ESTADO_COLOR[semaforo(r.dolor, d, limite).color];
            onRegistro(r);
          }} />
        {registro && <label className="mt-2 block"><span className="sr-only">Nota de la sesión</span>
          <input value={registro.nota || ''} onChange={(e) => onRegistro({ ...registro, nota: e.target.value.slice(0, 160) })} placeholder={placeholder || 'Nota breve (qué molestó, qué progresar…)'} className="min-h-[44px] w-full rounded-lg border border-slate-200 px-3 text-base" /></label>}
      </div>}
    </div>
  );
}

/** Avisos del registro: lo que no está en verde frena la progresión */
export function avisosRegistro(registros: { etiqueta: string; registro?: Registro }[], limite: number, repetir: (i: number) => string): string[] {
  const out: string[] = [];
  registros.forEach(({ etiqueta, registro }, i) => {
    if (registro?.dolor !== undefined) {
      const sm = semaforo(registro.dolor, registro.a24h, limite);
      if (sm.accion !== 'subir' && sm.color !== 'verde') out.push(`${etiqueta}: ${sm.titulo.toLowerCase()}. ${sm.texto}`);
    } else if (registro?.estado === 'dolor') out.push(`${etiqueta}: dolor. No avances: ${repetir(i)} y, si persiste, deriva al médico o fisioterapeuta.`);
    else if (registro?.estado === 'molestia') out.push(`${etiqueta}: molestia. Repite una vez más antes de avanzar.`);
  });
  return out;
}
