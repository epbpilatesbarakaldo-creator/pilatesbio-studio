// Esquema animado del ejercicio (engine/esquema.ts + data/esquemas.ts): un maniquí sobre su aparato que sigue los
// pasos de «Enseñar». Se dibuja a unos 30 fotogramas por segundo solo mientras se ve; con «reducir movimiento»
// empieza parado y se pone en marcha con el botón.
import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ESQUEMAS } from '../data/esquemas';
import { esquemaInterior, vistaDe } from '../engine/esquema';
import { cx } from './ui';

const quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const tieneEsquema = (id?: string) => !!(id && ESQUEMAS[id]);

export function EsquemaAnimado({ id, nombre, className, oscuro }: { id?: string; nombre?: string; className?: string; oscuro?: boolean }) {
  const e = id ? ESQUEMAS[id] : undefined;
  const g = useRef<SVGGElement>(null);
  const [marcha, setMarcha] = useState(() => !quieto());
  useEffect(() => {
    const nodo = g.current;
    if (!e || !nodo) return;
    // El contenido sale del propio motor (números y etiquetas fijas): no lleva texto de nadie
    const pintar = (t: number) => { nodo.innerHTML = esquemaInterior(e, t); };
    pintar(0);
    if (!marcha) return;
    let raf = 0, ultimo = -1e9, visible = true;
    const t0 = performance.now();
    const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([x]) => { visible = x.isIntersecting; }) : null;
    io?.observe(nodo);
    const paso = (t: number) => { if (visible && t - ultimo >= 33) { pintar(t - t0); ultimo = t; } raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [e, marcha]);
  if (!e) return null;
  const [x, y, w, h] = vistaDe(e);
  return (
    <figure className={cx('m-0 w-full max-w-[360px]', className)}>
      <svg viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={`Esquema animado${nombre ? `: ${nombre}` : ''}`}
        className={cx('block h-auto w-full rounded-2xl', oscuro ? 'ring-1 ring-white/25' : 'ring-1 ring-slate-200')}><g ref={g} /></svg>
      <figcaption className={cx('mt-1 flex items-center justify-between gap-2 text-xs', oscuro ? 'text-slate-300' : 'text-slate-500')}>
        <span>Esquema animado</span>
        <button type="button" onClick={() => setMarcha(!marcha)} aria-label={marcha ? 'Parar el esquema' : 'Mover el esquema'}
          className={cx('inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2', oscuro ? 'hover:bg-white/10' : 'hover:bg-slate-100')}>
          {marcha ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{marcha ? 'Parar' : 'Mover'}
        </button>
      </figcaption>
    </figure>
  );
}
