// Buscador global: se abre desde la cabecera o con Ctrl/⌘ + K. Busca patologías, ejercicios, músculos, tests y secciones,
// y lleva a su sitio. No guarda nada: ni en el estado global ni en la cuenta.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookOpenCheck, Bone, ClipboardCheck, ClipboardList, Compass, GraduationCap, Microscope, Printer, Search, X } from 'lucide-react';
import type { Global } from '../App';
import { CASOS_RESUELTOS } from '../data/casosResueltos';
import { buscar, type Destino, type Resultado, type TipoResultado } from '../engine/buscar';
import { imprimirFichas } from '../engine/fichaPat';
import { cx } from './ui';

const ICONO: Record<TipoResultado, any> = { patologia: BookOpenCheck, ejercicio: Microscope, estructura: Bone, fundamento: GraduationCap, test: ClipboardCheck, seccion: Compass };
const PRUEBA = ['hernia', 'embarazo', 'footwork', 'hundred', 'psoas', 'osteoporosis', 'casa'];
const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

/** Botón de la barra lateral (ancho) o de la cabecera del móvil (solo la lupa) */
export function BotonBuscar({ onClick, solo, className = '' }: { onClick: () => void; solo?: boolean; className?: string }) {
  if (solo) return <button type="button" onClick={onClick} aria-label="Buscar en la app" className={cx('grid h-10 w-10 place-items-center rounded-lg', className)}><Search className="h-5 w-5" /></button>;
  return (
    <button type="button" onClick={onClick} className={cx('flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-left text-sm', className)}>
      <Search className="h-4 w-4 shrink-0" /><span className="flex-1">Buscar</span><kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans text-xs">{MAC ? '⌘' : 'Ctrl'} K</kbd></button>
  );
}

/** Abre el buscador con Ctrl/⌘ + K desde cualquier sitio */
export function useAtajoBuscar(abrir: () => void) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); abrir(); } };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);
}

