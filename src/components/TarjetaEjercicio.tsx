import React, { useMemo, useState } from 'react';
import { Activity, AlertTriangle, BookOpen, Microscope, ArrowLeftRight, ChevronDown, Repeat, ShieldCheck, Wind } from 'lucide-react';
import { BLOQUES, COLORES, EQUIPOS, NIVELES } from '../data';
import { alternativas, esRecomendado, Config } from '../engine/session';
import { Resuelto } from '../engine/rules';
import { AjusteClase, ajusteClase } from '../engine/comparar';
import { Badge, BotonCopiar, Card, cx } from './ui';

export const hexDe = (id: string) => COLORES.find((c) => c.id === id)?.hex || '#999';

/** Ficha en texto de un ejercicio de la clase (para copiar) */
export function ficha(r: Resuelto, aj?: AjusteClase | null) {
  const b = r.base;
  return [
    `${r.nombre} · ${EQUIPOS[b.equipo]} · ${NIVELES[b.nivel]}`,
    `Dosis: ${b.dosis}`,
    b.muelles ? `Muelles: ${aj?.muelles ? Object.entries(aj.muelles).filter(([, k]) => k > 0).map(([c, k]) => `${k} ${c}`).join(' + ') + ' (ajustado)' : b.muelles.map((m: any) => `${m.n} ${m.color}`).join(' + ')}` : '',
    `Respiración: ${b.respiracion.map((f: any) => `${f.fase} → ${f.accion}`).join('; ')}`,
    `Enfoque: ${b.enfoque.join(', ')}`,
    r.sustituidoDe ? `Sustituye a: ${r.sustituidoDe}` : '',
    ...r.precauciones.map((p) => `Precaución (${p.pat}): ${p.txt}`),
    aj ? `Ajuste (${aj.patNombre}): ${aj.texto} → −${Math.abs(aj.delta)} % de carga en ${aj.zona}` : '',
    `Claves: ${b.claves.join('; ')}`,
    b.errores?.length ? `Errores frecuentes: ${b.errores.join('; ')}` : '',
  ].filter(Boolean).join('\n');
}

