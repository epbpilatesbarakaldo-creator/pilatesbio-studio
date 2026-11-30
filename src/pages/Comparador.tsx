import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Info, Minus, Plus, RotateCcw, ShieldAlert, TriangleAlert } from 'lucide-react';
import { COLORES, EQUIPOS, EX, PATS } from '../data';
import { PARAMS, segmentos } from '../engine/biomech';
import { Adaptacion, ConfigAB, adaptar, bioDe, cambios, cargaAB, txtMuelles } from '../engine/comparar';
import { infracciones, precauciones } from '../engine/rules';
import { EVIDENCIA_PAT } from '../data/evidencia';
import { Evidencia } from '../components/Evidencia';
import Diagram from '../components/Diagram';
import { Card, Deslizador, Etiqueta, cx } from '../components/ui';
import type { Global } from '../App';

const SIMULABLES = EX.filter((e) => e.biomecanica?.simulador);
const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];
const fmt = (v: number, d = 0) => v.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d });
const signo = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} %`;
const colorMuelles = (c: Record<string, number>) => COLORES.flatMap((x) => Array(c[x.id] || 0).fill(x.hex));

function Veredicto({ excl, prec, sustituto }: { excl: string[]; prec: { pat: string; txt: string }[]; sustituto?: string }) {
  if (excl.length) return (
    <div className="rounded-xl bg-red-50 p-2.5 text-sm text-red-800"><div className="flex items-center gap-1.5 font-semibold"><ShieldAlert className="h-4 w-4 shrink-0" />Excluido</div>
      <div className="mt-0.5 text-xs">{excl.map((e) => e.split(': ').slice(1).join(': ')).join(' · ')}</div>
      {sustituto && <div className="mt-1 text-xs">El motor propone: <b>{sustituto}</b></div>}</div>
  );
  if (prec.length) return (
    <div className="rounded-xl bg-amber-50 p-2.5 text-sm text-amber-900"><div className="flex items-center gap-1.5 font-semibold"><TriangleAlert className="h-4 w-4 shrink-0" />Con precaución</div>
      <ul className="mt-0.5 list-disc pl-4 text-xs">{prec.map((p) => <li key={p.txt}>{p.txt}</li>)}</ul></div>
  );
  return <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 p-2.5 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />Seguro según el motor</div>;
}

export default function Comparador({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const ex = SIMULABLES.find((e) => e.id === g.simEx) || SIMULABLES[0];
  const patId = g.simPat || g.pats[0] || 'femoropatelar';
  const pat = PATS.find((p) => p.id === patId) || PATS[0];
  const ctx = { trimestre: g.trimestre };
  const ad = useMemo<Adaptacion>(() => adaptar(ex, pat, ctx), [ex, pat, g.trimestre]);
  const [bMano, setBMano] = useState<ConfigAB | null>(null);
  useEffect(() => setBMano(null), [ad]);
  const b = bMano || ad.b;
  const adv: Adaptacion = { ...ad, b };
  const s = segmentos(g.altura, g.peso);
  const c = cargaAB(ex, adv, s, g.fref);
  const lista = cambios(ex, adv);
  const vB = bMano ? { excl: infracciones(b.tags, bioDe(ex, b), [pat]), prec: precauciones(b.tags, [pat], ctx) } : ad.vB;
  const sinCambios = !lista.length && !ad.razones.length;
  const conMuelles = !!ex.muelles?.length;
  const setB = (patch: Partial<ConfigAB>) => setBMano({ ...b, ...patch, params: { ...b.params, ...(patch.params || {}) } });
  const setC = (id: string, d: number) => setB({ muelles: { ...b.muelles, [id]: Math.max(0, Math.min(4, (b.muelles[id] || 0) + d)) } });

  const tonoDelta = !c ? 'text-slate-700' : c.delta <= -10 ? 'text-emerald-600' : c.delta < 10 ? 'text-slate-700' : 'text-amber-600';

  return (
    <div className="space-y-4">
      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ab-ej" className="mb-1 block text-sm font-medium text-slate-500">Ejercicio</label>
            <select id="ab-ej" value={ex.id} onChange={(e) => setG({ simEx: e.target.value })} className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
              {Object.keys(EQUIPOS).map((eq) => (
                <optgroup key={eq} label={EQUIPOS[eq]}>{SIMULABLES.filter((e) => e.equipo === eq).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ab-pat" className="mb-1 block text-sm font-medium text-slate-500">Lesión o condición</label>
            <select id="ab-pat" value={pat.id} onChange={(e) => setG({ simPat: e.target.value })} className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
              {REGIONES.map((r) => <optgroup key={r} label={r}>{PATS.filter((p) => p.region === r).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>)}
            </select>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">Alumno de {g.altura} cm y {g.peso} kg{conMuelles ? ` · muelle rojo = ${fmt(g.fref, 1)} kgf` : ''}{pat.id === 'embarazo' ? ` · ${g.trimestre}.º trimestre` : ''}. Cámbialo en «Un ejercicio».</p>
      </Card>

      {c && (
        <Card>
          {sinCambios ? (
            <div className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /><p>Para <b>{pat.nombre}</b>, el <b>{ex.nombre}</b> no necesita adaptación: el motor no encuentra nada que evitar ni límites que se superen.</p></div>
          ) : (
            <>
              <div className="text-sm text-slate-500">{c.rA.principal.label}</div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span className={cx('font-display text-5xl font-bold tabular-nums', tonoDelta)}>{signo(c.delta)}</span>
                <span className="tabular-nums text-slate-600">{fmt(c.rA.principal.valor, c.rA.principal.unidad === 'N·m' ? 0 : 1)} → {fmt(c.rB.principal.valor, c.rB.principal.unidad === 'N·m' ? 0 : 1)} {c.rA.principal.unidad}</span>
              </div>
              {c.delta > 5 && <p className="mt-1 text-sm text-amber-800">Aquí la carga sube: el ajuste protege otra estructura. Mira el porqué más abajo.</p>}
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div><div className="mb-1 text-xs font-semibold uppercase text-slate-500">A · Estándar</div><Veredicto {...ad.vA} /></div>
                <ArrowRight className="mx-auto hidden h-5 w-5 text-slate-400 sm:block" />
                <div><div className="mb-1 text-xs font-semibold uppercase text-slate-500">B · Adaptado{bMano ? ' (a mano)' : ''}</div><Veredicto {...vB} sustituto={vB.excl.length ? ad.sustituto : undefined} /></div>
              </div>
            </>
          )}
        </Card>
      )}

      {c && !sinCambios && (
        <div className="grid gap-4 lg:grid-cols-2">
          {([['A · Estándar', ad.a, c.rA, '#64748b'], ['B · Adaptado', b, c.rB, c.delta <= 0 ? '#059669' : '#d97706']] as const).map(([t, cfg, r, col]) => (
            <Card key={t} className="min-w-0">
              <div className="flex items-baseline justify-between gap-2"><h3 className="font-display text-lg font-semibold">{t}</h3>
                <span className="font-display text-xl font-bold tabular-nums" style={{ color: col }}>{fmt(r.principal.valor, r.principal.unidad === 'N·m' ? 0 : 1)} <span className="text-sm font-medium text-slate-500">{r.principal.unidad}</span></span></div>
              <Diagram geom={r.geom} colores={colorMuelles(cfg.muelles)} color={col} grosor={Math.max(2.5, Math.min(12, 2.5 + r.principal.valor / 12))} />
              <dl className="mt-1 grid grid-cols-2 gap-2 text-sm">
                {(PARAMS[ex.biomecanica.simulador] || []).map((q) => {
                  const v = cfg.params[q.k];
                  return <div key={q.k}><dt className="text-xs text-slate-500">{q.label}</dt><dd className="font-medium">{q.opciones ? q.opciones.find((o) => o.v === v)?.l : `${v}${q.unidad ?? ''}`}</dd></div>;
                })}
                {conMuelles && <div><dt className="text-xs text-slate-500">Muelles</dt><dd className="font-medium">{txtMuelles(cfg.muelles)}</dd></div>}
              </dl>
            </Card>
          ))}
        </div>
      )}

      {c && !sinCambios && (
        <Card>
          <h2 className="mb-2 font-display text-lg font-semibold">Qué cambia y por qué</h2>
          {ad.variante && <p className="mb-2 text-sm"><span className="rounded-md bg-cobalt-50 px-1.5 py-0.5 text-xs font-semibold text-cobalt-700">Variante del catálogo</span> {ad.variante}</p>}
          {!!lista.length && <ul className="mb-3 divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
            {lista.map((x, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-2 px-3 py-2">
                <span className="text-slate-500">{x.variable === 'Elimina' ? 'Desaparece:' : x.variable === 'Añade' ? 'Aparece:' : `${x.variable}:`}</span>
                {x.variable === 'Elimina' ? <span className="font-medium line-through decoration-red-400">{x.de}</span>
                  : x.variable === 'Añade' ? <span className="font-medium">{x.a}</span>
                  : <><span className="tabular-nums">{x.de}</span><ArrowRight className="h-3.5 w-3.5 text-slate-400" /><span className="font-semibold tabular-nums">{x.a}</span></>}
              </li>
            ))}
          </ul>}
          <ul className="space-y-1.5 text-sm">{ad.razones.map((r) => <li key={r} className="flex gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" /><span>{r}</span></li>)}</ul>
        </Card>
      )}

      {c && !sinCambios && (
        <Card>
          <h2 className="mb-1 font-display text-lg font-semibold">Demanda por grupo muscular</h2>
          <p className="mb-3 text-sm text-slate-500">Fuerza estimada de cada grupo en A (gris) y en B (color).</p>
          <div className="space-y-3">
            {(() => {
              const max = Math.max(1, ...c.grupos.flatMap((x) => [x.a, x.b]));
              return c.grupos.map((gr) => (
                <div key={gr.nombre}>
                  <div className="mb-1 flex justify-between gap-2 text-sm"><span>{gr.nombre} <span className="text-xs text-slate-400">{gr.rol}</span></span>
                    <span className={cx('shrink-0 font-semibold tabular-nums', gr.pct === null ? 'text-amber-700' : gr.pct <= -10 ? 'text-emerald-700' : gr.pct >= 10 ? 'text-amber-700' : 'text-slate-600')}>{gr.pct === null ? 'aparece' : gr.b === 0 && gr.a > 0 ? 'desaparece' : signo(gr.pct)}</span></div>
                  <div className="space-y-1">
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-400 transition-all motion-reduce:transition-none" style={{ width: `${(100 * gr.a) / max}%` }} /></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={cx('h-full rounded-full transition-all motion-reduce:transition-none', gr.b <= gr.a ? 'bg-emerald-500' : 'bg-amber-500')} style={{ width: `${(100 * gr.b) / max}%` }} /></div>
                  </div>
                </div>
              ));
            })()}
          </div>
        </Card>
      )}

      {c && !sinCambios && (
        <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-4 font-medium">Ajustar B a mano<ChevronDown className="h-4 w-4 transition group-open:rotate-180" /></summary>
          <div className="border-t border-slate-100 p-4">
            {(PARAMS[ex.biomecanica.simulador] || []).map((q) => q.opciones ? (
              <div key={q.k} className="mb-4"><Etiqueta>{q.label}</Etiqueta>
                <div className="flex rounded-xl bg-slate-100 p-1">{q.opciones.map((o) => (
                  <button key={String(o.v)} onClick={() => setB({ params: { [q.k]: o.v } })} aria-pressed={b.params[q.k] === o.v}
                    className={cx('min-h-[40px] flex-1 rounded-lg text-sm font-medium', b.params[q.k] === o.v ? 'bg-white shadow' : 'text-slate-600')}>{o.l}</button>
                ))}</div></div>
            ) : (
              <Deslizador key={q.k} id={`b-${q.k}`} label={q.label} valor={b.params[q.k] ?? 0} min={q.min!} max={q.max!} unidad={q.unidad} onChange={(v) => setB({ params: { [q.k]: v } })} />
            ))}
            {conMuelles && <><Etiqueta>Muelles de B</Etiqueta><div className="space-y-2">{COLORES.map((col) => (
              <div key={col.id} className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: col.hex }} /><span className="flex-1 text-sm font-medium">{col.nombre}</span>
                <button aria-label={`Quitar ${col.nombre}`} onClick={() => setC(col.id, -1)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200"><Minus className="h-4 w-4" /></button>
                <span className="w-5 text-center font-semibold tabular-nums">{b.muelles[col.id] || 0}</span>
                <button aria-label={`Añadir ${col.nombre}`} onClick={() => setC(col.id, 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200"><Plus className="h-4 w-4" /></button>
              </div>))}</div></>}
            {bMano && <button onClick={() => setBMano(null)} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium"><RotateCcw className="h-4 w-4" />Volver a la adaptación propuesta</button>}
            <p className="mt-3 text-xs text-slate-500">El veredicto del motor tiene en cuenta los límites de flexión que pongas aquí; los elementos de riesgo (cabeza elevada, palanca larga…) son los de la adaptación propuesta.</p>
          </div>
        </details>
      )}

      <Evidencia ids={EVIDENCIA_PAT[pat.id]} />
      <p className="text-xs text-slate-500">Modelo simplificado con segmentos de Winter: sirve para comparar dos configuraciones del mismo ejercicio, no son mediciones reales. Ante dolor o banderas rojas manda la valoración clínica.</p>
    </div>
  );
}