/** Se monta solo mientras está abierto: cada vez empieza vacío y con el cursor puesto */
export function PanelBuscar({ onCerrar, setG }: { onCerrar: () => void; setG: (p: Partial<Global>) => void }) {
  const [q, setQ] = useState('');
  const [act, setAct] = useState(0);
  const [aviso, setAviso] = useState(false);
  const caja = useRef<HTMLDivElement>(null), campo = useRef<HTMLInputElement>(null);
  const grupos = useMemo(() => buscar(q), [q]);
  const planos = useMemo(() => grupos.flatMap((g) => g.items), [grupos]);
  useEffect(() => { setAct(0); setAviso(false); }, [q]);
  useEffect(() => { document.getElementById(`res-${act}`)?.scrollIntoView({ block: 'nearest' }); }, [act]);
  useLayoutEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    campo.current?.focus();
    return () => antes?.focus?.({ preventScroll: true });
  }, []);

  const ir = (d: Destino) => {
    onCerrar();
    if (d.g) setG(d.g as Partial<Global>);
    if (location.hash.slice(1) !== d.vista) location.hash = d.vista; else window.scrollTo(0, 0);
    // En el móvil la ficha queda debajo de la lista: se baja hasta ella. Los tests de valoración van todos seguidos.
    if (d.ancla && (window.innerWidth < 1024 || d.vista === 'valoracion')) setTimeout(() => document.getElementById(d.ancla!)?.scrollIntoView({ block: 'start' }), 150);
  };
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onCerrar(); }
    else if (e.key === 'ArrowDown' && planos.length) { e.preventDefault(); setAct((act + 1) % planos.length); }
    else if (e.key === 'ArrowUp' && planos.length) { e.preventDefault(); setAct((act - 1 + planos.length) % planos.length); }
    else if (e.key === 'Enter' && document.activeElement === campo.current && planos[act]) { e.preventDefault(); ir(planos[act].ir); }
    else if (e.key === 'Tab') {
      // El foco no sale del buscador mientras está abierto
      const f = Array.from(caja.current!.querySelectorAll<HTMLElement>('input, button:not([tabindex="-1"])'));
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (f.length) { e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    }
  };
  const generar = (r: Resultado) => { const c = CASOS_RESUELTOS.find((x) => x.pat === r.id); ir({ vista: 'generador', g: { pats: [r.id], modoGen: 'sesion', ...(c?.trimestre ? { trimestre: c.trimestre } : {}) } }); };
  const accion = 'inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-white hover:text-cobalt-700';
  let k = -1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 p-3 sm:pt-[9vh] print:hidden" onMouseDown={(e) => { if (e.target === e.currentTarget) onCerrar(); }} onKeyDown={teclas}>
      <div ref={caja} role="dialog" aria-modal="true" aria-label="Buscar en la app" className="mx-auto flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 pl-4 pr-2">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input ref={campo} value={q} onChange={(e) => setQ(e.target.value)} type="search" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
            role="combobox" aria-expanded={planos.length > 0} aria-controls="res-lista" aria-activedescendant={planos.length ? `res-${act}` : undefined} aria-label="Buscar patología, ejercicio, músculo, test o sección"
            placeholder="Patología, ejercicio, músculo, test…" className="min-h-[56px] min-w-0 flex-1 bg-transparent text-base outline-none [&::-webkit-search-cancel-button]:hidden" />
          <button type="button" onClick={onCerrar} aria-label="Cerrar el buscador" className="grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="overflow-y-auto overscroll-contain p-2">
          {!q.trim() && <div className="p-2"><p className="text-sm text-slate-600">Escribe una palabra, con o sin tildes. Por ejemplo:</p>
            <div className="mt-2 flex flex-wrap gap-2">{PRUEBA.map((x) => <button key={x} type="button" onClick={() => { setQ(x); campo.current?.focus(); }} className="min-h-[40px] rounded-full border border-slate-200 px-3 text-sm hover:border-cobalt-500 hover:text-cobalt-700">{x}</button>)}</div></div>}
          {q.trim().length > 1 && !planos.length && <p role="status" className="p-3 text-sm text-slate-600">No hay nada con «{q.trim()}». Prueba con otra palabra o <button type="button" onClick={() => ir({ vista: 'tutor' })} className="font-medium text-cobalt-700 underline">pregúntale al Tutor</button>.</p>}
          <div id="res-lista" role="listbox" aria-label="Resultados">
            {grupos.map((g) => { const Icono = ICONO[g.tipo]; return (
              <div key={g.tipo} role="group" aria-label={g.titulo} className="mb-1">
                <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{g.titulo}{g.total > g.items.length ? ` · ${g.items.length} de ${g.total}` : ''}</div>
                {g.items.map((r) => { k++; const i = k; return (
                  <div key={r.id} onMouseMove={() => { if (act !== i) setAct(i); }} className={cx('flex items-center gap-1 rounded-xl pr-1', act === i && 'bg-cobalt-50')}>
                    <div id={`res-${i}`} role="option" aria-selected={act === i} onClick={() => ir(r.ir)} className="flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-1.5">
                      <Icono className={cx('h-5 w-5 shrink-0', act === i ? 'text-cobalt-600' : 'text-slate-400')} />
                      <span className="min-w-0"><span className="block font-medium leading-snug">{r.titulo}</span><span className="block truncate text-xs text-slate-500">{r.sub}</span></span></div>
                    {r.tipo === 'patologia' && <>
                      <button type="button" tabIndex={-1} onClick={() => generar(r)} title="Generar una clase para esta patología" className={accion}><ClipboardList className="h-4 w-4" />Clase</button>
                      <button type="button" tabIndex={-1} onClick={() => setAviso(!imprimirFichas([r.id], new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })))} title="Imprimir su ficha de sala" className={accion}><Printer className="h-4 w-4" />Ficha</button></>}
                  </div>); })}
              </div>); })}
          </div>
          {aviso && <p role="alert" className="p-3 text-sm text-amber-800">El navegador ha bloqueado la ventana de impresión: permite las ventanas emergentes para esta web.</p>}
        </div>
        <div className="hidden border-t border-slate-100 px-4 py-2 text-xs text-slate-500 sm:block">↑ ↓ para moverte · Intro para abrir · Esc para cerrar</div>
      </div>
    </div>
  );
}
