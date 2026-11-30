import React, { useMemo, useState } from 'react';
import { Users, Plus, X, Shuffle, Play, RefreshCw, Check, AlertTriangle, ArrowRightLeft, Ban, Sliders, Activity, ClipboardList, Printer, ArrowLeft } from 'lucide-react';
import { EQUIPOS, NIVELES, PATS } from '../data';
import { generar, ordenar, type Config } from '../engine/session';
import { ajusteDe, alternativaGrupo, camaDe, hojaCama, reconstruir, textoMaquina, type Alumno, type Estado } from '../engine/grupo';
import type { Resuelto } from '../engine/rules';
import { txtMuelles, muellesDe } from '../engine/comparar';
import { claseDesde } from './Directo';
import { Badge, BotonCopiar, Card, Titulo, cx } from '../components/ui';
import { COLORES } from '../data';
import type { Global } from '../App';

const ESTILO: Record<Estado, { c: string; t: string; I: any }> = {
  igual: { c: 'bg-slate-100 text-slate-600', t: 'Igual', I: Check },
  cuidado: { c: 'bg-amber-100 text-amber-900', t: 'Con cuidado', I: AlertTriangle },
  variante: { c: 'bg-sky-100 text-sky-900', t: 'Versión adaptada', I: Sliders },
  cambia: { c: 'bg-violet-100 text-violet-900', t: 'Otro ejercicio', I: ArrowRightLeft },
  no: { c: 'bg-red-100 text-red-900', t: 'No lo hace', I: Ban },
};
const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];

const HEX: Record<string, string> = Object.fromEntries(COLORES.map((c) => [c.nombre.toLowerCase(), c.hex]));
/** «2 rojo + 1 azul» con los colores reales de los muelles */
function Muelles({ t, fuerte }: { t?: string; fuerte?: boolean }) {
  if (!t) return <span className="text-slate-400">—</span>;
  return <span className={cx('inline-flex flex-wrap items-center gap-x-2 gap-y-0.5', fuerte && 'font-semibold')}>{t.split(' + ').map((p) => {
    const [n, c] = p.split(' ');
    return <span key={p} className="inline-flex items-center gap-1 whitespace-nowrap"><span className="h-3 w-3 rounded-full ring-1 ring-black/10 print:border print:border-black" style={{ background: HEX[c] || '#999' }} />{n} {c}</span>;
  })}</span>;
}

