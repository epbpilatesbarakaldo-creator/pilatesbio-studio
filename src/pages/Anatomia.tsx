import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Bone, Box, ExternalLink, Layers, Pause, Play, Search } from 'lucide-react';
import { EQUIPOS, EX, PATS } from '../data';
import { ESTRUCTURAS, VISTAS, LABS, Capa } from '../data/anatomy';
import { ZA_EXTRA } from '../data/anatomiaAmpliada';
import { estadoDe } from '../engine/rules';
import { CADENAS } from '../data/cadenas';
import { Evidencia } from '../components/Evidencia';
import { EVIDENCIA_ART } from '../data/evidencia';
import { Badge, Card, Titulo, cx } from '../components/ui';
import type { Fase } from '../components/Atlas3D';
import type { Global } from '../App';

const Atlas3D = lazy(() => import('../components/Atlas3D'));
const AtlasReal = lazy(() => import('../components/AtlasReal'));

/** Correspondencia entre las fichas de la app y los nombres del modelo Z-Anatomy */
const ZA_BASE: Record<string, RegExp> = {
  transverso: /transversus abdominis/i, multifidos: /multifidus/i, diafragma: /^diaphragm$/i, suelo_pelvico: /coccygeus|pubococcygeus|iliococcygeus|puborectalis/i,
  psoas: /psoas|iliacus/i, cuadrado_lumbar: /quadratus lumborum/i, gluteo_mayor: /gluteus maximus/i, gluteo_medio: /gluteus medius/i, gluteo_menor: /gluteus minimus/i,
  piramidal: /piriformis/i, recto_femoral: /rectus femoris/i, isquiosurales: /biceps femoris|semitendinosus|semimembranosus/i, vasto_medial: /vastus medialis/i,
  recto_abdominal: /rectus abdominis/i, oblicuos: /abdominal oblique/i, dorsal_ancho: /latissimus dorsi/i, serrato: /serratus anterior/i, trapecio_inferior: /ascending part of trapezius/i,
  supraespinoso: /supraspinatus/i, infraespinoso: /infraspinatus/i, flexores_cervicales: /longus colli|longus capitis/i, triceps_sural: /gastrocnemius|soleus/i,
  columna_lumbar: /vertebra l\d/i, columna_cervical: /vertebra c\d|^atlas|^axis/i, caja_toracica: /\brib\b|body of sternum|xiphoid/i, pelvis_si: /hip bone|sacrum|coccyx/i,
  escapula_gh: /scapula|humerus/i, femur_cadera: /femur/i, femoropatelar: /patella/i, tobillo_pie: /talus|calcaneus/i,
};
// Las fichas individuales van primero: al tocar un músculo se abre su ficha propia antes que la del grupo
const ZA: Record<string, RegExp> = { ...Object.fromEntries(Object.entries(ZA_EXTRA).map(([k, v]) => [k, new RegExp(v, 'i')])), ...ZA_BASE };
const escRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ESTADO: Record<string, { t: string; l: string }> = { seguro: { t: 'verde', l: 'Seguro' }, precaucion: { t: 'ambar', l: 'Precaución' }, sustituido: { t: 'azul', l: 'Usar variante' }, excluido: { t: 'rojo', l: 'Excluido' } };
const CAPAS: { id: Capa; l: string }[] = [{ id: 'superficial', l: 'Musculatura superficial' }, { id: 'profunda', l: 'Musculatura profunda (core)' }, { id: 'osea', l: 'Huesos y articulaciones' }];
const ZONAS: [string, string[]][] = [
  ['Tronco y core', ['Core', 'Columna', 'Columna lumbar', 'Cadera y columna lumbar', 'Espalda', 'Tórax', 'Pelvis']],
  ['Cuello y cabeza', ['Columna cervical', 'Cabeza']],
  ['Hombro', ['Cintura escapular', 'Hombro']],
  ['Brazo y mano', ['Brazo', 'Antebrazo', 'Mano']],
  ['Cadera y muslo', ['Cadera', 'Muslo']],
  ['Rodilla, pierna y pie', ['Rodilla', 'Pierna', 'Pie', 'Tobillo y pie']],
];
const PESTANAS = ['Anatomía', 'Biomecánica', 'Patología', 'Test', 'Ejercicios'];

