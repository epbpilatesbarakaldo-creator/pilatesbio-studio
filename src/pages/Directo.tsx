import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minus, Pause, Play, Plus, RotateCcw, Volume2, VolumeX, X, AlertTriangle, SkipForward } from 'lucide-react';
import { COLORES, EQUIPOS, PATS, exById } from '../data';
import { cx } from '../components/ui';
import { ensenarDe } from '../engine/ensenar';
import { efectivo } from '../engine/rules';
import { EscapeDirecto } from '../components/Escapes';
import { PreguntasCorregir } from '../components/Sahrmann';
import { PorQueMuelle } from '../components/Historia';
import { MediaEjercicio } from '../components/Media';
import { vecino } from '../engine/escaleras';
import { limiteDolor } from '../engine/dolor';
import { SemaforoDolor } from '../components/SemaforoDolor';
import { AjusteClase, ajusteClase } from '../engine/comparar';
import type { Global } from '../App';

export interface ItemDirecto { id: string; variante?: string; nombre: string; prec: string[]; ajuste?: AjusteClase | null;
  /** Segundos previstos para este ejercicio (Clase de la semana); sin ellos, la clase se reparte a partes iguales */
  seg?: number }
export interface ClaseDirecto { titulo: string; volver: string; minutos: number; items: ItemDirecto[] }

/** Prepara una clase para el modo directo a partir de ejercicios ya resueltos por el motor.
 *  Con patologías, añade el ajuste del comparador A/B (muelles, rango, apoyo) y cuánto baja la carga. */
export function claseDesde(titulo: string, volver: string, minutos: number, rs: { id: string; variante?: string; nombre: string; precauciones: { txt: string }[] }[], pats: any[] = [], trimestre = 2): ClaseDirecto {
  return { titulo, volver, minutos, items: rs.map((r) => ({ id: r.id, variante: r.variante, nombre: r.nombre, prec: r.precauciones.map((p) => p.txt),
    ajuste: pats.length ? ajusteClase(exById(r.id), pats, { trimestre }) : null })) };
}

const hexDe = (id: string) => COLORES.find((c) => c.id === id)?.hex || '#999';
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

function pitido() {
  try {
    const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return;
    const ctx = new C();
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i === 2 ? 1046 : 784; g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.22);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch { /* sin audio */ }
}

function decir(texto: string) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto); u.lang = 'es-ES'; u.rate = 1;
    const v = s.getVoices().find((x) => x.lang.startsWith('es-ES')) || s.getVoices().find((x) => x.lang.startsWith('es'));
    if (v) u.voice = v;
    s.speak(u);
  } catch { /* sin voz */ }
}

