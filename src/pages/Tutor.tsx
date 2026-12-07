import { EX, PATS } from '../data';
import { CASOS_RESUELTOS } from '../data/casosResueltos';
import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, User, Sparkles, Square, BookOpen, Cpu, RotateCcw } from 'lucide-react';
import { responder, SUGERENCIAS } from '../engine/tutor';
import { construirContexto, instrucciones, parsear, aTexto, fichaPorId, fuentePorId, Parcial, Fuente } from '../engine/tutorIA';
import { Card, Titulo, cx } from '../components/ui';
import type { Global } from '../App';

type Estado = 'pensando' | 'escribiendo' | 'listo' | 'error';
type Msg = { de: 'yo'; texto: string } | { de: 'tutor'; r: Parcial; origen: 'ia' | 'local'; estado: Estado; aviso?: string; consultas?: string[] };

const AVISOS: Record<string, string> = {
  not_granted: 'No se ha permitido usar Claude en esta app. Respondo con las reglas locales.',
  sampling_disabled: 'Claude no está disponible en esta cuenta. Respondo con las reglas locales.',
  rate_limited: 'Demasiadas consultas seguidas o límite de uso alcanzado. Espera un poco y vuelve a preguntar.',
  session_expired: 'La sesión de Claude ha caducado: vuelve a iniciar sesión.',
  refused: 'Claude no ha respondido a esta pregunta. Reformúlala.',
  empty_completion: 'Claude no ha devuelto texto. Prueba con una pregunta más concreta.',
  prompt_too_large: 'La conversación es demasiado larga. Pulsa «Nueva conversación».',
};
const PERMANENTES = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];

// Texto con listas y **negritas** sin inyectar HTML
function Rico({ texto }: { texto: string }) {
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => p.startsWith('**') && p.endsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <React.Fragment key={i}>{p}</React.Fragment>);
  const lineas = texto.split('\n').filter((l) => l.trim());
  const out: React.ReactNode[] = []; let lista: React.ReactNode[] = [];
  const cerrar = () => { if (lista.length) { out.push(<ul key={'u' + out.length} className="ml-4 list-disc space-y-0.5">{lista}</ul>); lista = []; } };
  lineas.forEach((l, i) => {
    const m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    if (m) lista.push(<li key={i}>{inline(m[1])}</li>); else { cerrar(); out.push(<p key={i}>{inline(l)}</p>); }
  });
  cerrar();
  return <div className="space-y-1 text-sm text-slate-700">{out}</div>;
}

