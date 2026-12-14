import React from 'react';
import { Activity, BookOpenCheck, Bone, Check, ChevronRight, ClipboardList, GraduationCap, Map, Microscope } from 'lucide-react';
import { PATS, TAGS, exById } from '../data';
import { ESTRUCTURAS, LABS } from '../data/anatomy';
import { RUTAS, ETAPAS, APROBADO } from '../data/rutas';
import { CASOS_RESUELTOS } from '../data/casosResueltos';
import { EVIDENCIA_PAT } from '../data/evidencia';
import { DireccionesPat } from '../components/Sahrmann';
import { Evidencia } from '../components/Evidencia';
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
  const ULT = ETAPAS.length - 1;
  const etapa = ruta ? Math.min(ULT, Math.max(0, g.etapaSel)) : 0;
  const nota = (id: string) => g.notas[id];
  const aprobado = (id: string) => (nota(id) ?? 0) >= APROBADO;
  // La última etapa solo se completa con el test aprobado: el progreso de la ruta queda verificado
  const puedeMarcar = !ruta || etapa < ULT || aprobado(ruta.id);
  const marcar = () => {
    if (!ruta || !puedeMarcar) return;
    const h = new Set(hechas(ruta.id)); h.add(etapa);
    setG({ progreso: { ...g.progreso, [ruta.id]: [...h] }, etapaSel: Math.min(ULT, etapa + 1) });
  };
  const nombrePat = (id: string) => PATS.find((p) => p.id === id)?.nombre || id;

  if (!ruta) return (
    <div>
      <Titulo icon={Map} sub="El punto de partida: cada ruta recorre una región en cinco etapas, de la anatomía a la clase, y termina con un caso resuelto y un test que hay que aprobar. En cada paso te lleva a la herramienta que toca.">Laboratorio de rutas guiadas</Titulo>
      <GuiaMonitores hechos={g.guiaHechos || []} setHechos={(h) => setG({ guiaHechos: h })} />
      <GrabarEjercicios abrir={(id) => setG({ exFicha: id })} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {RUTAS.map((r, i) => {
          const n = hechas(r.id).length;
          return (
            <button key={r.id} onClick={() => setG({ rutaSel: r.id, etapaSel: Math.min(ULT, n) })} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-cobalt-500">
              <div className="flex items-start justify-between gap-2"><span className="font-display text-sm font-bold text-cobalt-600">Ruta {i + 1}</span><span className="flex gap-1">{nota(r.id) !== undefined && <Badge tono={aprobado(r.id) ? 'verde' : 'ambar'}>Test {nota(r.id)} %</Badge>}{n === ETAPAS.length ? <Badge tono="verde"><Check className="h-3 w-3" />Completada</Badge> : <Badge>{n}/{ETAPAS.length}</Badge>}</span></div>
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
      <ol className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
          </div>
        </>)}
        {etapa === 4 && (() => {
          const casos = CASOS_RESUELTOS.filter((c) => ruta.patologia.pats.includes(c.pat));
          const refs = [...new Set(ruta.patologia.pats.flatMap((p) => EVIDENCIA_PAT[p] || []))].slice(0, 6);
          return (<>
            <h2 className="mb-1 font-display text-xl font-semibold">Caso y test</h2>
            <p className="mb-3 text-sm text-slate-600">Cierra la ruta con un caso real: decide antes de mirar la solución qué excluirías y cómo progresarías. Después, el test.</p>
            <h3 className="mb-2 text-sm font-semibold text-slate-500">Casos resueltos de la ruta ({casos.length})</h3>
            <div className="flex flex-wrap gap-2">{casos.map((c) => <Enlace key={c.id} href="#casos" icon={BookOpenCheck} onClick={() => setG({ casoResSel: c.id })}>{c.titulo}</Enlace>)}</div>
            <DireccionesPat patIds={ruta.patologia.pats} className="mt-4" />
            <Evidencia ids={refs} className="mt-4" />
            <div className={cx('mt-4 rounded-xl p-4 text-sm', aprobado(ruta.id) ? 'bg-emerald-50 text-emerald-900' : 'bg-cobalt-50 text-slate-800')}>
              <p className="font-semibold">Test de la ruta · {ruta.test.length} preguntas</p>
              <p className="mt-1">{nota(ruta.id) === undefined ? `Para completar la ruta hay que sacar al menos un ${APROBADO} %.` : aprobado(ruta.id) ? `Aprobado: tu mejor nota es ${nota(ruta.id)} %.` : `Tu mejor nota es ${nota(ruta.id)} %: necesitas un ${APROBADO} % para completar la ruta.`}</p>
              <div className="mt-3"><Enlace href="#evaluacion" icon={GraduationCap} onClick={() => setG({ testSel: ruta.id, evalTab: 'tests' })}>{nota(ruta.id) === undefined ? 'Hacer el test de la ruta' : 'Repetir el test'}</Enlace></div>
            </div>
          </>);
        })()}
        <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
          <button disabled={etapa === 0} onClick={() => setG({ etapaSel: etapa - 1 })} className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-sm font-medium disabled:opacity-40">Anterior</button>
          <button onClick={marcar} disabled={!puedeMarcar} title={puedeMarcar ? undefined : `Aprueba el test (${APROBADO} %) para completar la ruta`} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white disabled:opacity-40"><Check className="h-4 w-4" />{hechas(ruta.id).includes(etapa) ? 'Etapa completada' : !puedeMarcar ? `Aprueba el test (${APROBADO} %) para completar` : 'Marcar como completada'}{etapa < ULT && !hechas(ruta.id).includes(etapa) ? ' y seguir' : ''}</button>
        </div>
      </Card>
    </div>
  );
}