/** Tarjeta de un ejercicio de la clase: dosis, muelles, respiración, claves, errores, precauciones y sustituir */
export function Tarjeta({ r, n, cfg, sesion, onCambiar, onFicha, onAB, tiempo, extra }: {
  r: Resuelto; n: number; cfg: Config; sesion: Resuelto[]; onCambiar: (nuevo: Resuelto) => void; onFicha: (id: string) => void; onAB: (exId: string, patId: string) => void;
  /** Minutos dentro de la clase, p. ej. «min 8–13» */
  tiempo?: string;
  /** Contenido añadido al final (escalera de la Clase de la semana) */
  extra?: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  const aj = useMemo(() => ajusteClase(r.base, cfg.pats, cfg.ctx), [r, cfg.pats, cfg.ctx]);
  const alts = useMemo(() => (abierto ? alternativas(r, sesion, cfg) : []), [abierto, r, sesion, cfg]);
  const b = r.base;
  return (
    <Card>
      <div className="flex flex-wrap items-start gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-900 font-display text-sm font-bold text-white">{n}</div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold leading-tight">{r.nombre}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {tiempo && <Badge tono="azul">{tiempo}</Badge>}
            <Badge tono="azul">{EQUIPOS[b.equipo]}</Badge><Badge>{NIVELES[b.nivel]}</Badge><Badge>{BLOQUES[b.bloque]}</Badge>
            {/EPB/.test(b.fuente || '') && <Badge tono="verde"><BookOpen className="h-3 w-3" />Manual del estudio</Badge>}
            {r.sustituidoDe && <Badge tono="azul"><Repeat className="h-3 w-3" />Sustituye a {r.sustituidoDe}</Badge>}
            {!r.sustituidoDe && !r.precauciones.length && cfg.pats.length > 0 && <Badge tono="verde"><ShieldCheck className="h-3 w-3" />Seguro</Badge>}
          </div>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-slate-500">Dosis</dt><dd>{b.dosis}</dd>
        {b.muelles && <><dt className="text-slate-500">Muelles</dt><dd className="flex flex-wrap items-center gap-2">{(aj?.muelles ? Object.entries(aj.muelles).filter(([, k]) => k > 0).map(([color, k]) => ({ color, n: k })) : b.muelles).map((m: any, i: number) => <span key={i} className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: hexDe(m.color) }} />{m.n} {m.color}</span>)}
          {aj?.muelles && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">ajustado</span>}</dd></>}
        <dt className="text-slate-500">Enfoque</dt><dd>{b.enfoque.join(', ')}</dd>
        <dt className="text-slate-500"><Wind className="inline h-4 w-4" /> Respiración</dt>
        <dd><ol className="space-y-0.5">{b.respiracion.map((f: any, i: number) => <li key={i}><span className={cx('font-medium', f.fase === 'inhala' ? 'text-cobalt-600' : 'text-emerald-700')}>{f.fase === 'inhala' ? 'Inhala' : 'Exhala'}</span> · {f.accion}</li>)}</ol></dd>
        <dt className="text-slate-500">Claves</dt><dd>{b.claves.join(' · ')}</dd>
        {b.errores?.length > 0 && <><dt className="text-slate-500">Errores</dt><dd>{b.errores.join(' · ')}</dd></>}
      </dl>
      {r.precauciones.map((p, i) => (
        <div key={i} className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="h-4 w-4 shrink-0" /><span><b>{p.pat}:</b> {p.txt}</span></div>
      ))}
      {aj && (
        <a href="#simulador" onClick={() => onAB(r.base.id, aj.pat)} className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950 hover:border-emerald-400">
          <Activity className="h-5 w-5 shrink-0 text-emerald-700" />
          <span className="min-w-0 flex-1"><b>Ajuste{cfg.pats.length > 1 ? ` por ${aj.patNombre.split(' y ')[0].toLowerCase()}` : ''}:</b> {aj.texto} <span className="whitespace-nowrap font-medium text-emerald-700 underline-offset-2 hover:underline">Ver A/B</span></span>
          <span className="shrink-0 text-right font-display text-lg font-bold leading-tight tabular-nums text-emerald-700">−{Math.abs(aj.delta)} %<span className="block text-[11px] font-medium">en {aj.zona}</span></span>
        </a>
      )}
      {extra}
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setAbierto(!abierto)} aria-expanded={abierto} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 text-sm font-medium text-white hover:bg-cobalt-700">
          <ArrowLeftRight className="h-4 w-4" />Sustituir ejercicio<ChevronDown className={cx('h-4 w-4 transition', abierto && 'rotate-180')} />
        </button>
        <BotonCopiar texto={() => ficha(r, aj)} />
        <a href="#biomecanica" onClick={() => onFicha(r.id)} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Microscope className="h-4 w-4" />Ficha biomecánica</a>
      </div>
      {abierto && (
        <div className="mt-3 rounded-xl border border-slate-200">
          {alts.length ? alts.slice(0, 8).map((a) => (
            <button key={a.key} onClick={() => { onCambiar(a); setAbierto(false); }} className="flex min-h-[44px] w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left text-sm last:border-0 hover:bg-slate-50">
              <span className="min-w-0"><span className="font-medium">{a.nombre}</span><span className="block text-xs text-slate-500">{EQUIPOS[a.base.equipo]} · {BLOQUES[a.base.bloque]}</span></span>
              <span className="flex flex-wrap justify-end gap-1">{esRecomendado(r, a) ? <Badge tono="azul">Recomendado</Badge> : null}{a.precauciones.length ? <Badge tono="ambar">Precaución</Badge> : <Badge tono="verde">Seguro</Badge>}</span>
            </button>
          )) : <p className="p-3 text-sm text-slate-500">No hay alternativas compatibles con los filtros actuales.</p>}
        </div>
      )}
    </Card>
  );
}
