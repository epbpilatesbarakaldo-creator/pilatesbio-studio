import React from 'react';
import { Activity, Bone, Check, ChevronRight, ClipboardList, GraduationCap, Map, Microscope } from 'lucide-react';
import { PATS, TAGS, exById } from '../data';
import { ESTRUCTURAS, LABS } from '../data/anatomy';
import { RUTAS, ETAPAS } from '../data/rutas';
import { Badge, Card, Titulo, cx } from '../components/ui';
import { GuiaMonitores } from '../components/GuiaMonitores';
import { GrabarEjercicios } from '../components/Grabar';
import type { Global } from '../App';

const Ideas = ({ ideas }: { ideas: string[] }) => <ul className="space-y-2">{ideas.map((i) => <li key={i} className="flex gap-2 text-sm"><ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" />{i}</li>)}</ul>;
const Enlace = ({ href, onClick, icon: Icon, children }: any) => (
  <a href={href} onClick={onClick} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:border-cobalt-500 hover:text-cobalt-700"><Icon className="h-4 w-4" />{children}</a>
);

export default function Laboratorio({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const ruta = RUTAS.find((r) => r.id === g.rutaSel);
  const hechas = (id: string) => g.progreso[id] || [];
  const etapa = ruta ? Math.min(3, Math.max(0, g.etapaSel)) : 0;
  const marcar = () => {
    if (!ruta) return;
    const h = new Set(hechas(ruta.id)); h.add(etapa);
    setG({ progreso: { ...g.progreso, [ruta.id]: [...h] }, etapaSel: Math.min(3, etapa + 1) });
  };
  const nombrePat = (id: string) => PATS.find((p) => p.id === id)?.nombre || id;

  if (!ruta) return (
    <div>
      <Titulo icon={Map} sub="El punto de partida: cada ruta recorre una región en cuatro etapas, de la anatomía a la clase, y te lleva a la herramienta que toca en cada paso.">Laboratorio de rutas guiadas</Titulo>
      <GuiaMonitores hechos={g.guiaHechos || []} setHechos={(h) => setG({ guiaHechos: h })} />
      <GrabarEjercicios abrir={(id) => setG({ exFicha: id })} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {RUTAS.map((r, i) => {
          const n = hechas(r.id).length;
          return (
            <button key={r.id} onClick={() => setG({ rutaSel: r.id, etapaSel: Math.min(3, n) })} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-cobalt-500">
              <div className="flex items-start justify-between gap-2"><span className="font-display text-sm font-bold text-cobalt-600">Ruta {i + 1}</span>{n === 4 ? <Badge tono="verde"><Check className="h-3 w-3" />Completada</Badge> : <Badge>{n}/4</Badge>}</div>
              <h2 className="mt-1 font-display text-lg font-semibold">{r.titulo}</h2>
              <p className="mt-1 text-sm text-slate-600">{r.resumen}</p>
              <div className="mt-3 flex gap-1">{ETAPAS.map((_, k) => <span key={k} className={cx('h-1.5 flex-1 rounded-full', hechas(r.id).includes(k) ? 'bg-cobalt-600' : 'bg-slate-200')} />)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <button onClick={() => setG({ rutaSel: '' })} className="mb-3 min-h-[40px] text-sm font-medium text-cobalt-600">← Todas las rutas</button>
      <Titulo icon={Map} sub={ruta.resumen}>{ruta.titulo}</Titulo>
      <ol className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ETAPAS.map((e, k) => (
          <li key={e}><button onClick={() => setG({ etapaSel: k })} aria-current={etapa === k ? 'step' : undefined}
            className={cx('flex min-h-[52px] w-full items-center gap-2 rounded-xl border px-3 text-left text-sm font-medium', etapa === k ? 'border-cobalt-600 bg-cobalt-600 text-white' : 'border-slate-200 bg-white')}>
            <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold', hechas(ruta.id).includes(k) ? 'bg-emerald-500 text-white' : etapa === k ? 'bg-white text-cobalt-700' : 'bg-slate-100')}>{hechas(ruta.id).includes(k) ? <Check className="h-4 w-4" /> : k + 1}</span>{e}</button></li>
        ))}
      </ol>

      <Card>
        {etapa === 0 && (<>
          <h2 className="mb-3 font-display text-xl font-semibold">Anatomía</h2>
          <Ideas ideas={ruta.anatomia.ideas} />
          <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-500">Estructuras de la ruta: ábrelas en el atlas 3D</h3>
          <div className="flex flex-wrap gap-2">{ruta.anatomia.estructuras.map((id) => (
            <Enlace key={id} href="#anatomia" icon={Bone} onClick={() => setG({ atlasSel: id, atlasModo: 'estructuras' })}>{ESTRUCTURAS.find((e) => e.id === id)?.nombre || id}</Enlace>
          ))}</div>
        </>)}
        {etapa === 1 && (<>
          <h2 className="mb-3 font-display text-xl font-semibold">Biomecánica</h2>
          <Ideas ideas={ruta.biomecanica.ideas} />
          {ruta.biomecanica.lab && <p className="mt-4 rounded-xl bg-cobalt-50 p-3 text-sm">En el atlas 3D, abre el laboratorio <b>{LABS.find((l) => l.id === ruta.biomecanica.lab)?.l}</b> para ver el mecanismo animado.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {ruta.biomecanica.lab && <Enlace href="#anatomia" icon={Bone} onClick={() => setG({ atlasSel: ruta.anatomia.estructuras[0] })}>Abrir el atlas</Enlace>}
            {ruta.biomecanica.simEx && <Enlace href="#simulador" icon={Activity} onClick={() => setG({ simEx: ruta.biomecanica.simEx!, simModo: 'uno' })}>Simular {exById(ruta.biomecanica.simEx).nombre}</Enlace>}
            {ruta.biomecanica.ejercicios.map((id) => <Enlace key={id} href="#biomecanica" icon={Microscope} onClick={() => setG({ exFicha: id })}>Ficha: {exById(id).nombre}</Enlace>)}
          </div>
        </>)}
        {etapa === 2 && (<>
          <h2 className="mb-3 font-display text-xl font-semibold">Patología</h2>
          <Ideas ideas={ruta.patologia.ideas} />
          <div className="mt-4 grid gap-3 md:grid-cols-2">{ruta.patologia.pats.map((id) => {
            const p = PATS.find((x) => x.id === id)!;
            return (
              <div key={id} className="rounded-xl border border-slate-200 p-3">
                <div className="font-semibold">{p.nombre}</div><p className="text-xs text-slate-500">{p.perfil}</p>
                {p.excluir.tags.length > 0 && <p className="mt-2 text-sm"><span className="font-medium text-red-700">Evitar:</span> {p.excluir.tags.map((t: string) => TAGS[t]?.toLowerCase()).join(', ')}</p>}
                <p className="mt-1 text-sm"><span className="font-medium text-emerald-700">Priorizar:</span> {p.priorizar.map((t: string) => TAGS[t]?.toLowerCase()).join(', ')}</p>
                <p className="mt-1 text-xs text-slate-500">Progresión: {p.progresion}</p>
              </div>
            );
          })}</div>
        </>)}
        {etapa === 3 && (<>
          <h2 className="mb-3 font-display text-xl font-semibold">Clase</h2>
          <Ideas ideas={ruta.clase.consejos} />
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="#generador" onClick={() => setG({ pats: ruta.clase.pats })} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700"><ClipboardList className="h-5 w-5" />Generar clase: {ruta.clase.pats.map(nombrePat).join(', ')}</a>
            <Enlace href="#evaluacion" icon={GraduationCap} onClick={() => setG({ testSel: ruta.id, evalTab: 'tests' })}>Hacer el test de la ruta</Enlace>
          </div>
        </>)}
        <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
          <button disabled={etapa === 0} onClick={() => setG({ etapaSel: etapa - 1 })} className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-sm font-medium disabled:opacity-40">Anterior</button>
          <button onClick={marcar} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white"><Check className="h-4 w-4" />{hechas(ruta.id).includes(etapa) ? 'Etapa completada' : 'Marcar como completada'}{etapa < 3 ? ' y seguir' : ''}</button>
        </div>
      </Card>
    </div>
  );
}
