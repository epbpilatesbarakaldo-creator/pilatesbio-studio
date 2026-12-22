import React, { useMemo, useState } from 'react';
import { Activity, AlertTriangle, BookOpenCheck, ClipboardList, GraduationCap, Search, Stethoscope, Target, Bone, Play } from 'lucide-react';
import { EQUIPOS, EX, NIVELES, PATS, exById } from '../data';
import { ESTRUCTURAS } from '../data/anatomy';
import { CASOS_RESUELTOS, CasoResuelto } from '../data/casosResueltos';
import { resolver } from '../engine/rules';
import { claseDesde } from './Directo';
import { Evidencia } from '../components/Evidencia';
import { EVIDENCIA_PAT } from '../data/evidencia';
import { mejorEjemplo } from '../engine/comparar';
import { Badge, BotonCopiar, Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';
import { DireccionesPat } from '../components/Sahrmann';
import { BotonFichas, VerFicha } from '../components/FichaSala';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];
const COLOR_MUELLE: Record<string, string> = { verde: 'bg-[#2f8f4e]', rojo: 'bg-[#d93d31]', azul: 'bg-[#2a5d8f]', amarillo: 'bg-[#e0b400]' };
const COLOR_FASE = ['border-sky-400', 'border-cobalt-500', 'border-emerald-500'];

const patDe = (c: CasoResuelto) => PATS.find((p) => p.id === c.pat);
const SIMS = EX.filter((e: any) => e.biomecanica?.simulador);

function EjemploAB({ c, setG }: { c: CasoResuelto; setG: (p: Partial<Global>) => void }) {
  const m = useMemo(() => mejorEjemplo(SIMS, patDe(c), { trimestre: c.trimestre ?? 2 }), [c.id]);
  if (!m) return null;
  return (
    <a href="#simulador" onClick={() => setG({ simEx: m.ex.id, simPat: c.pat, simModo: 'ab', ...(c.trimestre ? { trimestre: c.trimestre } : {}) })}
      className="mt-3 flex min-h-[48px] items-center gap-3 rounded-xl border border-cobalt-100 bg-cobalt-50/60 p-3 text-sm hover:border-cobalt-300">
      <Activity className="h-5 w-5 shrink-0 text-cobalt-600" />
      <span className="min-w-0 flex-1"><b>Compáralo en el simulador:</b> {m.ex.nombre} estándar frente a adaptado{m.rescata ? ' (pasa de excluido a permitido)' : ''}</span>
      {m.delta !== 0 && <span className={cx('shrink-0 font-display text-lg font-bold tabular-nums', m.delta < 0 ? 'text-emerald-600' : 'text-slate-600')}>{m.delta > 0 ? '+' : '−'}{Math.abs(m.delta)} %</span>}
    </a>
  );
}
const estDe = (id: string) => ESTRUCTURAS.find((e) => e.id === id);

function filas(c: CasoResuelto, ids: string[]) {
  const pat = patDe(c);
  return ids.map((id) => {
    const e = exById(id);
    const r = resolver(e, [pat], { trimestre: c.trimestre ?? 2 }).ok;
    return { e, nombre: r?.nombre || e.nombre, precauciones: r?.precauciones || [] };
  });
}

function textoPrograma(c: CasoResuelto) {
  const l = [`${c.titulo.toUpperCase()}`, c.paciente, '', `Razonamiento: ${c.razonamiento}`, ''];
  c.fases.forEach((f) => {
    l.push(`${f.nombre} (semanas ${f.semanas}) — ${f.objetivo}`);
    filas(c, f.ejercicios).forEach(({ e, nombre, precauciones }) => {
      l.push(`  • ${nombre} [${EQUIPOS[e.equipo]}] — ${e.dosis}${e.muelles?.length ? ` · muelles ${e.muelles.map((m: any) => `${m.n} ${m.color}`).join(' + ')}` : ''}`);
      precauciones.forEach((p) => l.push(`      ⚠ ${p.txt}`));
    });
    l.push(`  Criterio para avanzar: ${f.criterio}`, '');
  });
  const b = patDe(c)?.banderas_rojas;
  if (b?.length) l.push(`Derivar si: ${b.join('; ')}`);
  return l.join('\n');
}

