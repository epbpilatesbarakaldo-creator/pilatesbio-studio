import React, { useState } from 'react';
import { Check, ChevronDown, Compass, ShieldAlert } from 'lucide-react';
import { Card, cx } from './ui';

// Guía de 10 minutos para que un monitor nuevo pruebe lo esencial de la app en su primera clase.
export const PASOS_GUIA = [
  { min: '1,5', vista: 'generador', titulo: 'Genera una clase con una patología',
    hacer: 'Marca tus aparatos y el nivel, añade una patología habitual (por ejemplo, hernia discal lumbar) y genera la clase.',
    fijate: 'Qué ejercicios ha quitado, cuáles ha cambiado por otro o por una variante y las precauciones que añade a cada uno.' },
  { min: '2', vista: 'generador', titulo: 'Dala en directo',
    hacer: 'Pulsa «Dar en directo»: pantalla grande con temporizador, respiración y la indicación clave.',
    fijate: '«Si cuesta / Si le sobra» para bajar o subir un escalón y el semáforo de dolor: con el 0–10 del alumno te dice si bajar, mantener o subir.' },
  { min: '2', vista: 'grupo', titulo: 'Monta una clase de grupo',
    hacer: 'Añade tres alumnos con sus patologías (con iniciales o alias) y genera la clase común.',
    fijate: 'La versión de cada ejercicio para cada alumno y la hoja de montaje de muelles para imprimir.' },
  { min: '1,5', vista: 'plan', titulo: 'Crea un plan mensual',
    hacer: 'Haz un plan de 4 semanas para un alumno y registra la primera sesión con el semáforo de dolor.',
    fijate: 'Si el dolor pasa del límite o empeora a las 24 h, el plan te avisa de que no avances.' },
  { min: '1,5', vista: 'casos', titulo: 'Repasa un caso resuelto',
    hacer: 'Abre el caso de la patología que más ves en tus clases.',
    fijate: 'El razonamiento, las 3 fases con su criterio para avanzar y qué vigilar en cada ejercicio.' },
  { min: '1,5', vista: '', titulo: 'Entra con tu cuenta',
    hacer: 'Pulsa «Mi cuenta» arriba y entra con el usuario que te ha dado Andoni.',
    fijate: 'Tus alumnos, planes y valoraciones se guardan cifrados en el servidor del estudio y los recuperas en cualquier dispositivo.' },
];

export const REGLAS_GUIA = [
  'La app no diagnostica: trabaja con el diagnóstico del médico o fisioterapeuta.',
  'Si aparece una bandera roja de la patología, se para la clase y se deriva.',
  'Manda lo que indiquen el médico o el cirujano, aunque la app permita más.',
  'Usa iniciales o alias, nunca nombres completos ni datos de contacto.',
];

export function GuiaMonitores({ hechos, setHechos }: { hechos: number[]; setHechos: (h: number[]) => void }) {
  const [abierta, setAbierta] = useState(hechos.length < PASOS_GUIA.length);
  const toggle = (i: number) => setHechos(hechos.includes(i) ? hechos.filter((x) => x !== i) : [...hechos, i]);
  return (
    <Card className="mb-5">
      <button onClick={() => setAbierta(!abierta)} aria-expanded={abierta} className="flex min-h-[44px] w-full items-center gap-2 text-left">
        <Compass className="h-5 w-5 text-cobalt-600" />
        <span className="font-display text-lg font-semibold">Primeros 10 minutos con la app</span>
        <span className="text-sm text-slate-500">{hechos.length} de {PASOS_GUIA.length}</span>
        <ChevronDown className={cx('ml-auto h-5 w-5 text-slate-400 transition', abierta && 'rotate-180')} />
      </button>
      {abierta && <>
        <p className="mt-1 text-sm text-slate-600">Seis pasos para probar lo esencial antes de usarla en clase. Marca cada uno al terminarlo.</p>
        <ol className="mt-3 space-y-2">{PASOS_GUIA.map((p, i) => {
          const ok = hechos.includes(i);
          return (
            <li key={p.titulo} className={cx('flex gap-3 rounded-xl border p-3', ok ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200')}>
              <button onClick={() => toggle(i)} aria-pressed={ok} aria-label={`${ok ? 'Desmarcar' : 'Marcar'} paso ${i + 1}`}
                className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-semibold', ok ? 'border-transparent bg-emerald-600 text-white' : 'border-slate-300')}>
                {ok ? <Check className="h-5 w-5" /> : i + 1}</button>
              <div className="min-w-0 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2"><span className="font-semibold">{p.titulo}</span><span className="text-xs text-slate-500">{p.min} min</span>
                  {p.vista && <a href={'#' + p.vista} className="text-xs font-medium text-cobalt-700 hover:underline">Ir →</a>}</div>
                <p className="mt-0.5 text-slate-700">{p.hacer}</p>
                <p className="mt-0.5 text-slate-500"><b className="text-slate-600">Fíjate en:</b> {p.fijate}</p>
              </div>
            </li>);
        })}</ol>
        <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <div className="flex items-center gap-1.5 font-semibold"><ShieldAlert className="h-4 w-4" />Reglas del estudio</div>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{REGLAS_GUIA.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </>}
    </Card>
  );
}
