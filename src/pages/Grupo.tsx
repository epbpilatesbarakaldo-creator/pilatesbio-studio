import React, { useMemo, useState } from 'react';
import { Users, Plus, X, Shuffle, Play, RefreshCw, Check, AlertTriangle, ArrowRightLeft, Ban, Sliders, Activity } from 'lucide-react';
import { EQUIPOS, NIVELES, PATS } from '../data';
import { generar, ordenar, type Config } from '../engine/session';
import { ajusteDe, alternativaGrupo, reconstruir, textoMaquina, type Alumno, type Estado } from '../engine/grupo';
import { txtMuelles, muellesDe } from '../engine/comparar';
import { claseDesde } from './Directo';
import { Badge, BotonCopiar, Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';

const ESTILO: Record<Estado, { c: string; t: string; I: any }> = {
  igual: { c: 'bg-slate-100 text-slate-600', t: 'Igual', I: Check },
  cuidado: { c: 'bg-amber-100 text-amber-900', t: 'Con cuidado', I: AlertTriangle },
  variante: { c: 'bg-sky-100 text-sky-900', t: 'Versión adaptada', I: Sliders },
  cambia: { c: 'bg-violet-100 text-violet-900', t: 'Otro ejercicio', I: ArrowRightLeft },
  no: { c: 'bg-red-100 text-red-900', t: 'No lo hace', I: Ban },
};
const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];

