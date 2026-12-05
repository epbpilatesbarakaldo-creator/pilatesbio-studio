import React, { useMemo, useState } from 'react';
import { Hand, Info, Search } from 'lucide-react';
import { EQUIPOS, EX, exById } from '../data';
import { PUNTOS, CONTACTOS } from '../data/clase';
import { Badge, Card, Titulo, cx } from '../components/ui';
import { Escapes } from '../components/Escapes';
import { PreguntasCorregir } from '../components/Sahrmann';
import type { Global } from '../App';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const REG = [...new Set(PUNTOS.map((p) => p.region))];
export const contactosDe = (ex: any) => {
  const vistos = new Set<string>();
  return CONTACTOS.filter((c) => c.si(ex)).filter((c) => (vistos.has(c.txt) ? false : (vistos.add(c.txt), true))).slice(0, 4);
};

export default function Manos({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [tab, setTab] = useState<'ejercicio' | 'puntos'>('ejercicio');
  const [q, setQ] = useState('');
  const [punto, setPunto] = useState(PUNTOS[0].id);
  const ex = exById(g.exFicha) || EX[0];
  const cont = contactosDe(ex);
  const p = PUNTOS.find((x) => x.id === punto)!;
  const usanPunto = useMemo(() => EX.filter((e) => contactosDe(e).some((c) => c.punto === punto)), [punto]);
  const listaEx = EX.filter((e) => !q || norm(e.nombre).includes(norm(q)));
  const listaP = PUNTOS.filter((x) => !q || norm(x.nombre + ' ' + x.region).includes(norm(q)));

  return (
    <div>
      <Titulo icon={Hand} sub="Qué se escapa en cada ejercicio, dónde colocar las manos y en qué orden corregir, y cómo palpar paso a paso los 28 puntos óseos de referencia.">Guiar con las manos</Titulo>
      <div className="mb-4 flex rounded-xl bg-slate-100 p-1 sm:w-fit">
        {[['ejercicio', 'Por ejercicio'], ['puntos', 'Puntos óseos (28)']].map(([k, l]) => <button key={k} onClick={() => { setTab(k as any); setQ(''); }} aria-pressed={tab === k} className={cx('min-h-[40px] flex-1 rounded-lg px-5 text-sm font-medium', tab === k ? 'bg-white shadow' : 'text-slate-600')}>{l}</button>)}
      </div>
      <p className="mb-4 flex gap-2 text-sm text-slate-600"><Info className="mt-0.5 h-4 w-4 shrink-0" />Pide permiso antes de tocar, usa contactos firmes y breves y, en zonas sensibles (pubis, cóccix), deja que el alumno se coloque la mano.</p>
      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit">
          <label className="relative mb-3 block"><span className="sr-only">Buscar</span><Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'ejercicio' ? 'Buscar ejercicio' : 'Buscar punto óseo'} className="min-h-[44px] w-full rounded-xl border border-slate-200 pl-10 pr-3 text-base" /></label>
          <div className="max-h-[60vh] space-y-1 overflow-y-auto">
            {tab === 'ejercicio' ? listaEx.map((e) => (
              <button key={e.id} onClick={() => setG({ exFicha: e.id })} aria-pressed={e.id === ex.id} className={cx('flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-sm', e.id === ex.id ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>
                <span className="min-w-0">{e.nombre}</span><span className="shrink-0 text-xs text-slate-500">{EQUIPOS[e.equipo]}</span></button>
            )) : REG.map((r) => listaP.some((x) => x.region === r) && (
              <div key={r}><div className="px-2 pb-1 pt-3 text-xs font-semibold uppercase text-slate-500">{r}</div>
                {listaP.filter((x) => x.region === r).map((x) => <button key={x.id} onClick={() => setPunto(x.id)} aria-pressed={x.id === punto} className={cx('flex min-h-[40px] w-full items-center rounded-lg px-2 text-left text-sm', x.id === punto ? 'bg-cobalt-50 font-semibold text-cobalt-700' : 'hover:bg-slate-50')}>{x.nombre}</button>)}</div>
            ))}
          </div>
        </Card>
        {tab === 'ejercicio' ? (
          <Card>
            <h2 className="font-display text-2xl font-bold">{ex.nombre}</h2>
            <div className="mt-1 flex flex-wrap gap-1.5"><Badge tono="azul">{EQUIPOS[ex.equipo]}</Badge></div>
            <div className="mt-4"><PreguntasCorregir /></div>
            <h3 className="mb-2 mt-4 text-sm font-semibold">Qué se escapa</h3>
            <Escapes ex={ex} onPunto={(id) => { setPunto(id); setTab('puntos'); }} />
            <h3 className="mb-2 mt-5 text-sm font-semibold">Otros contactos</h3>
            <ol className="space-y-3">{cont.map((c, i) => {
              const pt = PUNTOS.find((x) => x.id === c.punto)!;
              return (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-slate-50 p-3">
                  <Hand className="mt-0.5 h-5 w-5 text-cobalt-600" />
                  <div><p className="text-sm">{c.txt}</p>
                    <button onClick={() => { setPunto(pt.id); setTab('puntos'); }} className="mt-1 min-h-[32px] text-xs font-medium text-cobalt-600">Cómo palpar: {pt.nombre} →</button></div>
                </li>
              );
            })}</ol>
            {!cont.length && <p className="text-sm text-slate-500">Sin contacto manual específico: guía con la voz y la demostración.</p>}
            {ex.claves.length > 0 && <div className="mt-4"><h3 className="mb-1 text-sm font-semibold">Claves verbales que acompañan al contacto</h3><ul className="list-disc pl-5 text-sm">{ex.claves.map((c: string) => <li key={c}>{c}</li>)}</ul></div>}
          </Card>
        ) : (
          <Card>
            <h2 className="font-display text-2xl font-bold">{p.nombre}</h2>
            <Badge>{p.region}</Badge>
            <h3 className="mb-2 mt-4 text-sm font-semibold">Palpación paso a paso</h3>
            <ol className="space-y-2">{p.pasos.map((s, i) => <li key={i} className="flex gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">{i + 1}</span>{s}</li>)}</ol>
            <div className="mt-4 rounded-xl border-l-4 border-cobalt-600 bg-cobalt-50 p-3 text-sm"><b>Para qué sirve en Pilates:</b> {p.uso}</div>
            <h3 className="mb-2 mt-4 text-sm font-semibold">Ejercicios donde se usa ({usanPunto.length})</h3>
            <div className="flex flex-wrap gap-1.5">{usanPunto.slice(0, 24).map((e) => <button key={e.id} onClick={() => { setG({ exFicha: e.id }); setTab('ejercicio'); }} className="min-h-[32px] rounded-full border border-slate-200 px-3 text-xs hover:border-cobalt-500">{e.nombre}</button>)}</div>
          </Card>
        )}
      </div>
    </div>
  );
}
