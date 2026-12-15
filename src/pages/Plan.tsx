import React, { useMemo, useState } from 'react';
import { CalendarRange, AlertTriangle, Target, RefreshCw, Dumbbell } from 'lucide-react';
import { EQUIPOS, NIVELES, PATS, exById } from '../data';
import { resolver, type Resuelto } from '../engine/rules';
import { planMensual, patsPorIds, SEMANAS } from '../engine/plan';
import { TIPOS } from '../data/clase';
import { BotonCopiar, Card, Titulo, cx } from '../components/ui';
import { limiteDolor, semaforo } from '../engine/dolor';
import type { Global } from '../App';
import { HojaCasa } from '../components/Casa';
import type { ItemCasa } from '../engine/casa';
import { SesionRegistro, type Registro } from '../components/SesionRegistro';
import { RetoSculpt } from '../components/RetoSculpt';

export type { Registro };
export interface PlanGuardado {
  para: string; pats: string[]; trimestre: number; dias: number; nivel: number; duracion: number; tipo: string; creado: string;
  semanas: { sesiones: { lista: { id: string; variante?: string }[]; notas: Record<string, string>; repetidos: string[]; registro?: Registro }[] }[];
  casa?: ItemCasa[];   // ejercicios para casa elegidos (si no, la propuesta del motor)
}

export const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];

