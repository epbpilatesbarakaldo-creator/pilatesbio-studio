// Lista de grabación: los 50 ejercicios que más salen en el Generador (data/grabar.json) y cuáles tienen ya vídeo o foto.
import React from 'react';
import { Check, Video } from 'lucide-react';
import { EQUIPOS, PATS, exById } from '../data';
import { MEDIA } from '../data/media';
import { ESQUEMAS } from '../data/esquemas';
import GRABAR from '../data/grabar.json';
import { Card, cx } from './ui';

const COMO = [
  'Móvil en vertical, apoyado y quieto; de lado al aparato, o de frente si lo que importa son las rodillas.',
  '6 a 10 segundos: dos o tres repeticiones limpias, con los muelles de siempre.',
  'Ropa que contraste con el aparato y luz de frente, nunca la ventana detrás.',
  'El sonido se quita: no hace falta hablar ni poner música.',
  'Quien salga firma antes el permiso de imagen.',
  'Manda el vídeo con el nombre del ejercicio: se recorta con scripts/media_clip.sh y aparece en la ficha, en Directo y en la hoja para casa.',
];

export function GrabarEjercicios({ abrir }: { abrir: (id: string) => void }) {
  const lista = (GRABAR.top as { id: string; veces: number }[]).map((t) => ({ ...t, ex: exById(t.id) })).filter((t) => t.ex);
  const hechos = lista.filter((t) => MEDIA[t.id]).length, esquemas = lista.filter((t) => !MEDIA[t.id] && ESQUEMAS[t.id]).length;
  return (
    <Card className="mb-5">
      <details>
        <summary className="flex min-h-[44px] cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1">
          <Video className="h-5 w-5 text-cobalt-600" />
          <span className="font-display text-lg font-semibold">Grabar los 50 ejercicios que más salen</span>
          <span className="text-sm text-slate-600">{hechos} de {lista.length} con vídeo o foto{esquemas > 0 && ` · ${esquemas} con esquema animado mientras tanto`}</span>
          <span className="h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-200 sm:ml-auto"><span className="block h-full bg-emerald-500" style={{ width: `${(hechos / Math.max(1, lista.length)) * 100}%` }} /></span>
        </summary>
        <p className="mt-3 text-sm text-slate-600">Salen de {GRABAR.sesiones.toLocaleString('es-ES')} clases generadas sin patología y con cada una de las {PATS.length} patologías, en los tres niveles. Con estos vídeos, la mayoría de las clases del Generador ya llevan su demostración.</p>
        <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">{COMO.map((c) => <li key={c} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{c}</li>)}</ul>
        <ol className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {lista.map((t, i) => {
            const m = MEDIA[t.id];
            return (
              <li key={t.id} className="flex min-h-[36px] items-center gap-2 border-b border-slate-100">
                <span className="w-6 shrink-0 text-right tabular-nums text-slate-400">{i + 1}</span>
                <a href="#biomecanica" onClick={() => abrir(t.id)} className="min-w-0 flex-1 truncate hover:text-cobalt-700">{t.ex!.nombre}</a>
                <span className="shrink-0 text-xs text-slate-500">{EQUIPOS[t.ex!.equipo]}</span>
                <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-xs', m ? 'bg-emerald-100 text-emerald-800' : ESQUEMAS[t.id] ? 'bg-cobalt-50 text-cobalt-700' : 'bg-slate-100 text-slate-500')}>{m ? (m.tipo === 'video' ? 'vídeo' : 'foto') : ESQUEMAS[t.id] ? 'esquema' : 'falta'}</span>
              </li>
            );
          })}
        </ol>
      </details>
    </Card>
  );
}
