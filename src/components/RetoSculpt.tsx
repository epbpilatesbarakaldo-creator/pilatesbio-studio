import React, { useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, Dumbbell, RefreshCw, Target, Trophy } from 'lucide-react';
import { EQUIPOS, NIVELES, PATS, exById } from '../data';
import { resolver, type Resuelto } from '../engine/rules';
import { CLASES_RETO, conPeso, fechasReto, proximoLunes, retoSculpt } from '../engine/reto';
import { patsPorIds } from '../engine/plan';
import { limiteDolor } from '../engine/dolor';
import type { ItemCasa } from '../engine/casa';
import { BotonCopiar, Card, Titulo, cx } from './ui';
import { SesionRegistro, avisosRegistro, type Registro } from './SesionRegistro';
import { HojaCasa } from './Casa';
import type { Global } from '../App';

export interface RetoGuardado {
  para: string; pats: string[]; trimestre: number; nivel: number; duracion: number; creado: string; inicio: string; porSemana: number;
  clases: { lista: { id: string; variante?: string }[]; notas: Record<string, string>; repetidos: string[]; registro?: Registro }[];
  casa?: ItemCasa[];
}

const REGIONES = ['Columna', 'Hombro', 'Cadera', 'Rodilla', 'Tobillo y pie', 'Poblaciones especiales'];
const fecha = (d: Date) => d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const COLOR = { hecha: 'bg-emerald-500', molestia: 'bg-amber-500', dolor: 'bg-red-600' } as const;