function HojaMontaje({ items, alumnos, cfg, duracion, onVolver }: { items: Resuelto[]; alumnos: Alumno[]; cfg: Config; duracion: number; onVolver: () => void }) {
  const orden = [...alumnos].sort((a, b) => camaDe(alumnos, a) - camaDe(alumnos, b));
  const hojas = orden.map((a) => ({ a, cama: camaDe(alumnos, a), filas: hojaCama(items, a, cfg) }));
  const conMuelles = items.map((r, i) => ({ r, i })).filter(({ r, i }) => r.base.muelles?.length || hojas.some((h) => h.filas[i].muelles));
  const f0 = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = f0.charAt(0).toUpperCase() + f0.slice(1);
  const texto = () => [`HOJA DE MONTAJE · ${fecha} · ${duracion} min`, '',
    ...hojas.flatMap(({ a, cama, filas }) => [`CAMA ${cama} · ${a.nombre}${a.pats.length ? ` (${a.pats.map((id) => PATS.find((p) => p.id === id)?.nombre).join(', ')})` : ''}`,
      ...filas.map((f) => `  ${f.n}. ${f.ejercicio}${f.muelles ? ` · ${f.muelles}${f.muellesCambian ? ' (CAMBIA)' : ''}` : ''}${f.ajustes.length ? ` · ${f.ajustes.join(' · ')}` : ''}${f.nota ? ` · ${f.nota}` : ''}`), ''])].join('\n');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button onClick={onVolver} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 font-medium hover:border-cobalt-500"><ArrowLeft className="h-4 w-4" />Volver a la clase</button>
        <button onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700"><Printer className="h-4 w-4" />Imprimir</button>
        <BotonCopiar texto={texto} label="Copiar" />
      </div>
      <div><h2 className="font-display text-2xl font-bold">Hoja de montaje</h2><p className="text-sm text-slate-600">{fecha} · {duracion} min · {alumnos.length} alumnos</p></div>

      {conMuelles.length > 0 && <Card className="break-inside-avoid">
        <h3 className="mb-2 font-display text-lg font-semibold">Muelles por cama</h3>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            <thead><tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th className="py-2 pr-3 font-medium">Ejercicio</th><th className="py-2 pr-3 font-medium">Grupo</th>
              {hojas.map(({ a, cama }) => <th key={a.id} className="py-2 pr-3 font-medium">Cama {cama}<span className="block font-normal text-slate-700">{a.nombre}</span></th>)}
            </tr></thead>
            <tbody>{conMuelles.map(({ r, i }) => (
              <tr key={r.key} className="border-b border-slate-100 align-top">
                <td className="py-2 pr-3"><span className="text-slate-400">{i + 1}.</span> {r.nombre}<span className="block text-xs text-slate-500">{EQUIPOS[r.base.equipo]}</span></td>
                <td className="py-2 pr-3"><Muelles t={r.base.muelles?.length ? txtMuelles(muellesDe(r.base)) : undefined} /></td>
                {hojas.map(({ a, filas }) => { const f = filas[i]; return (
                  <td key={a.id} className={cx('py-2 pr-3', f.muellesCambian && 'bg-emerald-50 print:bg-transparent')}>
                    {f.estado === 'no' ? <span className="text-red-700">No lo hace</span> : <>
                      {f.estado === 'cambia' && <span className="block text-xs font-medium text-violet-800">{f.ejercicio}</span>}
                      <Muelles t={f.muelles} fuerte={f.muellesCambian} />
                      {f.ajustes.filter((x) => !x.startsWith('muelles')).map((x) => <span key={x} className="mt-0.5 block text-xs text-emerald-800">{x}</span>)}
                    </>}
                  </td>); })}
              </tr>))}</tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">En verde, las camas que cambian respecto al grupo.</p>
      </Card>}

      <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
        {hojas.map(({ a, cama, filas }) => (
          <Card key={a.id} className="break-inside-avoid">
            <div className="mb-2 flex items-baseline justify-between gap-2"><h3 className="font-display text-lg font-semibold">Cama {cama} · {a.nombre}</h3>
              <span className="text-xs text-slate-500">{filas.filter((f) => f.estado !== 'igual').length} cambios</span></div>
            {a.pats.length > 0 && <p className="mb-2 text-xs text-slate-600">{a.pats.map((id) => PATS.find((p) => p.id === id)?.nombre).join(' · ')}</p>}
            <ol className="divide-y divide-slate-100 text-sm">{filas.map((f) => (
              <li key={f.n} className="flex gap-2 py-1.5">
                <span className="w-5 shrink-0 text-right text-slate-400">{f.n}.</span>
                <div className="min-w-0 flex-1">
                  <div className={cx(f.estado === 'cambia' && 'font-semibold text-violet-800', f.estado === 'no' && 'text-red-700 line-through')}>{f.ejercicio}</div>
                  {f.estado === 'no' && <div className="text-xs text-red-700">{f.nota}</div>}
                  {f.muelles && <div className="mt-0.5 text-xs"><Muelles t={f.muelles} fuerte={f.muellesCambian} /></div>}
                  {f.ajustes.map((x) => <div key={x} className="text-xs text-emerald-800">{x}</div>)}
                  {f.nota && f.estado === 'cuidado' && <div className="text-xs text-amber-800">{f.nota}</div>}
                </div>
              </li>))}</ol>
          </Card>))}
      </div>
    </div>
  );
}

export default function Grupo({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const alumnos: Alumno[] = g.grupoAlumnos || [];
  const [nuevoPat, setNuevoPat] = useState<Record<string, string>>({});
  const [hoja, setHoja] = useState(false);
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

  if (hoja && items.length && alumnos.length) return <HojaMontaje items={items} alumnos={alumnos} cfg={cfg} duracion={g.duracion} onVolver={() => setHoja(false)} />;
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
              <select aria-label={`Cama de ${a.nombre}`} value={camaDe(alumnos, a)} onChange={(e) => cambiar(a.id, { cama: Number(e.target.value) })} className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 text-base">
                {Array.from({ length: 12 }, (_, k) => k + 1).map((k) => <option key={k} value={k}>Cama {k}</option>)}</select>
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
              {alumnos.length > 0 && <button onClick={() => setHoja(true)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 font-medium hover:border-cobalt-500"><ClipboardList className="h-4 w-4" />Hoja de montaje</button>}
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
