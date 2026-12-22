import React, { useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, Bone, CalendarClock, ClipboardCheck, ClipboardList, Equal, Repeat, Save, X } from 'lucide-react';
import { TAGS } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { DIAS_RETEST, GRAVEDAD, TESTS } from '../data/clase';
import { Evidencia } from '../components/Evidencia';
import { Card, Titulo, cx } from '../components/ui';
import { compararValoraciones, diasHastaRetest, lecturaKey, nAlterados } from '../engine/retest';
import type { Global } from '../App';

const OPC = [{ v: 'normal', l: 'Normal', c: 'border-emerald-600 bg-emerald-600 text-white' }, { v: 'alterado', l: 'Alterado', c: 'border-amber-500 bg-amber-500 text-white' }, { v: 'dolor', l: 'Dolor', c: 'border-red-600 bg-red-600 text-white' }];
const ETQ: Record<string, string> = { normal: 'Normal', alterado: 'Alterado', dolor: 'Dolor' };
const nombreTest = (id: string) => TESTS.find((t) => t.id === id)?.nombre || id;

export default function Valoracion({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [nombre, setNombre] = useState('');
  const [res, setRes] = useState<Record<string, string>>({});
  const [base, setBase] = useState<number | null>(null);
  const lecturaDe = (t: (typeof TESTS)[number]) => t.lecturas?.find((l) => l.id === res[lecturaKey(t.id)]);
  const alterados = TESTS.filter((t) => res[t.id] === 'alterado' || res[t.id] === 'dolor');
  const dolor = TESTS.filter((t) => res[t.id] === 'dolor');
  const prior = [...new Set(alterados.flatMap((t) => [...t.impulsar, ...(lecturaDe(t)?.impulsar || [])]))];
  const evitar = [...new Set(alterados.flatMap((t) => [...t.evitar, ...(lecturaDe(t)?.evitar || [])]))];
  const hechos = TESTS.filter((t) => res[t.id]).length;
  const hoy = new Date();
  const fecha = hoy.toLocaleDateString('es-ES');
  const aplicar = () => setG({ extraPrior: prior, extraEvitar: evitar, valoracionNombre: nombre || 'sin nombre', modoGen: 'sesion' });
  const guardar = () => { setG({ valoraciones: [{ nombre: nombre || 'Sin nombre', fecha, iso: hoy.toISOString(), res }, ...g.valoraciones].slice(0, 30) }); setBase(null); };
  const vBase = base !== null ? g.valoraciones[base] : null;
  const cmp = vBase ? compararValoraciones(vBase.res, res) : null;
  const marcar = (id: string, v: string) => {
    const n = { ...res, [id]: v };
    if (v === 'normal') delete n[lecturaKey(id)];
    setRes(n);
  };

  return (
    <div>
      <Titulo icon={ClipboardCheck} sub={`Sesión de valoración con ${TESTS.length} tests rápidos. Los resultados alterados se convierten en prioridades y restricciones para el generador, y a las ${DIAS_RETEST / 7} semanas se repite para comparar.`}>Sesión de valoración</Titulo>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-3">
          {vBase && <div className="flex gap-2 rounded-xl border border-cobalt-200 bg-cobalt-50 p-3 text-sm"><Repeat className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" />
            <span>Re-test de <b>{vBase.nombre}</b> frente al {vBase.fecha}. Repite cada prueba igual que la primera vez: misma posición, mismo contacto y mismas indicaciones.</span></div>}
          {TESTS.map((t, i) => {
            const r = res[t.id], antes = vBase?.res[t.id];
            const lec = lecturaDe(t);
            return (
              <div key={t.id} id={`test-${t.id}`} className="scroll-mt-4"><Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display font-semibold"><span className="mr-1 text-cobalt-600">{i + 1}.</span>{t.nombre}</h2>
                    <p className="mt-1 text-sm">{t.procedimiento}</p>
                    <p className="mt-1 text-xs text-emerald-700"><b>Normal:</b> {t.normal}</p>
                    <p className="text-xs text-amber-800"><b>Alterado:</b> {t.alterado}</p>
                    <a href="#anatomia" onClick={() => setG({ atlasSel: t.estructura })} className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-cobalt-600"><Bone className="h-3.5 w-3.5" />{ESTRUCTURAS.find((e) => e.id === t.estructura)?.nombre}</a>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex gap-1.5" role="radiogroup" aria-label={`Resultado de ${t.nombre}`}>
                      {OPC.map((o) => <button key={o.v} role="radio" aria-checked={r === o.v} onClick={() => marcar(t.id, o.v)}
                        className={cx('min-h-[40px] rounded-lg border px-3 text-sm font-medium', r === o.v ? o.c : 'border-slate-200 text-slate-700')}>{o.l}</button>)}
                    </div>
                    {antes && <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      !r ? 'bg-slate-100 text-slate-600' : GRAVEDAD[r] < GRAVEDAD[antes] ? 'bg-emerald-100 text-emerald-800' : GRAVEDAD[r] > GRAVEDAD[antes] ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600')}>
                      Antes: {ETQ[antes]}{vBase?.res[lecturaKey(t.id)] ? ` (${t.lecturas?.find((l) => l.id === vBase.res[lecturaKey(t.id)])?.l.toLowerCase()})` : ''}</span>}
                  </div>
                </div>
                {r && r !== 'normal' && t.lecturas && (
                  <div className="mt-3">
                    <div className="mb-1.5 text-sm font-medium">¿Qué has visto?</div>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Lectura de ${t.nombre}`}>
                      {t.lecturas.map((l) => <button key={l.id} role="radio" aria-checked={lec?.id === l.id} onClick={() => setRes({ ...res, [lecturaKey(t.id)]: l.id })}
                        className={cx('min-h-[40px] rounded-lg border px-3 text-sm', lec?.id === l.id ? 'border-cobalt-600 bg-cobalt-600 text-white' : 'border-slate-200 text-slate-700')}>{l.l}</button>)}
                    </div>
                    {lec && <p className="mt-2 text-sm text-slate-700">{lec.txt}</p>}
                  </div>
                )}
                {r && r !== 'normal' && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm">{lec?.consejo || t.consejo}</p>}
                {r && r !== 'normal' && <Evidencia ids={t.refs} className="mt-2" />}
              </Card></div>
            );
          })}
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
          {cmp && vBase && (
            <Card>
              <div className="mb-2 flex items-start justify-between gap-2"><h3 className="font-semibold">Re-test frente al {vBase.fecha}</h3>
                <button onClick={() => setBase(null)} aria-label="Quitar comparación" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2"><ArrowDown className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span><b>Mejoran ({cmp.mejora.length}):</b> {cmp.mejora.map(nombreTest).join(', ') || '—'}</span></li>
                <li className="flex gap-2"><ArrowUp className="mt-0.5 h-4 w-4 shrink-0 text-red-600" /><span><b>Empeoran ({cmp.empeora.length}):</b> {cmp.empeora.map(nombreTest).join(', ') || '—'}</span></li>
                <li className="flex gap-2"><Equal className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" /><span><b>Igual ({cmp.igual.length}):</b> {cmp.igual.map(nombreTest).join(', ') || '—'}</span></li>
                {cmp.cambiaLectura.length > 0 && <li className="text-slate-600">Cambia la lectura en: {cmp.cambiaLectura.map(nombreTest).join(', ')}.</li>}
                {cmp.sinDato.length > 0 && <li className="text-slate-500">Faltan por repetir: {cmp.sinDato.length}.</li>}
              </ul>
              {cmp.empeora.length > 0 && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-800">Si algo empeora con dolor, revisa la carga de esas regiones antes de progresar.</p>}
            </Card>
          )}
          {g.valoraciones.length > 0 && (
            <Card><h3 className="mb-2 font-semibold">Valoraciones guardadas</h3>
              <ul className="space-y-1">{g.valoraciones.map((v, i) => {
                const dias = diasHastaRetest(v);
                return (
                  <li key={i} className="rounded-lg px-2 py-1 hover:bg-slate-50">
                    <button onClick={() => { setNombre(v.nombre); setRes(v.res); setBase(null); }} className="flex min-h-[36px] w-full items-center justify-between text-left text-sm">
                      <span>{v.nombre}</span><span className="text-xs text-slate-500">{v.fecha} · {nAlterados(v.res)} alterados</span></button>
                    <div className="flex items-center justify-between gap-2">
                      <span className={cx('inline-flex items-center gap-1 text-xs', dias !== null && dias <= 0 ? 'font-semibold text-amber-700' : 'text-slate-500')}><CalendarClock className="h-3.5 w-3.5" />
                        {dias === null ? 'Re-test a las 4 semanas' : dias <= 0 ? 'Toca re-test' : `Re-test en ${dias} días`}</span>
                      <button onClick={() => { setBase(i); setNombre(v.nombre); setRes({}); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="min-h-[36px] rounded-lg px-2 text-xs font-medium text-cobalt-600 hover:bg-cobalt-50">Hacer re-test</button>
                    </div>
                  </li>
                );
              })}</ul>
              <p className="mt-2 text-xs text-slate-500">Se guardan solo en este navegador.</p></Card>
          )}
        </div>
      </div>
    </div>
  );
}