function Detalle({ c, g, setG }: { c: CasoResuelto; g: Global; setG: (p: Partial<Global>) => void }) {
  const pat = patDe(c);
  const est = estDe(c.estructura.correcta);
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div><Badge tono="azul">{pat?.region}</Badge><h2 className="mt-1 font-display text-xl font-semibold">{c.titulo}</h2></div>
          <div className="flex flex-wrap gap-2"><BotonFichas principal ids={[c.pat]} label="Imprimir ficha de sala" /><BotonCopiar texto={() => textoPrograma(c)} label="Copiar programa" /></div>
        </div>
        <p className="mt-2 text-slate-700">{c.paciente}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div><div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800"><Stethoscope className="h-4 w-4 text-cobalt-600" />Hallazgos de la valoración</div>
            <ul className="ml-5 list-disc space-y-0.5 text-sm text-slate-700">{c.hallazgos.map((h) => <li key={h}>{h}</li>)}</ul></div>
          <div><div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800"><Target className="h-4 w-4 text-cobalt-600" />Razonamiento clínico</div>
            <p className="text-sm text-slate-700">{c.razonamiento}</p></div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm">
          <Bone className="h-4 w-4 text-slate-500" /><span className="font-medium">Estructura clave:</span>
          <a href="#anatomia" onClick={() => setG({ atlasSel: c.estructura.correcta, atlasModo: 'estructuras' })} className="font-semibold text-cobalt-700 underline-offset-2 hover:underline">{est?.nombre}</a>
          <span className="text-slate-600">— {c.estructura.explicacion}</span>
        </div>
        {!!pat?.banderas_rojas?.length && <div className="mt-3 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div><b>Derivar al médico si aparece:</b> {pat.banderas_rojas.join(' · ')}</div></div>}
        <DireccionesPat patIds={[c.pat]} className="mt-3" />
        <EjemploAB c={c} setG={setG} />
        <Evidencia ids={EVIDENCIA_PAT[c.pat]} className="mt-3" />
        <VerFicha id={c.pat} className="mt-3" />
      </Card>

      {c.fases.map((f, i) => (
        <Card key={i} className={cx('border-l-4', COLOR_FASE[i])}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-semibold">{f.nombre}</h3>
            <span className="text-sm text-slate-500">{/^\d/.test(f.semanas) ? `Semanas ${f.semanas}` : f.semanas}</span>
          </div>
          <p className="text-sm text-slate-700"><b>Objetivo:</b> {f.objetivo}</p>
          <ul className="mt-3 divide-y divide-slate-100">
            {filas(c, f.ejercicios).map(({ e, nombre, precauciones }) => (
              <li key={e.id} className="py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <a href="#biomecanica" onClick={() => setG({ exFicha: e.id })} className="font-medium text-slate-900 hover:text-cobalt-700">{nombre}</a>
                  <Badge>{EQUIPOS[e.equipo]}</Badge><Badge tono={e.nivel === 1 ? 'verde' : e.nivel === 2 ? 'ambar' : 'rojo'}>{NIVELES[e.nivel]}</Badge>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                  <span>{e.dosis}</span>
                  {e.muelles?.length > 0 && <span className="inline-flex items-center gap-1">{e.muelles.map((m: any, k: number) => <span key={k} className="inline-flex items-center gap-0.5">{Array.from({ length: m.n }).map((_, j) => <span key={j} className={cx('h-2.5 w-2.5 rounded-full', COLOR_MUELLE[m.color])} />)}<span className="ml-0.5">{m.n} {m.color}</span></span>)}</span>}
                  <span>{e.respiracion?.map((r: any) => `${r.fase === 'inhala' ? 'Inhala' : 'Exhala'}: ${r.accion}`).join(' · ')}</span>
                </div>
                {precauciones.map((p, k) => <p key={k} className="mt-1 text-xs text-amber-800">⚠ {p.txt}</p>)}
              </li>
            ))}
          </ul>
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"><b>Criterio para avanzar:</b> {f.criterio}</p>
          <a href="#directo" onClick={() => { const pat = patDe(c); setG({ directo: claseDesde(`${pat?.nombre} · ${f.nombre}`, 'casos', 20,
              f.ejercicios.map((id) => resolver(exById(id), [pat], { trimestre: c.trimestre ?? 2 }).ok!).filter(Boolean), [pat], c.trimestre ?? 2) }); }}
            className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white hover:bg-emerald-700"><Play className="h-4 w-4" />Dar esta fase en directo</a>
        </Card>
      ))}

      <div className="flex flex-wrap gap-2">
        <a href="#generador" onClick={() => setG({ pats: [c.pat], ...(c.trimestre ? { trimestre: c.trimestre } : {}) })} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700"><ClipboardList className="h-4 w-4" />Generar una clase para este caso</a>
        <a href="#evaluacion" onClick={() => setG({ evalTab: 'casos' })} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 font-medium hover:border-cobalt-500"><GraduationCap className="h-4 w-4" />Practicar en casos clínicos</a>
      </div>
    </div>
  );
}