function barras(f: Fase | null, modo: number): { titulo: string; filas: [string, number][] } | null {
  if (!f) return null;
  const p = f.p;
  if (f.lab === 'pelvis') return { titulo: p > 0.55 ? 'Anteversión' : p < 0.45 ? 'Retroversión' : 'Pelvis neutra',
    filas: [['Psoas ilíaco', 30 + 60 * p], ['Cuadrado lumbar', 30 + 50 * p], ['Glúteo mayor', 30 + 60 * (1 - p)], ['Recto abdominal', 25 + 60 * (1 - p)], ['Transverso', 60]] };
  if (f.lab === 'disco') return modo === 0
    ? { titulo: 'Flexión con carga', filas: [['Presión en el anillo posterior', 20 + 75 * p], ['Desplazamiento posterior del núcleo', 85 * p], ['Altura del disco', 70 - 15 * p]] }
    : { titulo: 'Elongación axial', filas: [['Presión en el anillo posterior', 20 - 10 * p], ['Desplazamiento posterior del núcleo', 0], ['Altura del disco', 70 + 30 * p]] };
  if (f.lab === 'hombro') { const a = f.angulo || 0, k = a / 170;
    return { titulo: `Elevación ${a.toFixed(0)}° · rotación escapular ${(Math.max(0, a - 30) / 2.4 * (modo ? 0.5 : 1)).toFixed(0)}°`,
      filas: [['Serrato anterior', modo ? 15 + 15 * k : 20 + 70 * k], ['Supraespinoso', a < 30 ? 75 : 55], ['Trapecio inferior', (20 + 60 * k) * (modo ? 0.6 : 1)]] }; }
  if (f.lab === 'rodilla') { const a = f.angulo || 0, k = a / 60;
    return { titulo: `Flexión de rodilla ${a.toFixed(0)}°`,
      filas: [['Cuádriceps', 20 + 70 * k], ['Glúteo medio', modo ? 15 : 40 + 40 * k], ['Estrés femoropatelar', Math.min(100, (15 + 60 * k) * (modo ? 1.4 : 1))]] }; }
  return null;
}

