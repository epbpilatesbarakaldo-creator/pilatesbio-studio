// Demostración del ejercicio: vídeo o foto propia si la hay (data/media.ts) y, si no hay vídeo, el esquema animado
import React from 'react';
import { mediaDe } from '../data/media';
import { EsquemaAnimado, tieneEsquema } from './Esquema';
import { cx } from './ui';

export function MediaEjercicio({ id, nombre, className, oscuro }: { id?: string; nombre?: string; className?: string; oscuro?: boolean }) {
  const m = mediaDe(id), esquema = tieneEsquema(id) && m?.tipo !== 'video';
  if (!m && !esquema) return null;
  const caja = 'overflow-hidden rounded-2xl bg-slate-900';
  return (
    <div className={cx('flex flex-wrap items-start gap-3', className)}>
      {m?.tipo === 'foto' && <img src={m.src} alt={nombre ? `${nombre} en el estudio` : ''} loading="lazy" className={cx(caja, 'w-full max-w-[220px] object-cover')} />}
      {m?.tipo === 'video' && <video src={m.src} poster={m.poster} controls muted loop playsInline preload="none" aria-label={nombre ? `Vídeo: ${nombre}` : 'Vídeo del ejercicio'} className={cx(caja, 'w-full max-w-[220px]')} />}
      {esquema && <EsquemaAnimado id={id} nombre={nombre} oscuro={oscuro} />}
    </div>
  );
}