export default function CasosResueltos({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [q, setQ] = useState('');
  const sel = CASOS_RESUELTOS.find((c) => c.id === g.casoResSel) || CASOS_RESUELTOS[0];
  const lista = useMemo(() => {
    const n = norm(q);
    return CASOS_RESUELTOS.filter((c) => !n || norm(c.titulo + ' ' + (patDe(c)?.nombre || '') + ' ' + (patDe(c)?.alias || []).join(' ')).includes(n));
  }, [q]);
  const abrir = (id: string) => { setG({ casoResSel: id }); setTimeout(() => { if (window.innerWidth < 1024) document.getElementById('caso-detalle')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };

  return (
    <div>
      <Titulo icon={BookOpenCheck} sub={`${CASOS_RESUELTOS.length} casos resueltos, uno por patología: valoración, razonamiento y programa en tres fases con criterios para avanzar. Cada ejercicio está validado con el motor de reglas y muestra sus precauciones. De cada patología puedes imprimir la ficha de sala en una página.`}>Casos resueltos</Titulo>
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit lg:sticky lg:top-4">
          <label htmlFor="buscar-caso" className="sr-only">Buscar caso</label>
          <div className="relative mb-3"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input id="buscar-caso" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar patología" className="min-h-[44px] w-full rounded-xl border border-slate-200 pl-9 pr-3 text-base" /></div>
          <div className="max-h-[38vh] space-y-3 overflow-y-auto lg:max-h-[70vh]">
            {REGIONES.map((reg) => {
              const cs = lista.filter((c) => patDe(c)?.region === reg);
              if (!cs.length) return null;
              return <div key={reg}><div className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{reg}</div>
                {cs.map((c) => <button key={c.id} onClick={() => abrir(c.id)} aria-pressed={sel.id === c.id}
                  className={cx('block min-h-[40px] w-full rounded-lg px-3 py-1.5 text-left text-sm', sel.id === c.id ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>{patDe(c)?.nombre}</button>)}</div>;
            })}
            {!lista.length && <p className="px-1 text-sm text-slate-500">Sin resultados.</p>}
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3"><BotonFichas ids={CASOS_RESUELTOS.map((c) => c.pat)} label={`Imprimir las ${CASOS_RESUELTOS.length} fichas`} className="w-full justify-center" />
            <p className="mt-1 text-xs text-slate-500">Una página A4 por patología, para la carpeta de la sala. En la ventana de impresión también puedes guardarlas en PDF.</p></div>
        </Card>
        <div id="caso-detalle" className="scroll-mt-4"><Detalle key={sel.id} c={sel} g={g} setG={setG} /></div>
      </div>
    </div>
  );
}
