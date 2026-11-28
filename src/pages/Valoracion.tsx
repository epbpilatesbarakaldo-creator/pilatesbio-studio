import React, { useState } from 'react';
import { AlertTriangle, Bone, ClipboardCheck, ClipboardList, Save } from 'lucide-react';
import { TAGS } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { TESTS } from '../data/clase';
import { Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';

const OPC = [{ v: 'normal', l: 'Normal', c: 'border-emerald-600 bg-emerald-600 text-white' }, { v: 'alterado', l: 'Alterado', c: 'border-amber-500 bg-amber-500 text-white' }, { v: 'dolor', l: 'Dolor', c: 'border-red-600 bg-red-600 text-white' }];

export default function Valoracion({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [nombre, setNombre] = useState('');
  const [res, setRes] = useState<Record<string, string>>({});
  const alterados = TESTS.filter((t) => res[t.id] === 'alterado' || res[t.id] === 'dolor');
  const dolor = TESTS.filter((t) => res[t.id] === 'dolor');
  const prior = [...new Set(alterados.flatMap((t) => t.impulsar))];
  const evitar = [...new Set(alterados.flatMap((t) => t.evitar))];
  const hechos = Object.keys(res).length;
  const fecha = new Date().toLocaleDateString('es-ES');
  const aplicar = () => setG({ extraPrior: prior, extraEvitar: evitar, valoracionNombre: nombre || 'sin nombre', modoGen: 'sesion' });
  const guardar = () => setG({ valoraciones: [{ nombre: nombre || 'Sin nombre', fecha, res }, ...g.valoraciones].slice(0, 30) });

  return (
    <div>
      <Titulo icon={ClipboardCheck} sub="Sesión de valoración con 14 tests rápidos. Los resultados alterados se convierten en prioridades y restricciones que se aplican al generador de clases.">Sesión de valoración</Titulo>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-3">
          {TESTS.map((t, i) => (
            <Card key={t.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display font-semibold"><span className="mr-1 text-cobalt-600">{i + 1}.</span>{t.nombre}</h2>
                  <p className="mt-1 text-sm">{t.procedimiento}</p>
                  <p className="mt-1 text-xs text-emerald-700"><b>Normal:</b> {t.normal}</p>
                  <p className="text-xs text-amber-800"><b>Alterado:</b> {t.alterado}</p>
                  <a href="#anatomia" onClick={() => setG({ atlasSel: t.estructura })} className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-cobalt-600"><Bone className="h-3.5 w-3.5" />{ESTRUCTURAS.find((e) => e.id === t.estructura)?.nombre}</a>
                </div>
                <div className="flex gap-1.5" role="radiogroup" aria-label={`Resultado de ${t.nombre}`}>
                  {OPC.map((o) => <button key={o.v} role="radio" aria-checked={res[t.id] === o.v} onClick={() => setRes({ ...res, [t.id]: o.v })}
                    className={cx('min-h-[40px] rounded-lg border px-3 text-sm font-medium', res[t.id] === o.v ? o.c : 'border-slate-200 text-slate-700')}>{o.l}</button>)}
                </div>
              </div>
              {res[t.id] && res[t.id] !== 'normal' && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm">{t.consejo}</p>}
            </Card>
          ))}
        </div>
        <div className="space-y-4 lg:sticky lg:top-4 lg:h-fit">
          <Card>
            <label htmlFor="alumno" className="mb-1 block text-sm font-medium text-slate-500">Alumno</label>
            <input id="alumno" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" className="mb-3 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-base" />
            <p className="text-sm text-slate-600">{hechos}/{TESTS.length} tests · {alterados.length} alterados</p>
            {dolor.length > 0 && <div className="mt-3 flex gap-2 rounded-lg bg-red-50 p-2 text-sm text-red-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Dolor en: {dolor.map((t) => t.nombre).join(', ')}. Valora si necesita derivación antes de cargar esa región.</div>}
            <div className="mt-3 text-sm"><b>Prioridades para la clase</b>
              <p className="text-slate-600">{prior.length ? prior.map((x) => TAGS[x]).join(' · ') : 'Ninguna todavía'}</p></div>
            <div className="mt-2 text-sm"><b>Evitar</b><p className="text-slate-600">{evitar.length ? evitar.map((x) => TAGS[x]).join(' · ') : 'Nada'}</p></div>
            <div className="mt-4 grid gap-2">
              <a href="#generador" onClick={aplicar} className={cx('inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-cobalt-600 font-medium text-white', !hechos && 'pointer-events-none opacity-40')}><ClipboardList className="h-5 w-5" />Aplicar al generador</a>
              <button disabled={!hechos} onClick={guardar} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-medium disabled:opacity-40"><Save className="h-4 w-4" />Guardar valoración</button>
            </div>
          </Card>
          {g.valoraciones.length > 0 && (
            <Card><h3 className="mb-2 font-semibold">Valoraciones guardadas</h3>
              <ul className="space-y-1">{g.valoraciones.map((v, i) => (
                <li key={i}><button onClick={() => { setNombre(v.nombre); setRes(v.res); }} className="flex min-h-[40px] w-full items-center justify-between rounded-lg px-2 text-left text-sm hover:bg-slate-50">
                  <span>{v.nombre}</span><span className="text-xs text-slate-500">{v.fecha} · {Object.values(v.res).filter((x) => x !== 'normal').length} alterados</span></button></li>
              ))}</ul>
              <p className="mt-2 text-xs text-slate-500">Se guardan solo en este navegador.</p></Card>
          )}
        </div>
      </div>
    </div>
  );
}