export default function Directo({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const clase = g.directo;
  const total = clase?.items.length || 0;
  const porDefecto = clase ? Math.max(60, Math.round((clase.minutos * 60) / Math.max(1, total) / 15) * 15) : 180;
  const [i, setI] = useState(0);
  const [dur, setDur] = useState(clase?.items[0]?.seg ?? porDefecto);
  const [resta, setResta] = useState(clase?.items[0]?.seg ?? porDefecto);
  const [corre, setCorre] = useState(false);
  const [voz, setVoz] = useState(false);
  const [auto, setAuto] = useState(false);
  const [dolor, setDolor] = useState<Record<number, number>>({});
  const lock = useRef<any>(null);
  const salir = () => { window.speechSynthesis?.cancel(); if (document.fullscreenElement) document.exitFullscreen?.(); location.hash = clase?.volver || 'generador'; };

  const ir = useCallback((n: number) => {
    if (!clase) return;
    const k = Math.min(Math.max(n, 0), total - 1);
    const d = clase.items[k].seg ?? dur;
    setI(k); setDur(d); setResta(d);
  }, [clase, total, dur]);

  // Temporizador
  useEffect(() => {
    if (!corre) return;
    const t = setInterval(() => setResta((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [corre]);
  useEffect(() => {
    if (resta !== 0 || !corre) return;
    pitido();
    if (auto && i < total - 1) ir(i + 1); else setCorre(false);
  }, [resta, corre, auto, i, total, ir]);

  // Pantalla encendida mientras corre
  useEffect(() => {
    let vivo = true;
    if (corre && (navigator as any).wakeLock) (navigator as any).wakeLock.request('screen').then((l: any) => { if (vivo) lock.current = l; else l.release(); }).catch(() => {});
    return () => { vivo = false; lock.current?.release?.().catch?.(() => {}); lock.current = null; };
  }, [corre]);

  // Teclado: flechas y espacio
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') ir(i + 1);
      else if (e.key === 'ArrowLeft') ir(i - 1);
      else if (e.key === ' ') { e.preventDefault(); setCorre((c) => !c); }
      else if (e.key === 'Escape' && !document.fullscreenElement) salir();
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });

  const it = clase?.items[i];
  const ex = it ? exById(it.id) : null;

  // Voz al cambiar de ejercicio
  useEffect(() => {
    if (!voz || !ex || !it) return;
    const r = ex.respiracion?.map((x: any) => `${x.fase === 'inhala' ? 'inhala' : 'exhala'}, ${x.accion}`).join('. ') || '';
    decir(`${it.nombre}. ${ex.dosis}. ${r}.`);
  }, [i, voz]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!clase || !it || !ex) {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950 p-6 text-center text-white">
        <div><p className="mb-4 text-lg">No hay ninguna clase preparada para dar en directo.</p>
          <a href="#generador" className="inline-flex min-h-[48px] items-center rounded-xl bg-cobalt-600 px-5 font-medium">Ir al generador</a></div>
      </div>
    );
  }

  const sig = clase.items[i + 1];
  const pct = (100 * (dur - resta)) / dur;
  const btn = 'grid h-12 w-12 place-items-center rounded-full bg-white/10 hover:bg-white/20';

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-slate-950 text-white">
      {/* Barra superior */}
      <header className="flex items-center gap-3 px-4 pt-3 sm:px-6">
        <button onClick={salir} aria-label="Salir del modo directo" className={btn}><X className="h-6 w-6" /></button>
        <div className="min-w-0 flex-1"><div className="truncate text-sm text-slate-400">{clase.titulo}</div>
          <div className="font-display text-lg font-semibold">Ejercicio {i + 1} de {total}</div></div>
        <button onClick={() => setVoz(!voz)} aria-pressed={voz} aria-label={voz ? 'Desactivar voz' : 'Leer en voz alta'} className={cx(btn, voz && 'bg-cobalt-600 hover:bg-cobalt-700')}>{voz ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}</button>
        <button onClick={() => setAuto(!auto)} aria-pressed={auto} aria-label="Pasar automáticamente al acabar el tiempo" title="Avance automático" className={cx(btn, auto && 'bg-cobalt-600 hover:bg-cobalt-700')}><SkipForward className="h-5 w-5" /></button>
        <button onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})} aria-label="Pantalla completa" className={cx(btn, 'hidden sm:grid')}><Maximize className="h-5 w-5" /></button>
      </header>
      <div className="mx-4 mt-3 flex gap-1 sm:mx-6" aria-hidden>
        {clase.items.map((_, k) => <button key={k} tabIndex={-1} onClick={() => ir(k)} className={cx('h-1.5 flex-1 rounded-full', k < i ? 'bg-cobalt-500' : k === i ? 'bg-white' : 'bg-white/15')} />)}
      </div>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-3 py-1">{EQUIPOS[ex.equipo]}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">{ex.dosis}</span>
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">{it.nombre}</h1>
          <MediaEjercicio key={ex.id} id={ex.id} nombre={it.nombre} className="mt-4" oscuro />
          {ex.muelles?.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-4 text-lg">
            {(it.ajuste?.muelles ? Object.entries(it.ajuste.muelles).filter(([, n]) => n > 0).map(([color, n]) => ({ color, n })) : ex.muelles).map((m: any, k: number) => <span key={k} className="inline-flex items-center gap-2">{Array.from({ length: m.n }).map((_, j) => <span key={j} className="h-6 w-6 rounded-full ring-2 ring-white/30" style={{ background: hexDe(m.color) }} />)}<span>{m.n} {m.color}</span></span>)}
            {it.ajuste?.muelles && <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-200">ajustado</span>}
          </div>}
          <PorQueMuelle ex={ex} oscuro />
          {it.ajuste && <div className="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Ajuste por {it.ajuste.patNombre.split(' y ')[0].toLowerCase()}</span>
              <span className="font-display text-2xl font-bold tabular-nums text-emerald-300">−{Math.abs(it.ajuste.delta)} % <span className="text-base font-medium">en {it.ajuste.zona}</span></span></div>
            <p className="mt-1 text-xl">{it.ajuste.texto.charAt(0).toUpperCase() + it.ajuste.texto.slice(1)}</p>
          </div>}

          {it.prec.map((p) => <p key={p} className="mt-3 flex gap-2 rounded-xl bg-amber-400/15 p-3 text-lg text-amber-200"><AlertTriangle className="mt-1 h-5 w-5 shrink-0" />{p}</p>)}
          <div className="mt-6 space-y-3">
            {ex.respiracion?.map((r: any, k: number) => (
              <div key={k} className={cx('flex items-start gap-4 rounded-2xl p-4', r.fase === 'inhala' ? 'bg-sky-500/15' : 'bg-emerald-500/15')}>
                <span className={cx('w-24 shrink-0 font-display text-xl font-bold uppercase', r.fase === 'inhala' ? 'text-sky-300' : 'text-emerald-300')}>{r.fase === 'inhala' ? 'Inhala' : 'Exhala'}</span>
                <span className="text-xl sm:text-2xl">{r.accion}</span>
              </div>
            ))}
          </div>

          {ensenarDe(ex.id) && <div className="mt-6 rounded-2xl border border-cobalt-500/40 bg-cobalt-500/10 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-cobalt-300">Indicación clave</div>
            <p className="mt-1 text-2xl font-medium">«{ensenarDe(ex.id)!.cue}»</p>
            {ensenarDe(ex.id)!.errores.slice(0, 1).map((e) => <p key={e.error} className="mt-2 text-base text-slate-300"><b className="text-amber-300">Si ves:</b> {e.error} <b className="text-emerald-300">→</b> {e.corregir}</p>)}
          </div>}
          {ex.claves?.length > 0 && <ul className="mt-6 space-y-2 text-lg text-slate-200">
            {ex.claves.slice(0, 3).map((c: string) => <li key={c} className="flex gap-3"><span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-cobalt-500" />{c}</li>)}
          </ul>}
          <EscapeDirecto ex={{ ...ex, tags: efectivo(ex, it.variante).tags }} />
          <PreguntasCorregir oscuro />
          {(() => {
            const pats = PATS.filter((p) => g.pats.includes(p.id));
            const baja = vecino(ex, -1, pats), sube = vecino(ex, 1, pats);
            return <>
              {(baja || sube) && <div className="mt-4 grid gap-2 text-base sm:grid-cols-2">
                {baja && <p className="rounded-xl bg-white/5 p-3"><b className="text-amber-300">Si cuesta:</b> {baja.nombre}</p>}
                {sube && <p className="rounded-xl bg-white/5 p-3"><b className="text-emerald-300">Si le sobra:</b> {sube.nombre}</p>}
              </div>}
              <details className="mt-3 rounded-xl bg-white/5 p-3" open={dolor[i] !== undefined}>
                <summary className="cursor-pointer text-base font-medium">Semáforo de dolor</summary>
                <SemaforoDolor oscuro limite={limiteDolor(pats)} durante={dolor[i]} bajar={baja?.nombre}
                  onDurante={(n) => setDolor((d) => { const c = { ...d }; if (n === undefined) delete c[i]; else c[i] = n; return c; })} />
              </details>
            </>;
          })()}
          {ex.errores?.length > 0 && <p className="mt-4 text-sm text-slate-400"><b className="text-slate-300">Vigila:</b> {ex.errores.slice(0, 2).join(' · ')}</p>}
        </section>

        {/* Temporizador */}
        <aside className="flex flex-col items-center gap-4 rounded-3xl bg-white/5 p-5 lg:self-start">
          <div className="relative grid h-48 w-48 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6" />
              <circle cx="50" cy="50" r="45" fill="none" stroke={resta <= 10 ? '#f59e0b' : '#3b82f6'} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(283 * pct) / 100} 283`} /></svg>
            <div className="text-center"><div className="font-display text-5xl font-bold tabular-nums" aria-live="off">{mmss(resta)}</div>
              <div className="text-xs text-slate-400">de {mmss(dur)}</div></div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { const d = Math.max(30, dur - 30); setDur(d); setResta((r) => Math.min(r, d)); }} aria-label="Restar 30 segundos" className={btn}><Minus className="h-5 w-5" /></button>
            <button onClick={() => { if (resta <= 0) setResta(dur); setCorre(!corre); }} aria-label={corre ? 'Pausar' : 'Empezar'} className="grid h-16 w-16 place-items-center rounded-full bg-cobalt-600 hover:bg-cobalt-700">{corre ? <Pause className="h-7 w-7" /> : <Play className="ml-1 h-7 w-7" />}</button>
            <button onClick={() => { setDur(dur + 30); setResta((r) => r + 30); }} aria-label="Sumar 30 segundos" className={btn}><Plus className="h-5 w-5" /></button>
          </div>
          <button onClick={() => setResta(dur)} className="inline-flex min-h-[40px] items-center gap-1.5 text-sm text-slate-400 hover:text-white"><RotateCcw className="h-4 w-4" />Reiniciar tiempo</button>
          {sig && <div className="w-full rounded-2xl bg-white/5 p-3 text-sm"><div className="text-slate-400">Siguiente</div><div className="font-medium">{sig.nombre}</div>
            {exById(sig.id)?.equipo !== ex.equipo && <div className="mt-1 text-xs text-amber-300">Cambio de aparato: {EQUIPOS[exById(sig.id)?.equipo]}</div>}</div>}
        </aside>
      </main>

      <footer className="sticky bottom-0 flex items-center gap-3 bg-slate-950/95 px-4 pb-4 pt-2 sm:px-6">
        <button onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Anterior" className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-white/10 px-4 text-lg font-medium disabled:opacity-30 sm:flex-1"><ChevronLeft className="h-6 w-6" /><span className="hidden sm:inline">Anterior</span></button>
        <button onClick={() => { if (resta <= 0) setResta(dur); setCorre(!corre); }} aria-label={corre ? 'Pausar' : 'Empezar'} className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 text-2xl font-bold tabular-nums lg:hidden">
          {corre ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}<span className={resta <= 10 ? 'text-amber-400' : ''}>{mmss(resta)}</span></button>
        {i < total - 1
          ? <button onClick={() => ir(i + 1)} className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-cobalt-600 sm:flex-[2] text-lg font-semibold hover:bg-cobalt-700">Siguiente<ChevronRight className="h-6 w-6" /></button>
          : <button onClick={salir} className="inline-flex min-h-[56px] flex-1 items-center justify-center rounded-2xl bg-emerald-600 sm:flex-[2] text-lg font-semibold hover:bg-emerald-700">Terminar clase</button>}
      </footer>
    </div>
  );
}