export default function Grupo({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const alumnos: Alumno[] = g.grupoAlumnos || [];
  const [nuevoPat, setNuevoPat] = useState<Record<string, string>>({});
  const cfg: Config = { equipos: g.equipos, nivel: g.nivel, duracion: g.duracion, pats: [], ctx: { trimestre: 2 }, tipo: g.tipoClase || undefined };
  const items = useMemo(() => ordenar(reconstruir(g.grupoClase || [])), [g.grupoClase]);
  const tabla = useMemo(() => items.map((r) => ({ r, aj: alumnos.map((a) => ajusteDe(r, a, cfg, items)) })), [items, alumnos, g.equipos, g.nivel]);

  const setAlumnos = (a: Alumno[]) => setG({ grupoAlumnos: a });
  const anadir = () => setAlumnos([...alumnos, { id: Math.random().toString(36).slice(2, 8), nombre: `Alumno ${alumnos.length + 1}`, pats: [] }]);
  const cambiar = (id: string, p: Partial<Alumno>) => setAlumnos(alumnos.map((a) => (a.id === id ? { ...a, ...p } : a)));
  const crear = () => setG({ grupoClase: generar(cfg).items.map((r) => ({ id: r.id, variante: r.variante })) });
  const sustituir = (key: string) => {
    const r = items.find((x) => x.key === key); if (!r) return;
    const o = alternativaGrupo(r, items, cfg, alumnos); if (!o) return;
    setG({ grupoClase: items.map((x) => (x.key === key ? { id: o.id, variante: o.variante } : { id: x.id, variante: x.variante })) });
  };
  const notas = (aj: ReturnType<typeof ajusteDe>[]) => aj.filter((x) => x.estado !== 'igual').map((x) => `${x.alumno.nombre}: ${x.frase}${x.maquina ? ` (${textoMaquina(x.maquina)})` : ''}`);

  const texto = () => [`CLASE EN GRUPO · ${g.duracion} min · ${NIVELES[g.nivel]}`, `Alumnos: ${alumnos.map((a) => a.nombre).join(', ')}`, '',
    ...tabla.flatMap(({ r, aj }, i) => [`${i + 1}. ${r.nombre} [${EQUIPOS[r.base.equipo]}] — ${r.base.dosis}`, ...notas(aj).map((n) => `   → ${n}`)])].join('\n');

  const cambiosPor = (a: Alumno) => tabla.filter(({ aj }) => aj.find((x) => x.alumno.id === a.id)?.estado !== 'igual').length;

  return (
    <div>
      <Titulo icon={Users} sub="Una sola clase para todo el grupo y, en cada ejercicio, qué hace distinto cada alumno, con frases sencillas para decírselo en clase. Usa iniciales o un alias: los datos se guardan solo en este dispositivo.">Clase en grupo</Titulo>

      <Card className="mb-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-semibold">1. Alumnos del grupo</h2>
          <button onClick={anadir} disabled={alumnos.length >= 12} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 font-medium hover:border-cobalt-500 disabled:opacity-40"><Plus className="h-4 w-4" />Añadir alumno</button></div>
        {!alumnos.length && <p className="text-sm text-slate-600">Añade los alumnos de la clase. Los que no tienen ninguna patología hacen la clase tal cual.</p>}
        <ul className="space-y-3">{alumnos.map((a) => (
          <li key={a.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`n-${a.id}`}>Nombre o iniciales</label>
              <input id={`n-${a.id}`} value={a.nombre} onChange={(e) => cambiar(a.id, { nombre: e.target.value.slice(0, 24) })} className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-base font-medium sm:max-w-[220px]" />
              {a.pats.includes('embarazo') && <select aria-label="Trimestre" value={a.trimestre ?? 2} onChange={(e) => cambiar(a.id, { trimestre: Number(e.target.value) })} className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 text-base">
                {[1, 2, 3].map((t) => <option key={t} value={t}>{t}.º trim.</option>)}</select>}
              <button onClick={() => setAlumnos(alumnos.filter((x) => x.id !== a.id))} aria-label={`Quitar a ${a.nombre}`} className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {a.pats.map((pid) => <span key={pid} className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-cobalt-50 py-1 pl-3 pr-1 text-sm text-cobalt-800">{PATS.find((p) => p.id === pid)?.nombre}
                <button onClick={() => cambiar(a.id, { pats: a.pats.filter((x) => x !== pid) })} aria-label="Quitar" className="grid h-6 w-6 place-items-center rounded-full hover:bg-cobalt-100"><X className="h-3.5 w-3.5" /></button></span>)}
              <label className="sr-only" htmlFor={`p-${a.id}`}>Añadir patología</label>
              <select id={`p-${a.id}`} value={nuevoPat[a.id] || ''} onChange={(e) => { const v = e.target.value; if (v && !a.pats.includes(v)) cambiar(a.id, { pats: [...a.pats, v] }); setNuevoPat({ ...nuevoPat, [a.id]: '' }); }}
                className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-2 text-base sm:w-auto sm:min-w-[240px]">
                <option value="">+ Añadir patología o situación…</option>
                {REGIONES.map((reg) => <optgroup key={reg} label={reg}>{PATS.filter((p) => p.region === reg).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>)}
              </select>
            </div>
            {items.length > 0 && <p className="mt-1.5 text-xs text-slate-500">{a.pats.length ? `Cambia algo en ${cambiosPor(a)} de ${items.length} ejercicios` : 'Hace la clase tal cual'}</p>}
          </li>))}</ul>
      </Card>

      <Card className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-display text-lg font-semibold">2. Clase</h2><p className="text-sm text-slate-600">{g.duracion} min · {NIVELES[g.nivel]} · {g.equipos.map((e) => EQUIPOS[e]).join(', ')} <a href="#generador" className="text-cobalt-600 underline-offset-2 hover:underline">(cambiar en el generador)</a></p></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={crear} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700">{items.length ? <RefreshCw className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{items.length ? 'Nueva clase' : 'Crear clase'}</button>
            {items.length > 0 && <>
              <BotonCopiar texto={texto} label="Copiar" />
              <a href="#directo" onClick={() => setG({ directo: { ...claseDesde('Clase en grupo', 'grupo', g.duracion, []), items: tabla.map(({ r, aj }) => ({ id: r.id, variante: r.variante, nombre: r.nombre, prec: notas(aj) })) } })}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 font-medium text-white hover:bg-emerald-700"><Play className="h-4 w-4" />Dar en directo</a></>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">{(Object.keys(ESTILO) as Estado[]).map((k) => { const { c, t, I } = ESTILO[k]; return <span key={k} className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1', c)}><I className="h-3.5 w-3.5" />{t}</span>; })}</div>
      </Card>

      {items.length > 0 && <ol className="space-y-3">{tabla.map(({ r, aj }, i) => {
        const dist = aj.filter((x) => x.estado !== 'igual');
        const muchos = aj.filter((x) => x.estado === 'cambia' || x.estado === 'no').length >= 2 || dist.length >= Math.max(2, Math.ceil(alumnos.length / 2));
        return (
          <li key={r.key}><Card>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><div className="text-xs text-slate-500">{i + 1} · {EQUIPOS[r.base.equipo]} · {r.base.dosis}{r.base.muelles?.length ? ` · muelles ${txtMuelles(muellesDe(r.base))}` : ''}</div><div className="font-display text-lg font-semibold">{r.nombre}</div></div>
              {muchos && <button onClick={() => sustituir(r.key)} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium hover:border-cobalt-500"><Shuffle className="h-4 w-4" />Cambiar por uno que sirva a todos</button>}
            </div>
            {!alumnos.length ? null : dist.length === 0 ? <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-emerald-700"><Check className="h-4 w-4" />Todo el grupo lo hace igual</p> :
              <ul className="mt-2 space-y-1.5">{dist.map((x) => { const { c, I } = ESTILO[x.estado]; return (
                <li key={x.alumno.id} className={cx('flex flex-wrap items-start gap-x-2 gap-y-0.5 rounded-lg px-3 py-2 text-sm', c)}>
                  <I className="mt-0.5 h-4 w-4 shrink-0" /><b>{x.alumno.nombre}:</b><span className="min-w-0 flex-1">{x.frase}</span>
                  {x.maquina && <span className="flex w-full items-start gap-1.5 pl-6 text-xs font-medium"><Activity className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{[...x.maquina.extra, x.maquina.muelles ? `Muelles: ${x.maquina.muelles}` : ''].filter(Boolean).join(' · ')}{(x.maquina.extra.length || x.maquina.muelles) ? ' → ' : ''}<b>−{Math.abs(x.maquina.delta)} %</b> en {x.maquina.zona}</span></span>}
                  {x.tecnico.length > 0 && <details className="w-full pl-6 text-xs opacity-80"><summary className="cursor-pointer">Detalle para el instructor</summary>{x.tecnico.map((t) => <p key={t}>{t}</p>)}</details>}
                </li>); })}
                {dist.length < alumnos.length && <li className="pl-3 text-xs text-slate-500">El resto: igual que el grupo.</li>}
              </ul>}
          </Card></li>);
      })}</ol>}
      {!items.length && <p className="text-center text-sm text-slate-500">Añade los alumnos y pulsa «Crear clase».</p>}
    </div>
  );
}