export function RetoSculpt({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const reto: RetoGuardado | null = g.reto || null;
  const [para, setPara] = useState(reto?.para || 'Alumno');
  const [pats, setPats] = useState<string[]>(reto?.pats || []);
  const [porSemana, setPorSemana] = useState(reto?.porSemana || 2);
  const [inicio, setInicio] = useState(reto?.inicio || proximoLunes());
  const [abierta, setAbierta] = useState(0);
  const guardados = g.grupoAlumnos || [];
  const tri = pats.includes('embarazo') ? (reto?.trimestre ?? g.trimestre ?? 2) : 2;

  const crear = () => {
    const clases = retoSculpt({ equipos: g.equipos, nivel: g.nivel, duracion: g.duracion, pats: patsPorIds(pats), ctx: { trimestre: tri } });
    setG({ reto: { para, pats, trimestre: tri, nivel: g.nivel, duracion: g.duracion, creado: new Date().toISOString().slice(0, 10), inicio, porSemana,
      clases: clases.map((c) => ({ lista: c.items.map((r) => ({ id: r.id, variante: r.variante })), notas: c.notas, repetidos: c.repetidos })) } });
    setAbierta(0);
  };

  const resuelto = useMemo(() => {
    if (!reto) return null;
    const ps = patsPorIds(reto.pats);
    return reto.clases.map((c) => c.lista.map((l) => { const ex = exById(l.id); return ex ? resolver(ex, ps, { trimestre: reto.trimestre }, l.variante).ok : null; }).filter(Boolean) as Resuelto[]);
  }, [reto]);

  const registrar = (k: number, r: Registro | undefined) => {
    if (!reto) return;
    setG({ reto: { ...reto, clases: reto.clases.map((c, i) => (i !== k ? c : { ...c, registro: r })) } });
  };

  const limite = reto ? limiteDolor(patsPorIds(reto.pats)) : 3;
  const fechas = reto ? fechasReto(reto.inicio, reto.porSemana) : [];
  const avisos = reto ? avisosRegistro(reto.clases.map((c, i) => ({ etiqueta: `Clase ${i + 1}`, registro: c.registro })), limite, (i) => `repite la clase ${i + 1} con el peso anterior o sin peso`) : [];
  const hechas = reto ? reto.clases.filter((c) => c.registro).length : 0;
  const nombres = (ids: string[]) => ids.map((id) => PATS.find((p) => p.id === id)?.nombre).filter(Boolean).join(', ');

  const texto = () => !reto || !resuelto ? '' : [
    `RETO SCULPT · 7 CLASES · ${reto.para}${reto.pats.length ? ' · ' + nombres(reto.pats) : ''}`,
    `${reto.porSemana} clases por semana · ${reto.duracion} min · empieza el ${fecha(fechas[0])}`, '',
    ...CLASES_RETO.flatMap((d, i) => [`CLASE ${d.n} · ${d.nombre.toUpperCase()} (${fecha(fechas[i])}): ${d.objetivo}`, `Carga: ${d.carga} · ${d.series}`, `${i === CLASES_RETO.length - 1 ? 'Para superar el reto' : 'Para pasar a la siguiente'}: ${d.criterio}`,
      ...resuelto[i].map((r) => ` • ${r.nombre} [${EQUIPOS[r.base.equipo]}]${reto.clases[i].notas[r.id] ? ` | ${reto.clases[i].notas[r.id]}` : ''}`), '']),
  ].join('\n');

  return (
    <div>
      <Titulo icon={Dumbbell} sub="Siete clases de Pilates con pesas que progresan de una a otra: técnica, peso ligero, volumen, tiempo bajo tensión, más peso, menos apoyo y una clase final para comparar con la segunda. El motor adapta cada clase a las lesiones del alumno.">Reto Sculpt de 7 clases</Titulo>

      <Card className="mb-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium">Para
            <input value={para} onChange={(e) => setPara(e.target.value.slice(0, 30))} list="alumnos-reto" className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-base" placeholder="Iniciales, alias o «Grupo martes»" />
            <datalist id="alumnos-reto">{guardados.map((a) => <option key={a.id} value={a.nombre} />)}</datalist>
          </label>
          <label className="block text-sm font-medium">Clases por semana
            <select value={porSemana} onChange={(e) => setPorSemana(Number(e.target.value))} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base">
              <option value={2}>2 (lunes y jueves)</option><option value={3}>3 (lunes, miércoles y viernes)</option></select>
          </label>
          <label className="block text-sm font-medium">Empieza el
            <input type="date" value={inicio} onChange={(e) => e.target.value && setInicio(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-base" />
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
        <p className="mt-3 text-sm text-slate-600">{g.duracion} min · nivel máximo {NIVELES[g.nivel]} · {g.equipos.map((e) => EQUIPOS[e]).join(', ')} <a href="#generador" className="text-cobalt-600 hover:underline">(cambiar en el generador)</a></p>
        {!g.equipos.includes('mat') && <p className="mt-2 flex gap-1.5 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Sin Mat en los aparatos del generador, el reto solo usará las pesas de Reformer: añade Mat para la serie de suelo con mancuernas y tobilleras.</p>}
        <p className="mt-2 text-xs text-slate-500">Deja al menos un día de descanso entre clases. En Pilates las pesas suelen ser ligeras (0,5-2 kg en las manos y 0,5-1 kg de tobillera) y solo se suben con la técnica limpia.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={crear} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 font-medium text-white hover:bg-cobalt-700">{reto ? <RefreshCw className="h-4 w-4" /> : <Dumbbell className="h-4 w-4" />}{reto ? 'Crear un reto nuevo' : 'Crear el reto'}</button>
          {reto && <BotonCopiar texto={texto} label="Copiar reto" />}
        </div>
      </Card>

      {reto && resuelto && <>
        <div className="mb-2 flex flex-wrap items-center gap-3"><div className="font-display text-lg font-semibold">{reto.para}{reto.pats.length ? ` · ${nombres(reto.pats)}` : ''}</div>
          <span className="text-sm text-slate-600">{hechas} de 7 clases registradas</span></div>
        <div className="mb-4 flex gap-1" aria-hidden>{reto.clases.map((c, i) => <span key={i} className={cx('h-2 flex-1 rounded-full', c.registro ? COLOR[c.registro.estado] : 'bg-slate-200')} />)}</div>
        {avisos.map((a) => <p key={a} className="mb-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{a}</p>)}
        {reto.clases[6]?.registro && <div className="mb-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="flex items-center gap-1.5 font-semibold"><Trophy className="h-4 w-4" />Clase 7 registrada: compárala con la clase 2</p>
          <p className="mt-1">Clase 2: {reto.clases[1]?.registro?.nota || 'sin nota de peso y repeticiones'} · Clase 7: {reto.clases[6].registro.nota || 'sin nota de peso y repeticiones'}</p>
          <p className="mt-1 text-emerald-800">Más repeticiones limpias, o las mismas con más peso, que en la clase 2 y sin pasar de {limite}/10 de dolor: reto superado.</p>
        </div>}

        <ol className="space-y-4">{CLASES_RETO.map((d, i) => (
          <li key={d.n}><Card>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold">Clase {d.n} · {d.nombre}</h3>
              <span className="inline-flex items-center gap-1 text-sm text-slate-500"><CalendarDays className="h-4 w-4" />{fecha(fechas[i])}</span>
            </div>
            <p className="text-sm text-slate-700">{d.objetivo}</p>
            <p className="mt-1 flex gap-1.5 text-sm text-slate-800"><Dumbbell className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" /><span><b>Carga:</b> {d.carga} · {d.series}</span></p>
            <p className="mt-1 flex gap-1.5 text-sm text-emerald-800"><Target className="mt-0.5 h-4 w-4 shrink-0" /><span><b>{i === CLASES_RETO.length - 1 ? 'Para superar el reto' : 'Para pasar a la siguiente'}:</b> {d.criterio}</span></p>
            <div className="mt-3">
              <SesionRegistro etiqueta="Ejercicios" detalle={`${resuelto[i].length} · ${resuelto[i].filter(conPeso).length} con pesas`}
                abierta={abierta === i} onToggle={() => setAbierta(abierta === i ? -1 : i)}
                items={resuelto[i]} notas={reto.clases[i].notas} repetidos={reto.clases[i].repetidos} registro={reto.clases[i].registro} onRegistro={(r) => registrar(i, r)}
                limite={limite} setG={setG} placeholder="Peso y repeticiones (p. ej., 1 kg · 12) y cómo fue" dosis={(r) => (conPeso(r) ? d.series : undefined)}
                directo={() => ({ titulo: `${reto.para} · Reto Sculpt · Clase ${d.n}`, volver: 'plan', minutos: reto.duracion,
                  items: resuelto[i].map((r) => ({ id: r.id, variante: r.variante, nombre: r.nombre, prec: [...(reto.clases[i].notas[r.id] ? [reto.clases[i].notas[r.id]] : []), ...r.precauciones.map((p) => p.txt)] })) })} />
            </div>
          </Card></li>
        ))}</ol>
        <HojaCasa para={reto.para} pats={reto.pats} trimestre={reto.trimestre} items={reto.casa} setItems={(casa) => setG({ reto: { ...reto, casa } })} />
        <p className="mt-4 text-xs text-slate-500">El reto y los registros se guardan en este dispositivo y, si has entrado con tu cuenta de monitor, cifrados en el servidor del estudio. Usa iniciales o alias.</p>
      </>}
    </div>
  );
}
