import React from 'react';
import { CheckCircle2, Circle, Ear, Eye, GraduationCap, Hand, Lightbulb, Target, AlertTriangle } from 'lucide-react';
import { EQUIPOS, exById } from '../data';
import { FUNDAMENTOS, ejerciciosQueNecesitan } from '../engine/ensenar';
import { Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';
import { HistoriaPilates } from '../components/Historia';

const ICONO = { verbal: Ear, imagen: Eye, tactil: Hand } as const;
const ETQ = { verbal: 'Verbal', imagen: 'Imagen', tactil: 'Táctil' } as const;

export default function Ensenar({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const f = FUNDAMENTOS.find((x) => x.id === g.fundSel) || FUNDAMENTOS[0];
  const hechos = g.fundHechos || [];
  const necesitan = ejerciciosQueNecesitan(f.id);
  const marcar = () => setG({ fundHechos: hechos.includes(f.id) ? hechos.filter((x) => x !== f.id) : [...hechos, f.id] });
  const abrir = (id: string) => { setG({ fundSel: id }); setTimeout(() => { if (window.innerWidth < 1024) document.getElementById('fund-detalle')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };

  return (
    <div>
      <Titulo icon={GraduationCap} sub="Antes de modificar un ejercicio hay que saber enseñarlo. Estos 7 fundamentos son la base de todo el repertorio: cómo enseñarlos, qué indicaciones usar y cómo saber que el alumno los domina. Cada ejercicio de la app indica cuáles necesita.">Enseñar: fundamentos</Titulo>
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit lg:sticky lg:top-4">
          <div className="mb-3 text-sm text-slate-600">Tu progreso: <b>{hechos.length} de {FUNDAMENTOS.length}</b> dominados</div>
          <div className="mb-3 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(100 * hechos.length) / FUNDAMENTOS.length}%` }} /></div>
          <ol className="space-y-1">
            {FUNDAMENTOS.map((x) => (
              <li key={x.id}><button onClick={() => abrir(x.id)} aria-pressed={x.id === f.id}
                className={cx('flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-sm', x.id === f.id ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>
                {hechos.includes(x.id) ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : <Circle className="h-5 w-5 shrink-0 text-slate-300" />}
                <span>{x.orden}. {x.nombre}</span></button></li>
            ))}
          </ol>
        </Card>

        <div id="fund-detalle" className="min-w-0 scroll-mt-4 space-y-4">
          <Card>
            <div className="text-sm font-medium text-cobalt-700">Fundamento {f.orden} de {FUNDAMENTOS.length}</div>
            <h2 className="font-display text-2xl font-bold">{f.nombre}</h2>
            <p className="mt-2 text-slate-700">{f.porque}</p>
          </Card>

          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold"><Lightbulb className="h-5 w-5 text-cobalt-600" />Cómo enseñarlo, paso a paso</h3>
            <ol className="space-y-2">{f.ensenar.map((p, i) => (
              <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span><span className="pt-0.5">{p}</span></li>
            ))}</ol>
          </Card>

          <Card>
            <h3 className="mb-3 font-display text-lg font-semibold">Indicaciones que funcionan</h3>
            <ul className="grid gap-2 sm:grid-cols-3">{f.cues.map((c, i) => { const I = ICONO[c.tipo]; return (
              <li key={i} className="rounded-xl bg-slate-50 p-3"><div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"><I className="h-4 w-4" />{ETQ[c.tipo]}</div><p className="text-sm">«{c.texto}»</p></li>); })}
            </ul>
          </Card>

          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold"><AlertTriangle className="h-5 w-5 text-amber-600" />Errores frecuentes y cómo corregirlos</h3>
            <ul className="space-y-2">{f.errores.map((e, i) => (
              <li key={i} className="grid gap-1 rounded-xl border border-slate-100 p-3 sm:grid-cols-2 sm:gap-4"><p className="text-sm text-red-800"><b>Ves:</b> {e.error}</p><p className="text-sm text-emerald-800"><b>Corrige:</b> {e.corregir}</p></li>
            ))}</ul>
          </Card>

          <Card className="border-l-4 border-emerald-500">
            <h3 className="mb-1 flex items-center gap-2 font-display text-lg font-semibold"><Target className="h-5 w-5 text-emerald-600" />Test: ¿lo domina?</h3>
            <p className="text-slate-700">{f.test}</p>
            <button onClick={marcar} aria-pressed={hechos.includes(f.id)} className={cx('mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 font-medium', hechos.includes(f.id) ? 'bg-emerald-600 text-white' : 'border border-slate-200 hover:border-emerald-500')}>
              <CheckCircle2 className="h-5 w-5" />{hechos.includes(f.id) ? 'Dominado' : 'Marcar como dominado'}</button>
          </Card>

          <Card>
            <h3 className="mb-2 font-display text-lg font-semibold">Ejercicios para practicarlo</h3>
            <div className="flex flex-wrap gap-2">{f.practicar.map((id) => { const e = exById(id); return e && (
              <a key={id} href="#biomecanica" onClick={() => setG({ exFicha: id })} className="min-h-[40px] rounded-full bg-cobalt-50 px-3 py-2 text-sm font-medium text-cobalt-700 hover:bg-cobalt-100">{e.nombre}</a>); })}</div>
            <h3 className="mb-2 mt-5 font-display text-lg font-semibold">Lo necesitan {necesitan.length} ejercicios</h3>
            <p className="mb-2 text-sm text-slate-600">No enseñes estos ejercicios hasta que el alumno supere el test.</p>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">{necesitan.map((e) => (
              <a key={e.id} href="#biomecanica" onClick={() => setG({ exFicha: e.id })} className="min-h-[32px] rounded-full border border-slate-200 px-3 py-1 text-xs hover:border-cobalt-500">{e.nombre} <span className="text-slate-400">· {EQUIPOS[e.equipo]}</span></a>))}</div>
          </Card>
        </div>
      </div>
      <HistoriaPilates />
    </div>
  );
}
