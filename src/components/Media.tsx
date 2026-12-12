// Vídeo o foto propia del ejercicio, si la hay (data/media.ts)
import React from 'react';
import { mediaDe } from '../data/media';
import { cx } from './ui';

export function MediaEjercicio({ id, nombre, className }: { id?: string; nombre?: string; className?: string }) {
  const m = mediaDe(id);
  if (!m) return null;
  const caja = cx('overflow-hidden rounded-2xl bg-slate-900', className);
  if (m.tipo === 'foto') return <img src={m.src} alt={nombre ? `${nombre} en el estudio` : ''} loading="lazy" className={cx(caja, 'w-full object-cover')} />;
  return (
    <video src={m.src} poster={m.poster} controls muted loop playsInline preload="none" aria-label={nombre ? `Vídeo: ${nombre}` : 'Vídeo del ejercicio'}
      className={cx(caja, 'w-full')} />
  );
}