export default function Plan({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const modo = g.planModo === 'reto' ? 'reto' : 'mes';
  const setModo = (m: 'mes' | 'reto') => setG({ planModo: m });
  const pestanas = (
    <div role="tablist" aria-label="Tipo de programa" className="mb-4 inline-flex rounded-xl border border-slate-200 bg-white p-1">
      {([['mes', 'Plan mensual', CalendarRange], ['reto', 'Reto Sculpt de 7 clases', Dumbbell]] as const).map(([id, l, I]) => (
        <button key={id} role="tab" aria-selected={modo === id} onClick={() => setModo(id)}
          className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium', modo === id ? 'bg-cobalt-600 text-white' : 'text-slate-700 hover:bg-slate-50')}><I className="h-4 w-4" />{l}</button>))}
    </div>
  );
  if (modo === 'reto') return <div>{pestanas}<RetoSculpt g={g} setG={setG} /></div>;
  return <div>{pestanas}<PlanMensual g={g} setG={setG} /></div>;
}

function PlanMensual({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const plan: PlanGuardado | null = g.plan || null;
  const [para, setPara] = useState(plan?.para || 'Alumno');
  const [pats, setPats] = useState<string[]>(plan?.pats || []);
  const [dias, setDias] = useState(plan?.dias || 2);
  const [abierta, setAbierta] = useState<string>('0-0');
  const guardados = g.grupoAlumnos || [];
  const tri = pats.includes('embarazo') ? (plan?.trimestre ?? g.trimestre ?? 2) : 2;

  const crear = () => {
    const sem = planMensual({ equipos: g.equipos, nivel: g.nivel, duracion: g.duracion, pats: patsPorIds(pats), ctx: { trimestre: tri }, tipo: g.tipoClase || undefined }, dias);
    setG({ plan: { para, pats, trimestre: tri, dias, nivel: g.nivel, duracion: g.duracion, tipo: g.tipoClase, creado: new Date().toISOString().slice(0, 10),
      semanas: sem.map((s) => ({ sesiones: s.sesiones.map((x) => ({ lista: x.items.map((r) => ({ id: r.id, variante: r.variante })), notas: x.notas, repetidos: x.repetidos })) })) } });
    setAbierta('0-0');
  };

  const resuelto = useMemo(() => {
    if (!plan) return null;
    const ps = patsPorIds(plan.pats);
    return plan.semanas.map((s) => s.sesiones.map((x) => x.lista.map((l) => { const ex = exById(l.id); return ex ? resolver(ex, ps, { trimestre: plan.trimestre }, l.variante).ok : null; }).filter(Boolean) as Resuelto[]));
  }, [plan]);

  const registrar = (si: number, di: number, r: Registro | undefined) => {
    if (!plan) return;
    const semanas = plan.semanas.map((s, i) => i !== si ? s : { sesiones: s.sesiones.map((x, j) => j !== di ? x : { ...x, registro: r }) });
    setG({ plan: { ...plan, semanas } });
  };

  const avisos = useMemo(() => {
    if (!plan) return [] as string[];
    const out: string[] = [];
    const lim = limiteDolor(patsPorIds(plan.pats));
    plan.semanas.forEach((s, i) => s.sesiones.forEach((x, j) => {
      if (x.registro?.dolor !== undefined) {
        const sm = semaforo(x.registro.dolor, x.registro.a24h, lim);
        if (sm.accion !== 'subir' && (sm.color !== 'verde')) out.push(`Semana ${i + 1}, sesión ${j + 1}: ${sm.titulo.toLowerCase()}. ${sm.texto}`);
      } else if (x.registro?.estado === 'dolor') out.push(`Semana ${i + 1}, sesión ${j + 1}: dolor. No avances: repite la semana ${Math.max(1, i)} con la versión fácil y, si persiste, deriva al médico o fisioterapeuta.`);
      else if (x.registro?.estado === 'molestia') out.push(`Semana ${i + 1}, sesión ${j + 1}: molestia. Mantén esta semana una sesión más antes de avanzar.`);
    }));
    return out;
  }, [plan]);

  const hechas = plan ? plan.semanas.flatMap((s) => s.sesiones).filter((x) => x.registro).length : 0;
  const total = plan ? plan.semanas.reduce((a, s) => a + s.sesiones.length, 0) : 0;

  const texto = () => !plan || !resuelto ? '' : [`PLAN MENSUAL · ${plan.para}${plan.pats.length ? ' · ' + plan.pats.map((id) => PATS.find((p) => p.id === id)?.nombre).join(', ') : ''}`, `${plan.dias} sesiones/semana · ${plan.duracion} min · desde ${plan.creado}`, '',
    ...SEMANAS.flatMap((d, i) => [`SEMANA ${d.n} · ${d.nombre.toUpperCase()}: ${d.objetivo}`, `Para avanzar: ${d.criterio}`,
      ...resuelto[i].flatMap((items, j) => [`  Sesión ${j + 1}`, ...items.map((r) => `   • ${r.nombre} [${EQUIPOS[r.base.equipo]}] — ${r.base.dosis}${plan.semanas[i].sesiones[j].notas[r.id] ? ` | ${plan.semanas[i].sesiones[j].notas[r.id]}` : ''}`)]), ''])].join('\n');

  return (
    <div>
      <Titulo icon={CalendarRange} sub="Un mes completo en 4 semanas que avanzan de fase: control, fuerza e integración. Un núcleo de ejercicios se repite para poder progresar sesión a sesión, y cada sesión se registra para decidir si avanzar.">Plan mensual</Titulo>

      <Card className="mb-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Para
            <input value={para} onChange={(e) => setPara(e.target.value.slice(0, 30))} list="alumnos-guardados" className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-base" placeholder="Iniciales, alias o «Grupo martes»" />
            <datalist id="alumnos-guardados">{guardados.map((a) => <option key={a.id} value={a.nombre} />)}</datalist>
          </label>
          <label className="block text-sm font-medium">Sesiones por semana
            <select value={dias} onChange={(e) => setDias(Number(e.target.value))} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select>
          </label>
        </div>
        {guardados.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm"><span className="text-slate-500">Usar un alumno del grupo:</span>
          {guardados.map((a) => <button key={a.id} onClick={() => { setPara(a.nombre); setPats(a.pats); }} className="min-h-[36px] rounded-full border border-slate-200 px-3 hover:border-cobalt-500">{a.nombre}</button>)}</div>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {pats.map((id) => <button key={id} onClick={() => setPats(pats.filter((x) => x !== id))} className="min-h-[34px] rounded-full bg-cobalt-50 px-3 text-sm text-cobalt-800 hover:bg-cobalt-100">{PATS.find((p) => p.id === id)?.nombre} ×</button>)}
          <select aria-label="Añadir patología" value="" onChange={(e) => e.target.value && !pats.includes(e.target.value) && setPats([...pats, e.target.value])} className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-2 text-base sm:w-auto">
            <option value="">+ Patología o situación (opcional)</option>
            {REGIONES.map((reg) => <optgroup key={reg} label={reg}>{PATS.filter((p) => p.region === reg).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>)}
          </select>
        </div>
        <p className="mt-3 text-sm text-slate-600">{g.duracion} min · nivel máximo {NIVELES[g.nivel]} · {TIPOS.find((t) => t.id === g.tipoClase)?.nombre || 'General'} · {g.equipos.map((e) => EQUIPOS[e]).join(', ')} <a href="#generador" className="text-cobalt-600 hover:underline">(cambiar en el generador)</a></p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={crear} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700">{plan ? <RefreshCw className="h-4 w-4" /> : <CalendarRange className="h-4 w-4" />}{plan ? 'Crear un plan nuevo' : 'Crear plan del mes'}</button>
          {plan && <BotonCopiar texto={texto} label="Copiar plan" />}
        </div>
      </Card>

      {plan && resuelto && <>
        <div className="mb-4 flex flex-wrap items-center gap-3"><div className="font-display text-lg font-semibold">{plan.para}{plan.pats.length ? ` · ${plan.pats.map((id) => PATS.find((p) => p.id === id)?.nombre).join(', ')}` : ''}</div>
          <span className="text-sm text-slate-600">{hechas} de {total} sesiones registradas</span></div>
        {avisos.map((a) => <p key={a} className="mb-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{a}</p>)}

        <ol className="space-y-4">{SEMANAS.map((d, i) => (
          <li key={d.n}><Card>
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-display text-lg font-semibold">Semana {d.n} · {d.nombre}</h3></div>
            <p className="text-sm text-slate-700">{d.objetivo}</p>
            <p className="mt-1 flex gap-1.5 text-sm text-emerald-800"><Target className="mt-0.5 h-4 w-4 shrink-0" /><span><b>Para avanzar:</b> {d.criterio}</span></p>
            <div className="mt-3 space-y-2">{resuelto[i].map((items, j) => {
              const ses = plan.semanas[i].sesiones[j]; const k = `${i}-${j}`;
              return <SesionRegistro key={k} etiqueta={`Sesión ${j + 1}`} abierta={abierta === k} onToggle={() => setAbierta(abierta === k ? '' : k)}
                items={items} notas={ses.notas} repetidos={ses.repetidos} registro={ses.registro} onRegistro={(r) => registrar(i, j, r)}
                limite={limiteDolor(patsPorIds(plan.pats))} setG={setG}
                directo={() => ({ titulo: `${plan.para} · Semana ${d.n} · Sesión ${j + 1}`, volver: 'plan', minutos: plan.duracion, items: items.map((r) => ({ id: r.id, variante: r.variante, nombre: r.nombre, prec: [...(ses.notas[r.id] ? [ses.notas[r.id]] : []), ...r.precauciones.map((p) => p.txt)] })) })} />;
            })}</div>
          </Card></li>
        ))}</ol>
        <HojaCasa para={plan.para} pats={plan.pats} trimestre={plan.trimestre} items={plan.casa} setItems={(casa) => setG({ plan: { ...plan, casa } })} />
        <p className="mt-4 text-xs text-slate-500">El plan y los registros se guardan en este dispositivo y, si has entrado con tu cuenta de monitor, cifrados en el servidor del estudio. Usa iniciales o alias.</p>
      </>}
    </div>
  );
}
