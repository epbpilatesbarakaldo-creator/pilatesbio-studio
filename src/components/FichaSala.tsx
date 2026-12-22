// Fichas de sala (A4, una por patología): imprimir o guardar en PDF, y verlas antes en pantalla
import React, { useCallback, useState } from 'react';
import { Printer } from 'lucide-react';
import { CSS_FICHA, fichaHtml, imprimirFichas } from '../engine/fichaPat';
import { cx } from './ui';

const hoy = () => new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

export function BotonFichas({ ids, label, principal, className = '' }: { ids: string[]; label: string; principal?: boolean; className?: string }) {
  const [aviso, setAviso] = useState(false);
  return (
    <>
      <button onClick={() => setAviso(!imprimirFichas(ids, hoy()))}
        className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium print:hidden', principal ? 'bg-cobalt-600 text-white hover:bg-cobalt-700' : 'border border-slate-200 text-slate-700 hover:bg-slate-50', className)}>
        <Printer className="h-4 w-4" />{label}</button>
      {aviso && <p role="alert" className="basis-full text-sm text-amber-800 print:hidden">El navegador ha bloqueado la ventana de impresión: permite las ventanas emergentes para esta web.</p>}
    </>
  );
}

export function VerFicha({ id, className = '' }: { id: string; className?: string }) {
  const [abierta, setAbierta] = useState(false);
  // La hoja mide 190 mm: se reduce para que quepa en la columna, sin bajar de un tamaño que se pueda leer
  const [zoom, setZoom] = useState(1);
  const caja = useCallback((el: HTMLDivElement | null) => { if (el) setZoom(Math.max(0.72, Math.min(1, (el.clientWidth - 34) / 718))); }, []);
  return (
    <details className={className} onToggle={(e) => setAbierta((e.target as HTMLDetailsElement).open)}>
      <summary className="min-h-[36px] cursor-pointer text-sm font-medium text-cobalt-700">Ver la ficha de sala: qué evitar, qué hacer en su lugar, escalera y semáforo de dolor en una página</summary>
      {abierta && <>
        <style>{CSS_FICHA}</style>
        <div ref={caja} className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-4"><div style={{ zoom }} dangerouslySetInnerHTML={{ __html: fichaHtml(id, hoy()) }} /></div>
      </>}
    </details>
  );
}