export default function Anatomia({ g, setG }: { g: Global; setG: (p: Partial<Global>) => void }) {
  const [modoVisor, setModoVisor] = useState<'za' | '3d' | 'real'>('za');
  const [zaNombre, setZaNombre] = useState('');
  const [nZa, setNZa] = useState(0);
  const [q, setQ] = useState('');
  const [zona, setZona] = useState('');
  const [soloTipo, setSoloTipo] = useState('');
  const sel = ESTRUCTURAS.some((x) => x.id === g.atlasSel) ? g.atlasSel : 'gluteo_medio';
  const setSel = (id: string) => setG({ atlasSel: id });
  const [tab, setTab] = useState(0);
  const [capas, setCapas] = useState<Record<Capa, boolean>>({ superficial: true, profunda: true, osea: true });
  const [vista, setVista] = useState({ id: 'anterior', n: 0 });
  const [lab, setLab] = useState<string | null>(null);
  const [modo, setModo] = useState(0);
  const [play, setPlay] = useState(true);
  const [fase, setFase] = useState<Fase | null>(null);
  const modoLista = g.atlasModo === 'cadenas' ? 'cadenas' : 'estructuras';
  const setModoLista = (m: string) => setG({ atlasModo: m });
  const cad = CADENAS.find((c) => c.id === g.cadenaSel) || CADENAS[0];
  const verCadenas = modoLista === 'cadenas';
  const exCadena = useMemo(() => EX.filter((x) => cad.implica(x)), [cad]);
  const TONO_EV: Record<string, string> = { Fuerte: 'verde', Moderada: 'ambar', Limitada: 'ambar', 'Sin evidencia': 'rojo', 'No evaluada': 'gris' };
  const e = ESTRUCTURAS.find((x) => x.id === sel)!;
  const zonaRegs = ZONAS.find(([z]) => z === zona)?.[1];
  const lista = ESTRUCTURAS.filter((x) => (!q || norm(x.nombre + ' ' + x.region + ' ' + x.tipo + ' ' + x.claves.join(' ')).includes(norm(q)))
    && (!zonaRegs || zonaRegs.includes(x.region)) && (!soloTipo || x.tipo === soloTipo))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const pats = useMemo(() => PATS.filter((p) => g.pats.includes(p.id)), [g.pats]);
  const ejercicios = useMemo(() => EX.filter((x) =>
    x.enfoque.some((f: string) => e.claves.some((k) => norm(f).includes(norm(k)))) || x.tags.some((t: string) => e.tags.includes(t)))
    .map((x) => ({ x, ...(pats.length ? estadoDe(x, pats, { trimestre: g.trimestre }) : { estado: 'seguro', r: null as any }) }))
    .sort((a, b) => ['seguro', 'precaucion', 'sustituido', 'excluido'].indexOf(a.estado) - ['seguro', 'precaucion', 'sustituido', 'excluido'].indexOf(b.estado)), [e, pats, g.trimestre]);
  const labInfo = LABS.find((l) => l.id === lab);
  const b = barras(fase && fase.lab === lab ? fase : null, modo);
  const elegir = (id: string) => { setSel(id); setTab(0); setZaNombre(''); };
  const resaltarZa = useMemo(() => (zaNombre ? new RegExp('^' + escRe(zaNombre) + '$') : !verCadenas && ZA[sel] ? ZA[sel] : null), [zaNombre, sel, verCadenas]);

  return (
    <div>
      <Titulo icon={Bone} sub="Gira el modelo, activa capas y toca una estructura para abrir su ficha clínica. El laboratorio anima cuatro mecanismos clave para la readaptación.">Atlas musculoesquelético</Titulo>
      <div className="mb-4 flex rounded-xl bg-slate-100 p-1 sm:w-fit">
        {[['za', 'Modelo anatómico real'], ['3d', 'Esquema y laboratorio'], ['real', 'Visores externos']].map(([k, l]) => (
          <button key={k} onClick={() => setModoVisor(k as any)} aria-pressed={modoVisor === k} className={cx('min-h-[40px] flex-1 rounded-lg px-4 text-sm font-medium', modoVisor === k ? 'bg-white shadow' : 'text-slate-600')}>{l}</button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-4">
          {modoVisor !== 'real' ? (
            <Card className="overflow-hidden p-0 sm:p-0">
              <div className="relative h-[440px] bg-gradient-to-b from-slate-50 to-slate-200 sm:h-[520px]">
                <Suspense fallback={<div className="grid h-full place-items-center text-slate-500">Cargando modelo 3D…</div>}>
                  {modoVisor === 'za' ? (
                    <AtlasReal capas={{ huesos: capas.osea, superficial: capas.superficial, profunda: capas.profunda }} resaltar={resaltarZa} vista={vista} onListo={setNZa}
                      onPick={(n) => { const id = Object.keys(ZA).find((k) => ZA[k].test(n)); if (id) { setModoLista('estructuras'); setZaNombre(''); setSel(id); setTab(0); } else setZaNombre(n); }} />
                  ) : <Atlas3D capas={capas} sel={verCadenas ? null : sel} onSelect={(id) => { setModoLista('estructuras'); elegir(id); }} vista={vista} lab={lab} modo={modo} play={play} onFase={setFase} cadena={verCadenas ? cad.id : null} />}
                </Suspense>
                <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-1.5 text-sm font-semibold shadow">{modoVisor === 'za' ? (zaNombre || e.nombre) : lab ? labInfo?.l : verCadenas ? cad.nombre : e.nombre}</div>
              </div>
              <div className="space-y-3 border-t border-slate-200 p-4">
                <div className="flex flex-wrap items-center gap-2"><Layers className="h-4 w-4 text-slate-500" />
                  {CAPAS.map((c) => (
                    <button key={c.id} aria-pressed={capas[c.id]} onClick={() => setCapas({ ...capas, [c.id]: !capas[c.id] })}
                      className={cx('min-h-[36px] rounded-full border px-3 text-sm', capas[c.id] ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-600')}>{c.l}</button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2"><Box className="h-4 w-4 text-slate-500" />
                  {VISTAS.map((x) => (
                    <button key={x.id} onClick={() => { setLab(null); setVista({ id: x.id, n: vista.n + 1 }); }} className="min-h-[36px] rounded-full border border-slate-200 px-3 text-sm hover:border-cobalt-500">{x.l}</button>
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <h2 className="font-display text-lg font-semibold">Visores médicos fotorrealistas</h2>
              <p className="mt-1 text-sm text-slate-600">Esta página no puede incrustar visores de otras webs, así que se abren en una pestaña nueva. La ficha clínica de la derecha sigue sincronizada con la estructura elegida.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { n: 'BioDigital Human', d: 'Cuerpo humano 3D por sistemas y capas (requiere cuenta gratuita).', u: 'https://human.biodigital.com' },
                  { n: 'Zygote Body', d: 'Visor 3D con capas de piel, músculo y hueso.', u: 'https://www.zygotebody.com' },
                  { n: `Sketchfab: ${e.nombre}`, d: 'Modelos anatómicos 3D gratuitos de la comunidad.', u: `https://sketchfab.com/search?q=${encodeURIComponent(e.nombre + ' anatomy')}&type=models` },
                ].map((x) => (
                  <a key={x.n} href={x.u} target="_blank" rel="noreferrer" className="flex min-h-[110px] flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-cobalt-500">
                    <span><b className="block">{x.n}</b><span className="text-sm text-slate-600">{x.d}</span></span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-cobalt-600">Abrir <ExternalLink className="h-4 w-4" /></span>
                  </a>
                ))}
              </div>
            </Card>
          )}

          {modoVisor === 'za' && (
            <Card>
              <p className="text-sm text-slate-600">Modelo <b>Z-Anatomy</b> con {nZa || '…'} estructuras entre huesos y músculos. Toca cualquiera para ver su nombre; las {Object.keys(ZA).length} que tienen ficha en la app la abren a la derecha.</p>
              <p className="mt-2 text-sm text-slate-600">El laboratorio de animaciones y las cadenas miofasciales usan el modelo esquemático. <button onClick={() => setModoVisor('3d')} className="min-h-[32px] font-medium text-cobalt-600">Abrir esquema y laboratorio</button></p>
              <p className="mt-2 text-xs text-slate-500">Modelo: Z-Anatomy (derivado de BodyParts3D), licencia CC BY-SA 4.0. Simplificado y comprimido para web; esta versión se comparte bajo la misma licencia.</p>
            </Card>
          )}
          {modoVisor === '3d' && (
            <Card>
              <h2 className="mb-3 font-display text-lg font-semibold">Laboratorio de animaciones biomecánicas</h2>
              <div className="flex flex-wrap gap-2">
                {LABS.map((l) => (
                  <button key={l.id} aria-pressed={lab === l.id} onClick={() => { setLab(lab === l.id ? null : l.id); setModo(0); setPlay(true); setFase(null); }}
                    className={cx('min-h-[40px] rounded-xl border px-3 text-sm font-medium', lab === l.id ? 'border-cobalt-600 bg-cobalt-600 text-white' : 'border-slate-200 hover:border-cobalt-500')}>{l.l}</button>
                ))}
              </div>
              {labInfo && (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="mb-3 flex flex-wrap gap-2">
                      {labInfo.modos.length > 1 && labInfo.modos.map((m, i) => (
                        <button key={m} onClick={() => setModo(i)} aria-pressed={modo === i} className={cx('min-h-[36px] rounded-lg px-3 text-sm font-medium', modo === i ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700')}>{m}</button>
                      ))}
                      <button onClick={() => setPlay(!play)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm">{play ? <><Pause className="h-4 w-4" />Pausar</> : <><Play className="h-4 w-4" />Reanudar</>}</button>
                    </div>
                    <p className="text-sm text-slate-700">{labInfo.texto}</p>
                  </div>
                  <div>
                    {b && <><div className="mb-2 text-sm font-semibold">{b.titulo}</div>
                      {b.filas.map(([n, val]) => (
                        <div key={n} className="mb-2"><div className="mb-0.5 flex justify-between text-xs"><span>{n}</span><span className="tabular-nums">{Math.round(val)} %</span></div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, val))}%`, background: val > 70 ? '#dc2626' : val > 45 ? '#d97706' : '#059669' }} /></div></div>
                      ))}
                      <p className="text-xs text-slate-500">Valores relativos ilustrativos, no mediciones.</p></>}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          {zaNombre && modoVisor === 'za' && (
            <Card>
              <div className="text-xs font-semibold uppercase text-slate-500">Estructura del modelo</div>
              <h2 className="font-display text-xl font-bold">{zaNombre}</h2>
              <p className="mt-1 text-sm text-slate-600">Nombre anatómico en inglés (Terminologia Anatomica). Todavía no tiene ficha clínica propia en la app.</p>
              <a href={`https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(zaNombre)}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-[36px] items-center text-sm font-medium text-cobalt-600">Buscar en Wikipedia →</a>
            </Card>
          )}
          {verCadenas && (
            <Card>
              <div className="mb-2 flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: '#' + cad.color.toString(16).padStart(6, '0') }} /><h2 className="font-display text-xl font-bold">{cad.nombre}</h2></div>
              <div className="mb-3 flex flex-wrap gap-1.5"><Badge tono="azul">Cadena miofascial</Badge><Badge tono={TONO_EV[cad.evidencia]}>Evidencia: {cad.evidencia.toLowerCase()}</Badge></div>
              <p className="mb-3 text-xs text-slate-500">{cad.evidenciaTexto}</p>
              <h3 className="mb-1 text-sm font-semibold">Recorrido</h3>
              <ol className="mb-3 list-decimal space-y-0.5 pl-5 text-sm">{cad.recorrido.map((x) => <li key={x}>{x}</li>)}</ol>
              <div className="mb-2 rounded-xl bg-slate-50 p-3 text-sm"><b>Función:</b> {cad.funcion}</div>
              <div className="mb-3 rounded-xl bg-cobalt-50 p-3 text-sm"><b>En Pilates:</b> {cad.pilates}</div>
              <h3 className="mb-1 text-sm font-semibold">Ejercicios que la implican ({exCadena.length})</h3>
              <p className="mb-2 text-xs text-slate-500">Estimación a partir de los movimientos de cada ejercicio.</p>
              <div className="flex max-h-[220px] flex-wrap gap-1.5 overflow-y-auto">{exCadena.map((x) => <a key={x.id} href="#biomecanica" onClick={() => setG({ exFicha: x.id })} className="min-h-[32px] rounded-full border border-slate-200 px-3 py-1 text-xs hover:border-cobalt-500">{x.nombre}</a>)}</div>
            </Card>
          )}
          <Card className={verCadenas ? 'hidden' : ''}>
            <div className="mb-2 flex flex-wrap items-center gap-2"><h2 className="font-display text-xl font-bold">{e.nombre}</h2></div>
            <div className="mb-3 flex flex-wrap gap-1.5"><Badge tono="azul">{e.tipo}</Badge><Badge>{e.region}</Badge>
              <Badge>{e.capa === 'osea' ? 'Óseo y articular' : e.capa === 'profunda' ? 'Profundo' : 'Superficial'}</Badge></div>
            <div role="tablist" className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
              {PESTANAS.map((t, i) => (
                <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
                  className={cx('min-h-[36px] flex-none rounded-lg px-3 text-sm font-medium', tab === i ? 'bg-white shadow' : 'text-slate-600')}>{t}{i === 4 ? ` (${ejercicios.length})` : ''}</button>
              ))}
            </div>
            {tab < 3 && (
              <dl className="space-y-2">{[e.anatomia, e.biomecanica, e.patologia][tab].map(([l, val]) => (
                <div key={l} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs font-semibold uppercase text-slate-500">{l}</dt><dd className="mt-0.5 text-sm">{val}</dd></div>
              ))}</dl>
            )}
            {tab === 3 && <ul className="list-disc space-y-2 pl-5 text-sm">{e.test.map((x) => <li key={x}>{x}</li>)}</ul>}
            {tab === 2 && <Evidencia ids={EVIDENCIA_ART[e.id]} className="mt-3" />}
            {tab === 4 && (
              <>
                <p className="mb-2 text-xs text-slate-500">{pats.length ? `Estado para: ${pats.map((p) => p.nombre).join(', ')}` : 'Marca patologías en el generador para ver qué es seguro.'}</p>
                {ejercicios.length ? <ul className="max-h-[360px] divide-y divide-slate-100 overflow-y-auto">
                  {ejercicios.map(({ x, estado, r }) => (
                    <li key={x.id} className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0"><div className="text-sm font-medium">{x.nombre}</div><div className="text-xs text-slate-500">{EQUIPOS[x.equipo]}{estado === 'sustituido' && r?.ok ? ` · usar: ${r.ok.nombre}` : ''}</div></div>
                      <Badge tono={ESTADO[estado].t}>{ESTADO[estado].l}</Badge>
                    </li>
                  ))}
                </ul> : <p className="text-sm text-slate-500">Ningún ejercicio de la base lo trabaja como foco principal.</p>}
              </>
            )}
            {tab !== 4 && <button onClick={() => setTab(4)} className="mt-3 min-h-[40px] w-full rounded-xl bg-cobalt-600 text-sm font-medium text-white hover:bg-cobalt-700">Ver ejercicios en la app ({ejercicios.length})</button>}
          </Card>
          <Card>
            <div className="mb-3 flex rounded-xl bg-slate-100 p-1">
              {[['estructuras', `Estructuras (${ESTRUCTURAS.length})`], ['cadenas', `Cadenas (${CADENAS.length})`]].map(([k, l]) => <button key={k} onClick={() => { setModoLista(k as any); setLab(null); if (k === 'cadenas' && modoVisor === 'za') setModoVisor('3d'); }} aria-pressed={modoLista === k} className={cx('min-h-[38px] flex-1 rounded-lg text-sm font-medium', modoLista === k ? 'bg-white shadow' : 'text-slate-600')}>{l}</button>)}
            </div>
            {verCadenas && <div className="space-y-1">{CADENAS.map((c) => (
              <button key={c.id} onClick={() => setG({ cadenaSel: c.id })} aria-pressed={c.id === cad.id} className={cx('flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-sm', c.id === cad.id ? 'bg-cobalt-50 font-semibold' : 'hover:bg-slate-50')}>
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: '#' + c.color.toString(16).padStart(6, '0') }} /><span className="min-w-0 flex-1">{c.nombre}</span><Badge tono={TONO_EV[c.evidencia]}>{c.evidencia}</Badge></button>
            ))}</div>}
            <div className={verCadenas ? 'hidden' : ''}>
            <label className="relative mb-3 block"><span className="sr-only">Buscar estructura</span>
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Buscar músculo, hueso o región" className="min-h-[44px] w-full rounded-xl border border-slate-200 pl-10 pr-3 text-base" />
            </label>
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {[['', 'Todo'], ...ZONAS.map(([z]) => [z, z])].map(([k, l]) => <button key={k} onClick={() => setZona(k)} aria-pressed={zona === k} className={cx('min-h-[36px] shrink-0 rounded-full px-3 text-sm', zona === k ? 'bg-cobalt-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>{l}</button>)}
            </div>
            <div className="mb-3 flex gap-1.5">
              {[['', 'Todas'], ['Músculo', 'Músculos'], ['Hueso y articulación', 'Articulaciones']].map(([k, l]) => <button key={k} onClick={() => setSoloTipo(k)} aria-pressed={soloTipo === k} className={cx('min-h-[32px] rounded-lg px-2.5 text-xs font-medium', soloTipo === k ? 'bg-slate-800 text-white' : 'border border-slate-200 text-slate-600')}>{l}</button>)}
              <span className="ml-auto self-center text-xs text-slate-500">{lista.length}</span>
            </div>
            <div className="grid max-h-[360px] grid-cols-2 gap-1.5 overflow-y-auto">
              {lista.map((x) => (
                <button key={x.id} onClick={() => elegir(x.id)} aria-pressed={sel === x.id}
                  className={cx('min-h-[48px] rounded-lg border px-2 py-1.5 text-left text-sm leading-tight', sel === x.id ? 'border-cobalt-600 bg-cobalt-50' : 'border-slate-200 hover:bg-slate-50')}>
                  {x.nombre}<span className="block text-xs text-slate-500">{x.region}</span></button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">{ESTRUCTURAS.filter((x) => x.tipo === 'Músculo').length} músculos y {ESTRUCTURAS.filter((x) => x.tipo !== 'Músculo').length} articulaciones con ficha · toca un músculo en el modelo 3D para abrir la suya</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