function Bloque({ n, titulo, texto, color, cargando }: { n: number; titulo: string; texto: string; color: string; cargando?: boolean }) {
  if (!texto && !cargando) return null;
  return <div className="rounded-xl bg-slate-50 p-3"><div className={`mb-1 text-sm font-semibold ${color}`}>{n}. {titulo}</div>
    {texto ? <Rico texto={texto} /> : <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200" />}</div>;
}

const DESTINO: Record<Fuente['tipo'], string> = { ejercicio: '#biomecanica', patologia: '#generador', estructura: '#anatomia', cadena: '#anatomia' };

export default function Tutor({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [txt, setTxt] = useState('');
  const [sample, setSample] = useState<any>(undefined); // undefined = comprobando; null = no disponible
  const [herramientas, setHerramientas] = useState(false);
  const [usarIA, setUsarIA] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const ctl = useRef<AbortController | null>(null);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    const c: any = (window as any).claude;
    if (!c?.use) { setSample(null); return; }
    c.use('sample').then(async (s: any) => {
      if (!vivo) return;
      setSample(s || null);
      if (s) { const lim = await s.limits().catch(() => null); if (vivo) setHerramientas(!!lim?.tools); }
    }).catch(() => vivo && setSample(null));
    return () => { vivo = false; ctl.current?.abort(); };
  }, []);

  useEffect(() => { if (msgs.length) fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs]);

  const iaActiva = !!sample && usarIA;
  const actualizar = (patch: Partial<Extract<Msg, { de: 'tutor' }>>) =>
    setMsgs((m) => { const c = [...m]; const u = c[c.length - 1] as any; c[c.length - 1] = { ...u, ...patch }; return c; });

  const enviar = async (q: string) => {
    if (!q.trim() || ocupado) return;
    setTxt('');
    const historial = msgs;
    if (!iaActiva) {
      const r = responder(q);
      setMsgs((m) => [...m, { de: 'yo', texto: q }, { de: 'tutor', r: { ...r, fuentes: [] }, origen: 'local', estado: 'listo' }]);
      return;
    }
    setMsgs((m) => [...m, { de: 'yo', texto: q }, { de: 'tutor', r: { titulo: '', analisis: '', riesgo: '', adaptacion: '', fuentes: [] }, origen: 'ia', estado: 'pensando' }]);
    setOcupado(true);

    // Conversación: instrucciones + últimos turnos + fichas recuperadas con la pregunta nueva
    const previas = historial.slice(-6);
    const ultimaYo = [...historial].reverse().find((m) => m.de === 'yo') as any;
    const { texto: ctx } = construirContexto(q, ultimaYo?.texto || '');
    const turnos: { role: 'user' | 'assistant'; content: string }[] = [{ role: 'user', content: instrucciones() }];
    for (const m of previas) {
      if (m.de === 'yo') turnos.push({ role: 'user', content: m.texto });
      else if (m.estado === 'listo') turnos.push({ role: 'assistant', content: aTexto(m.r) });
    }
    turnos.push({ role: 'user', content: `${ctx}\n\nPREGUNTA DEL INSTRUCTOR: ${q}` });

    const consultas: string[] = [];
    const tools = herramientas ? [{
      name: 'consultar_fichas',
      description: 'Devuelve la ficha completa de la app para los ids del CATÁLOGO indicados (ejercicios, patologías, estructuras o cadenas). Úsala solo si la ficha no está ya en FICHAS RELEVANTES.',
      inputSchema: { type: 'object', properties: { ids: { type: 'array', items: { type: 'string' }, maxItems: 6 } }, required: ['ids'] },
      execute: (input: any) => {
        const lista = (Array.isArray(input?.ids) ? input.ids : [input?.ids]).map(String).slice(0, 6);
        consultas.push(...lista.filter((id: string) => fuentePorId(id)));
        actualizar({ consultas: [...consultas] });
        const fichas = lista.map((id: string) => fichaPorId(id) || `${id}: no existe en la base`);
        return fichas.join('\n\n').slice(0, 30000);
      },
    }] : undefined;

    const c = new AbortController(); ctl.current = c;
    try {
      const res = await sample(turnos, {
        signal: c.signal,
        ...(tools ? { tools } : { cache: false }),
        onText: ({ text }: { text: string }) => actualizar({ r: parsear(text), estado: 'escribiendo' }),
      });
      const r = parsear(res.text);
      const fuentes = Array.from(new Set([...r.fuentes, ...consultas]));
      actualizar({ r: { ...r, fuentes }, estado: 'listo', aviso: res.truncated ? 'Respuesta cortada por longitud. Pide menos detalle.' : undefined });
    } catch (e: any) {
      const code = e?.code || 'upstream_error';
      if (code === 'cancelled') { actualizar({ r: parsear(e.text || ''), estado: 'listo', aviso: 'Detenido.' }); }
      else if (PERMANENTES.includes(code) || code === 'refused' || (!e?.text && code !== 'rate_limited' && code !== 'session_expired')) {
        if (PERMANENTES.includes(code)) setSample(null);
        const r = responder(q);
        actualizar({ r: { ...r, fuentes: [] }, origen: 'local', estado: 'listo', aviso: AVISOS[code] || 'No he podido contactar con Claude. Respuesta con reglas locales.' });
      } else {
        actualizar({ r: parsear(e.text || ''), estado: e.text ? 'listo' : 'error', aviso: AVISOS[code] || 'Conexión interrumpida. Vuelve a preguntar.' });
      }
    } finally { setOcupado(false); ctl.current = null; }
  };

  const abrir = (f: Fuente) => {
    if (f.tipo === 'ejercicio') setG({ exFicha: f.id });
    if (f.tipo === 'estructura') setG({ atlasSel: f.id, atlasModo: 'estructuras' });
    if (f.tipo === 'cadena') setG({ cadenaSel: f.id, atlasModo: 'cadenas' });
    if (f.tipo === 'patologia') setG({ pats: g.pats.includes(f.id) ? g.pats : [...g.pats, f.id] });
  };

  const sub = sample === undefined ? 'Comprobando si Claude está disponible…'
    : sample ? `Responde con Claude usando las fichas de la app (${EX.length} ejercicios, ${PATS.length} patologías, ${CASOS_RESUELTOS.length} casos resueltos, atlas y cadenas) y el motor de reglas. Siempre en tres partes.`
    : 'Responde con reglas locales sobre los ejercicios y patologías de la base. La IA funciona cuando abres la app dentro de Claude.';

  return (
    <div>
      <Titulo icon={Bot} sub={sub}>Tutor biomecánico</Titulo>
      <Card className="flex min-h-[60vh] flex-col">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {sample ? (
            <div role="group" aria-label="Motor del tutor" className="flex rounded-lg bg-slate-100 p-1 text-sm">
              <button onClick={() => setUsarIA(true)} aria-pressed={usarIA} className={cx('inline-flex min-h-[36px] items-center gap-1 rounded-md px-3', usarIA ? 'bg-white font-medium shadow' : 'text-slate-600')}><Sparkles className="h-4 w-4 text-violet-600" />Claude</button>
              <button onClick={() => setUsarIA(false)} aria-pressed={!usarIA} className={cx('inline-flex min-h-[36px] items-center gap-1 rounded-md px-3', !usarIA ? 'bg-white font-medium shadow' : 'text-slate-600')}><Cpu className="h-4 w-4" />Reglas locales</button>
            </div>
          ) : sample === null && <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"><Cpu className="h-3.5 w-3.5" />Modo reglas locales</span>}
          {msgs.length > 0 && <button onClick={() => { ctl.current?.abort(); setMsgs([]); }} className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-sm text-slate-600 hover:text-cobalt-700"><RotateCcw className="h-4 w-4" />Nueva conversación</button>}
        </div>

        <div className="flex-1 space-y-4" aria-live="polite">
          {!msgs.length && <p className="text-slate-600">{iaActiva ? 'Pregunta lo que quieras sobre ejercicios, patologías, anatomía o muelles. Recuerda la conversación para que puedas repreguntar.' : 'Pregunta por un ejercicio y una patología, o prueba una de estas:'}</p>}
          {msgs.map((m, i) => m.de === 'yo' ? (
            <div key={i} className="flex justify-end gap-2"><div className="max-w-[85%] rounded-2xl rounded-br-sm bg-cobalt-600 px-4 py-2 text-white">{m.texto}</div><User className="mt-2 h-5 w-5 shrink-0 text-slate-400" /></div>
          ) : (
            <div key={i} className="flex gap-2">{m.origen === 'ia' ? <Sparkles className="mt-1 h-5 w-5 shrink-0 text-violet-600" /> : <Bot className="mt-1 h-5 w-5 shrink-0 text-cobalt-600" />}
              <div className="min-w-0 max-w-[92%] flex-1 space-y-2">
                {m.estado === 'pensando' && <div className="flex items-center gap-2 text-sm text-slate-500"><span className="h-2 w-2 animate-ping rounded-full bg-violet-500" />Pensando{m.consultas?.length ? ` · consultando ${m.consultas.map((id) => fuentePorId(id)?.nombre).join(', ')}` : '…'}</div>}
                {m.r.titulo && <div className="font-display font-semibold">{m.r.titulo}</div>}
                {m.estado !== 'pensando' && <>
                  <Bloque n={1} titulo="Análisis biomecánico" texto={m.r.analisis} color="text-cobalt-700" cargando={m.estado === 'escribiendo'} />
                  <Bloque n={2} titulo="Riesgo clínico" texto={m.r.riesgo} color="text-red-700" cargando={m.estado === 'escribiendo' && !!m.r.analisis} />
                  <Bloque n={3} titulo="Adaptación práctica" texto={m.r.adaptacion} color="text-emerald-700" cargando={m.estado === 'escribiendo' && !!m.r.riesgo} />
                </>}
                {m.r.fuentes.length > 0 && <div className="flex flex-wrap items-center gap-1.5 pt-1"><BookOpen className="h-4 w-4 text-slate-400" />
                  {m.r.fuentes.map((id) => { const f = fuentePorId(id)!; return <a key={id} href={DESTINO[f.tipo]} onClick={() => abrir(f)} className="min-h-[30px] rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:border-cobalt-500 hover:text-cobalt-700">{f.nombre}</a>; })}</div>}
                {m.aviso && <p className="text-xs text-amber-700">{m.aviso}</p>}
                {m.origen === 'ia' && m.estado === 'listo' && <p className="text-[11px] text-slate-400">Generado por IA con las fichas de la app. Verifica antes de aplicarlo; no sustituye el criterio sanitario.</p>}
              </div></div>
          ))}
          <div ref={fin} />
        </div>

        {!msgs.length && <div className="mt-4 flex flex-wrap gap-2">
          {SUGERENCIAS.map((s) => <button key={s} onClick={() => enviar(s)} className="min-h-[40px] rounded-full border border-slate-200 px-3 text-left text-sm text-slate-700 hover:border-cobalt-500 hover:text-cobalt-700">{s}</button>)}
        </div>}
        <form onSubmit={(e) => { e.preventDefault(); enviar(txt); }} className="mt-3 flex gap-2">
          <label htmlFor="pregunta" className="sr-only">Pregunta</label>
          <input id="pregunta" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={iaActiva ? 'Pregunta o repregunta…' : 'Escribe tu pregunta'} className="min-h-[44px] flex-1 rounded-xl border border-slate-200 px-3 text-base" />
          {ocupado
            ? <button type="button" onClick={() => ctl.current?.abort()} aria-label="Detener" className="grid min-h-[44px] w-12 place-items-center rounded-xl bg-slate-700 text-white hover:bg-slate-800"><Square className="h-4 w-4" /></button>
            : <button type="submit" aria-label="Enviar" className="grid min-h-[44px] w-12 place-items-center rounded-xl bg-cobalt-600 text-white hover:bg-cobalt-700"><Send className="h-5 w-5" /></button>}
        </form>
      </Card>
    </div>
  );
}
