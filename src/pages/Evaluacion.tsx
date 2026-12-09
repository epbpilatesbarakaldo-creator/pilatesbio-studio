import React, { useMemo, useState } from 'react';
import { Check, GraduationCap, RotateCcw, Search, X } from 'lucide-react';
import { EQUIPOS, PATS, exById } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { RUTAS, Pregunta } from '../data/rutas';
import { CASOS, Caso } from '../data/casos';
import { barajar, preguntasMusculos, permitido, poolClase, corregirClase } from '../engine/evaluacion';
import { ordenar } from '../engine/session';
import { resolver } from '../engine/rules';
import { Badge, Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';
import { PRACTICA_FRASES, REFS_PRACTICA } from '../data/sahrmann';
import { FUENTES_HISTORIA, MITOS_FRASES } from '../data/historia';
import { CasoClaseEscapes } from '../components/Sahrmann';
import { Evidencia } from '../components/Evidencia';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function Test({ id, preguntas, onNota }: { id: string; preguntas: Pregunta[]; onNota: (n: number) => void }) {
  const [resp, setResp] = useState<Record<number, string>>({});
  const [corregido, setCorregido] = useState(false);
  const ops = useMemo(() => preguntas.map((p) => (p.fijas ? p.op : barajar(p.op, id + p.q))), [preguntas, id]);
  const aciertos = preguntas.filter((p, i) => resp[i] === p.op[p.ok]).length;
  return (
    <div className="space-y-4">
      {preguntas.map((p, i) => (
        <fieldset key={i} className="rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold">{i + 1}. {p.q}</legend>
          <div className="mt-2 grid gap-2">
            {ops[i].map((o) => {
              const sel = resp[i] === o, ok = o === p.op[p.ok];
              return (
                <button key={o} disabled={corregido} onClick={() => setResp({ ...resp, [i]: o })}
                  className={cx('min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm', corregido && ok ? 'border-emerald-500 bg-emerald-50' : corregido && sel ? 'border-red-400 bg-red-50' : sel ? 'border-cobalt-600 bg-cobalt-50' : 'border-slate-200 hover:bg-slate-50')}>
                  {o}</button>
              );
            })}
          </div>
          {corregido && <p className="mt-2 text-sm text-slate-600">{resp[i] === p.op[p.ok] ? '✓ ' : '✗ '}{p.exp}</p>}
        </fieldset>
      ))}
      {!corregido ? (
        <button disabled={Object.keys(resp).length < preguntas.length} onClick={() => { setCorregido(true); onNota(Math.round((100 * aciertos) / preguntas.length)); }}
          className="min-h-[44px] rounded-xl bg-cobalt-600 px-5 font-medium text-white disabled:opacity-40">Corregir ({Object.keys(resp).length}/{preguntas.length})</button>
      ) : (
        <div className="flex flex-wrap items-center gap-3"><span className="font-display text-2xl font-bold">{aciertos}/{preguntas.length}</span>
          <button onClick={() => { setResp({}); setCorregido(false); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm"><RotateCcw className="h-4 w-4" />Repetir</button></div>
      )}
    </div>
  );
}

function CasoClinico({ c, onNota }: { c: Caso; onNota: (n: number) => void }) {
  const [est, setEst] = useState('');
  const [dec, setDec] = useState<Record<string, boolean>>({});
  const [clase, setClase] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [res, setRes] = useState<any>(null);
  const pats = PATS.filter((p) => c.pats.includes(p.id));
  const pool = poolClase(c).filter((e) => !q || norm(e.nombre).includes(norm(q)));
  const opcionesEst = useMemo(() => barajar(c.estructura.opciones, c.id), [c]);
  const corregir = () => {
    const pe = est === c.estructura.correcta ? 20 : 0;
    const dd = c.ejercicios.map((id) => ({ id, ok: permitido(id, c).ok === dec[id] }));
    const pd = 40 * dd.filter((x) => x.ok).length / dd.length;
    const cl = corregirClase(clase, c);
    const total = Math.round(pe + pd + 0.4 * cl.nota);
    setRes({ pe, dd, cl, total }); onNota(total);
  };
  const ordenada = ordenar(clase.map((id) => resolver(exById(id), [], { trimestre: 2 }).ok!));
  const listo = est && Object.keys(dec).length === c.ejercicios.length && clase.length > 0;

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-slate-50 p-4"><p>{c.paciente}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">{pats.map((p) => <Badge key={p.id} tono="azul">{p.nombre}</Badge>)}<Badge>Nivel {c.nivel === 1 ? 'básico' : 'intermedio'}</Badge></div></div>

      <section><h3 className="mb-2 font-semibold">1. Localiza la estructura <span className="text-xs font-normal text-slate-500">(20 puntos)</span></h3>
        <p className="mb-2 text-sm">{c.estructura.pregunta}</p>
        <div className="grid gap-2 sm:grid-cols-2">{opcionesEst.map((id) => {
          const n = ESTRUCTURAS.find((e) => e.id === id)?.nombre || id, ok = id === c.estructura.correcta;
          return <button key={id} disabled={!!res} onClick={() => setEst(id)} className={cx('min-h-[44px] rounded-lg border px-3 text-left text-sm', res && ok ? 'border-emerald-500 bg-emerald-50' : res && est === id ? 'border-red-400 bg-red-50' : est === id ? 'border-cobalt-600 bg-cobalt-50' : 'border-slate-200')}>{n}</button>;
        })}</div>
        {res && <p className="mt-2 text-sm text-slate-600">{c.estructura.explicacion} <a href="#anatomia" className="text-cobalt-600">Verla en el atlas 3D</a></p>}
      </section>

      <section><h3 className="mb-2 font-semibold">2. ¿Permitido tal cual? <span className="text-xs font-normal text-slate-500">(40 puntos)</span></h3>
        <ul className="divide-y divide-slate-100">{c.ejercicios.map((id) => {
          const r = res?.dd.find((x: any) => x.id === id), p = permitido(id, c);
          return (
            <li key={id} className="py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">{exById(id).nombre} <span className="text-xs text-slate-500">· {EQUIPOS[exById(id).equipo]}</span></span>
                <div className="flex gap-1.5">
                  {[true, false].map((v) => <button key={String(v)} disabled={!!res} onClick={() => setDec({ ...dec, [id]: v })} aria-pressed={dec[id] === v}
                    className={cx('inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-3 text-sm', dec[id] === v ? (v ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-red-600 bg-red-600 text-white') : 'border-slate-200')}>{v ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}{v ? 'Sí' : 'No'}</button>)}
                </div>
              </div>
              {r && <p className={cx('mt-1 text-xs', r.ok ? 'text-emerald-700' : 'text-red-700')}>{r.ok ? '✓' : '✗'} {p.motivo}</p>}
            </li>
          );
        })}</ul>
      </section>

      <section><h3 className="mb-2 font-semibold">3. Monta la clase: elige entre 6 y 9 ejercicios <span className="text-xs font-normal text-slate-500">(40 puntos)</span></h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="relative mb-2 block"><span className="sr-only">Buscar ejercicio</span><Search className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ejercicio" className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-10 pr-3 text-base" /></label>
            <div className="max-h-[320px] overflow-y-auto rounded-lg border border-slate-100">{pool.map((e) => (
              <label key={e.id} className="flex min-h-[40px] cursor-pointer items-center gap-2 border-b border-slate-50 px-2 text-sm">
                <input type="checkbox" disabled={!!res} className="h-5 w-5 accent-cobalt-600" checked={clase.includes(e.id)} onChange={() => setClase(clase.includes(e.id) ? clase.filter((x) => x !== e.id) : [...clase, e.id])} />
                <span className="min-w-0 flex-1">{e.nombre}</span><span className="text-xs text-slate-500">{EQUIPOS[e.equipo]}</span></label>
            ))}</div>
          </div>
          <div><div className="mb-2 text-sm font-medium">Tu clase ordenada por posición ({clase.length})</div>
            <ol className="list-decimal space-y-1 pl-5 text-sm">{ordenada.map((r) => <li key={r.id}>{r.nombre}</li>)}</ol>
            {res && <ul className="mt-3 space-y-1">{res.cl.fb.map((f: any) => <li key={f.txt} className={cx('text-sm', f.ok ? 'text-emerald-700' : 'text-red-700')}>{f.ok ? '✓' : '✗'} {f.txt}</li>)}</ul>}
          </div>
        </div>
      </section>

      {!res ? <button disabled={!listo} onClick={corregir} className="min-h-[48px] w-full rounded-xl bg-cobalt-600 font-medium text-white disabled:opacity-40 sm:w-auto sm:px-6">Corregir caso</button>
        : <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-900 p-4 text-white"><span className="font-display text-3xl font-bold">{res.total}/100</span>
          <span className="text-sm text-slate-300">Estructura {res.pe} · Decisiones {Math.round(res.dd.filter((x: any) => x.ok).length * 5)} · Clase {Math.round(0.4 * res.cl.nota)}</span>
          <button onClick={() => { setEst(''); setDec({}); setClase([]); setRes(null); }} className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/30 px-3 text-sm"><RotateCcw className="h-4 w-4" />Repetir</button></div>}
    </div>
  );
}

export default function Evaluacion({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [casoSel, setCasoSel] = useState('');
  const [semilla, setSemilla] = useState(() => String(Date.now()));
  const tab = g.evalTab;
  const guardar = (k: string, n: number) => setG({ notas: { ...g.notas, [k]: Math.max(n, g.notas[k] ?? 0) } });
  const testId = g.testSel || RUTAS[0].id;
  const preguntas = useMemo(() => testId === 'musculos' ? preguntasMusculos(8, semilla) : RUTAS.find((r) => r.id === testId)!.test, [testId, semilla]);
  const caso = CASOS.find((c) => c.id === casoSel);

  return (
    <div>
      <Titulo icon={GraduationCap} sub="Tests por ruta y de músculos con nota, y casos clínicos donde localizas la estructura, decides qué ejercicios están permitidos y montas la clase. Todo se corrige con las mismas reglas del generador.">Tests y casos clínicos</Titulo>
      <div className="mb-4 flex rounded-xl bg-slate-100 p-1 sm:w-fit">
        {[['tests', 'Tests'], ['casos', 'Casos clínicos'], ['escapes', 'Por dónde se escapa'], ['historia', 'Historia y mitos']].map(([k, l]) => <button key={k} onClick={() => setG({ evalTab: k })} aria-pressed={tab === k} className={cx('min-h-[40px] flex-1 rounded-lg px-5 text-sm font-medium', tab === k ? 'bg-white shadow' : 'text-slate-600')}>{l}</button>)}
      </div>
      {tab === 'historia' ? (
        <Card className="max-w-3xl"><h2 className="font-display text-xl font-semibold">Joseph Pilates: ¿verdad, falso o depende?</h2>
          <p className="mb-3 mt-1 text-sm text-slate-600">Leyendas que se repiten en los estudios, contrastadas con lo documentado. La historia completa está en Enseñar.{g.notas.historia_mitos !== undefined && <> Tu mejor nota: <b>{g.notas.historia_mitos} %</b>.</>}</p>
          <Test id="historia_mitos" preguntas={MITOS_FRASES} onNota={(n) => guardar('historia_mitos', n)} />
          <p className="mt-4 text-xs text-slate-500">Fuentes: {FUENTES_HISTORIA.map((f) => f.t).join(' · ')}.</p></Card>
      ) : tab === 'escapes' ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card><h2 className="font-display text-xl font-semibold">¿Verdad, falso o depende?</h2>
            <p className="mb-3 mt-1 text-sm text-slate-600">Frases que se oyen en cualquier estudio, contrastadas con Sahrmann y con los estudios.{g.notas.escapes_frases !== undefined && <> Tu mejor nota: <b>{g.notas.escapes_frases} %</b>.</>}</p>
            <Test id="escapes_frases" preguntas={PRACTICA_FRASES} onNota={(n) => guardar('escapes_frases', n)} />
            <Evidencia ids={REFS_PRACTICA} className="mt-4" /></Card>
          <Card><CasoClaseEscapes onNota={(n) => guardar('escapes_caso', n)} />
            {g.notas.escapes_caso !== undefined && <p className="mt-3 text-sm text-slate-600">Tu mejor nota en el caso: <b>{g.notas.escapes_caso} %</b>.</p>}</Card>
        </div>
      ) : tab === 'tests' ? (
        <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <Card className="h-fit"><div className="space-y-1">
            {[...RUTAS.map((r) => ({ id: r.id, l: r.titulo })), { id: 'musculos', l: 'Músculos (aleatorio)' }].map((t) => (
              <button key={t.id} onClick={() => { setG({ testSel: t.id }); setSemilla(String(Date.now())); }} aria-pressed={testId === t.id}
                className={cx('flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-left text-sm', testId === t.id ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>
                {t.l}{g.notas[t.id] !== undefined && <Badge tono={g.notas[t.id] >= 75 ? 'verde' : 'ambar'}>{g.notas[t.id]} %</Badge>}</button>
            ))}</div></Card>
          <Card><Test key={testId + semilla} id={testId + semilla} preguntas={preguntas} onNota={(n) => guardar(testId, n)} /></Card>
        </div>
      ) : caso ? (
        <div>
          <button onClick={() => setCasoSel('')} className="mb-3 min-h-[40px] text-sm font-medium text-cobalt-600">← Todos los casos</button>
          <Card><h2 className="mb-3 font-display text-xl font-semibold">{caso.titulo}</h2><CasoClinico key={caso.id} c={caso} onNota={(n) => guardar('caso_' + caso.id, n)} /></Card>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CASOS.map((c, i) => (
            <button key={c.id} onClick={() => setCasoSel(c.id)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-cobalt-500">
              <div className="flex justify-between gap-2"><span className="text-sm font-bold text-cobalt-600">Caso {i + 1}</span>{g.notas['caso_' + c.id] !== undefined && <Badge tono={g.notas['caso_' + c.id] >= 75 ? 'verde' : 'ambar'}>{g.notas['caso_' + c.id]}/100</Badge>}</div>
              <h3 className="mt-1 font-display font-semibold">{c.titulo}</h3><p className="mt-1 line-clamp-3 text-sm text-slate-600">{c.paciente}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
