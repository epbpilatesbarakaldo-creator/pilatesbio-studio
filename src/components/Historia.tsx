// ¿Para qué cambias el muelle? (Biomecánica › Modificar y Directo) y Joseph Pilates: historia y mitos (Enseñar).
import React from 'react';
import { BookOpen, ExternalLink, Scale } from 'lucide-react';
import { EQUIPOS } from '../data';
import { MUELLE } from '../engine/modificar';
import { AMBITO, APARATOS_HISTORIA, CRONOLOGIA, FUENTES_HISTORIA, INTENCIONES_MUELLE, INTENCION_FISICA, NOTA_FISICA, SIN_RECETA } from '../data/historia';
import { Card, cx } from './ui';

/** Las cuatro intenciones de un cambio de muelle, con la que encaja en este ejercicio resaltada */
export function PorQueMuelle({ ex, oscuro = false }: { ex: any; oscuro?: boolean }) {
  const ints = INTENCION_FISICA[ex?.fisica];
  if (!ex?.muelles?.length || !ints) return null;
  const m = MUELLE[ex.fisica];
  return (
    <details className={cx('rounded-2xl border p-4', oscuro ? 'mt-4 border-white/15 bg-white/5' : 'border-slate-200 bg-white')}>
      <summary className={cx('flex min-h-[32px] cursor-pointer list-none items-center gap-2 font-semibold', oscuro ? 'text-lg text-slate-100' : 'text-sm text-slate-800')}>
        <Scale className="h-5 w-5 shrink-0" />¿Para qué cambias el muelle?
        <span className={cx('ml-auto text-xs font-normal', oscuro ? 'text-slate-400' : 'text-slate-500')}>Aquí: {ints.map((i) => INTENCIONES_MUELLE.find((x) => x.id === i)!.l.toLowerCase()).join(' o ')}</span>
      </summary>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {INTENCIONES_MUELLE.map((x) => {
          const si = ints.includes(x.id);
          return (
            <div key={x.id} className={cx('rounded-xl p-3 text-sm', si ? (oscuro ? 'bg-cobalt-500/25 text-white ring-1 ring-cobalt-400' : 'bg-cobalt-50 text-slate-800 ring-1 ring-cobalt-300') : (oscuro ? 'bg-white/5 text-slate-300' : 'bg-slate-50 text-slate-600'))}>
              <b>{x.l}{si ? ' · en este ejercicio' : ''}.</b> {x.txt}
              <span className={cx('mt-1 block text-xs', oscuro ? 'text-slate-400' : 'text-slate-500')}>Ej.: {x.ejemplo}</span>
            </div>
          );
        })}
      </div>
      {m && <p className={cx('mt-3 text-sm', oscuro ? 'text-slate-200' : 'text-slate-700')}><b>En este ejercicio:</b> {m.porque} Más fácil: {m.facil.toLowerCase()}. Más difícil: {m.dificil.toLowerCase()}.</p>}
      {NOTA_FISICA[ex.fisica] && <p className={cx('mt-1 text-sm', oscuro ? 'text-slate-300' : 'text-slate-600')}>{NOTA_FISICA[ex.fisica]}</p>}
      <p className={cx('mt-2 text-xs', oscuro ? 'text-slate-400' : 'text-slate-500')}>{SIN_RECETA}</p>
    </details>
  );
}

/** Joseph Pilates: cronología comprobada, los aparatos con su nombre de origen y el ámbito del profesor */
export function HistoriaPilates() {
  return (
    <Card className="mt-5">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><BookOpen className="h-5 w-5 text-cobalt-600" />Joseph Pilates: historia y mitos</h2>
      <p className="mt-1 text-sm text-slate-600">Lo que está documentado, para contarlo en clase sin leyendas. Practica los mitos en Tests › Historia y mitos.</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Cronología</h3>
          <ol className="space-y-2 border-l-2 border-cobalt-100 pl-4">
            {CRONOLOGIA.map((c) => <li key={c.año} className="text-sm text-slate-700"><b className="text-cobalt-700">{c.año}.</b> {c.txt}</li>)}
          </ol>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><b>Lo que diría hoy:</b> {AMBITO}</p>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Los aparatos y sus nombres</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="text-xs text-slate-500"><th className="py-1 pr-3 font-medium">Nombre de origen</th><th className="py-1 pr-3 font-medium">Hoy</th><th className="py-1 font-medium">Qué es</th></tr></thead>
              <tbody>{APARATOS_HISTORIA.map((a) => (
                <tr key={a.origen + a.hoy} className="border-t border-slate-100 align-top">
                  <td className="py-2 pr-3 font-medium">{a.origen}</td>
                  <td className="py-2 pr-3">{a.hoy}{a.app && <span className="block text-xs text-slate-500">En la app: {EQUIPOS[a.app]}</span>}</td>
                  <td className="py-2 text-slate-600">{a.txt}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">Ningún aparato actual es una copia exacta de los originales: cada fabricante los ha ido cambiando, también los muelles.</p>
        </div>
      </div>
      <div className="mt-4 text-xs text-slate-500">Fuentes: {FUENTES_HISTORIA.map((f, i) => (
        <React.Fragment key={f.url}>{i > 0 && ' · '}<a href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline hover:text-cobalt-700">{f.t}<ExternalLink className="h-3 w-3" /></a></React.Fragment>))}</div>
    </Card>
  );
}
