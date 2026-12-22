import React, { useEffect, useState } from 'react';
import { Activity, BookOpenCheck, Bone, Bot, ClipboardCheck, ClipboardList, Dumbbell, GraduationCap, Hand, Map, Microscope, Users, CalendarRange } from 'lucide-react';
import { FREF_DEFAULT } from './data';
import Generador from './pages/Generador';
import Simulador from './pages/Simulador';
import Anatomia from './pages/Anatomia';
import Tutor from './pages/Tutor';
import Biomecanica from './pages/Biomecanica';
import Laboratorio from './pages/Laboratorio';
import Evaluacion from './pages/Evaluacion';
import Valoracion from './pages/Valoracion';
import Manos from './pages/Manos';
import CasosResueltos from './pages/CasosResueltos';
import Ensenar from './pages/Ensenar';
import Grupo from './pages/Grupo';
import Plan from './pages/Plan';
import Directo, { ClaseDirecto } from './pages/Directo';
import { cx } from './components/ui';
import { BotonCuenta, PanelCuenta } from './components/Cuenta';
import { useCuenta } from './useCuenta';
import { describirDatos } from './cuenta';
import { AvisosApp, BotonInstalar } from './components/Instalar';
import { BotonBuscar, PanelBuscar, useAtajoBuscar } from './components/Buscador';

export interface Global { equipos: string[]; nivel: number; duracion: number; pats: string[]; trimestre: number; altura: number; peso: number; fref: number; exFicha: string; simEx: string; simModo: 'uno' | 'ab'; simPat: string; recientes: string[];
  atlasSel: string; rutaSel: string; etapaSel: number; progreso: Record<string, number[]>; notas: Record<string, number>; testSel: string; evalTab: string;
  tipoClase: string; modoGen: string; diasSemana: Record<string, string>; extraPrior: string[]; extraEvitar: string[]; valoracionNombre: string;
  valoraciones: { nombre: string; fecha: string; iso?: string; res: Record<string, string> }[]; cadenaSel: string; atlasModo: string; casoResSel: string; directo: ClaseDirecto | null; fundSel: string; fundHechos: string[]; videos: Record<string, string>; grupoAlumnos: import('./engine/grupo').Alumno[]; grupoClase: { id: string; variante?: string }[]; plan: import('./pages/Plan').PlanGuardado | null; guiaHechos: number[];
  reto: import('./components/RetoSculpt').RetoGuardado | null; planModo: string;
  /** Programa de la Clase de la semana: mat o reformer */
  claseSemanaEquipo: string }
const INICIAL: Global = { equipos: ['mat', 'reformer', 'cadillac', 'silla', 'barrel'], nivel: 2, duracion: 45, pats: [], trimestre: 2, altura: 170, peso: 68, fref: FREF_DEFAULT, exFicha: 'mat_hundred', simEx: 'ref_footwork', simModo: 'uno', simPat: '', recientes: [],
  atlasSel: 'gluteo_medio', rutaSel: '', etapaSel: 0, progreso: {}, notas: {}, testSel: '', evalTab: 'tests',
  tipoClase: 'general', modoGen: 'sesion', diasSemana: { Lunes: 'general', 'Miércoles': 'core', Viernes: 'movilidad' }, extraPrior: [], extraEvitar: [], valoracionNombre: '', valoraciones: [], cadenaSel: 'lps', atlasModo: 'estructuras', casoResSel: '', directo: null, fundSel: 'respiracion', fundHechos: [], videos: {}, grupoAlumnos: [], grupoClase: [], plan: null, guiaHechos: [], reto: null, planModo: 'mes', claseSemanaEquipo: 'mat' };

const VISTAS = [
  { id: 'laboratorio', l: 'Laboratorio', largo: 'Laboratorio de rutas', icon: Map },
  { id: 'generador', l: 'Generador', largo: 'Generador de clases', icon: ClipboardList },
  { id: 'plan', l: 'Plan', largo: 'Plan mensual', icon: CalendarRange },
  { id: 'grupo', l: 'Grupo', largo: 'Clase en grupo', icon: Users },
  { id: 'ensenar', l: 'Enseñar', largo: 'Enseñar: fundamentos', icon: GraduationCap },
  { id: 'casos', l: 'Casos', largo: 'Casos resueltos', icon: BookOpenCheck },
  { id: 'valoracion', l: 'Valoración', largo: 'Sesión de valoración', icon: ClipboardCheck },
  { id: 'simulador', l: 'Simulador', largo: 'Simulador de fuerzas', icon: Activity },
  { id: 'biomecanica', l: 'Biomecánica', largo: 'Biomecánica del ejercicio', icon: Microscope },
  { id: 'manos', l: 'Manos', largo: 'Guiar con las manos', icon: Hand },
  { id: 'anatomia', l: 'Atlas', largo: 'Atlas anatómico 3D', icon: Bone },
  { id: 'evaluacion', l: 'Tests', largo: 'Tests y casos clínicos', icon: GraduationCap },
  { id: 'tutor', l: 'Tutor', largo: 'Tutor biomecánico', icon: Bot },
];
const vistaDeHash = () => (VISTAS.some((v) => v.id === location.hash.slice(1)) || location.hash === '#directo' ? location.hash.slice(1) : 'laboratorio');

export default function App() {
  // Datos de la app: en el navegador y, si el monitor entra en «Mi cuenta», también en el servidor del estudio
  const cuenta = useCuenta<Global>(INICIAL, describirDatos);
  const { g, setG } = cuenta;
  const [verCuenta, setVerCuenta] = useState(false);
  const [verBuscar, setVerBuscar] = useState(false);
  useAtajoBuscar(() => setVerBuscar(true));
  useEffect(() => { if (cuenta.pasar) setVerCuenta(true); }, [cuenta.pasar]);

  const [vista, setVista] = useState(vistaDeHash);
  // En la web del estudio, comprueba si hay versión nueva publicada en GitHub
  const [nueva, setNueva] = useState(false);
  useEffect(() => {
    if (!/estudiopilatesbarakaldo\.es$/.test(location.hostname)) return;
    fetch('/_deploy/actualizar.php', { cache: 'no-store' }).then((r) => r.json()).then((j) => { if (j?.actualizada) setNueva(true); }).catch(() => {});
  }, []);
  useEffect(() => { const f = () => { setVista(vistaDeHash()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 p-5 text-slate-200 lg:flex lg:sticky lg:top-0 lg:h-screen print:!hidden">
        <div className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white"><Dumbbell className="h-6 w-6 text-cobalt-500" />PilatesBio Studio</div>
        <BotonBuscar onClick={() => setVerBuscar(true)} className="mb-4 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white" />
        <nav className="-mx-2 mb-3 min-h-0 flex-1 space-y-1 overflow-y-auto px-2 [@media(max-height:820px)]:space-y-0.5">
          {VISTAS.map((v) => (
            <a key={v.id} href={`#${v.id}`} aria-current={vista === v.id ? 'page' : undefined}
              className={cx('flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-medium [@media(max-height:820px)]:min-h-[36px] [@media(max-height:820px)]:text-sm', vista === v.id ? 'bg-cobalt-600 text-white' : 'hover:bg-slate-800')}>
              <v.icon className="h-5 w-5" />{v.largo}</a>
          ))}
        </nav>
        <BotonCuenta c={cuenta} onClick={() => setVerCuenta(true)} className="mb-3 w-full text-slate-200 hover:bg-slate-800" />
        <div className="text-xs text-slate-400">
          <BotonInstalar className="mb-3 w-full justify-center bg-white/10 text-white hover:bg-white/20" />
          Estudio Pilates Barakaldo · herramienta de estudio<br />Versión {__VERSION__}
          {(window as any).PB_ACCESO && <a href="index.php?salir" className="mt-2 block font-medium text-slate-300 underline">Cerrar sesión</a>}</div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-2 bg-slate-900 px-4 py-2 font-display font-bold text-white lg:hidden print:hidden"><Dumbbell className="h-5 w-5 shrink-0 text-cobalt-500" /><span className="min-w-0 truncate">PilatesBio Studio</span>
          <div className="-mr-2 ml-auto flex shrink-0 items-center gap-1">
            <BotonBuscar solo onClick={() => setVerBuscar(true)} className="text-slate-200 hover:bg-slate-800" />
            <BotonInstalar className="bg-white/10 font-sans text-white hover:bg-white/20" />
            <BotonCuenta c={cuenta} onClick={() => setVerCuenta(true)} className="font-sans text-slate-200 hover:bg-slate-800" /></div></header>
        <PanelCuenta c={cuenta} abierto={verCuenta} onCerrar={() => setVerCuenta(false)} />
        {verBuscar && <PanelBuscar onCerrar={() => setVerBuscar(false)} setG={setG} />}
        <AvisosApp />
        {nueva && <div role="status" className="sticky top-0 z-20 flex items-center justify-center gap-3 bg-emerald-600 print:hidden px-4 py-2 text-sm font-medium text-white">Hay una versión nueva de la app
          <button onClick={() => location.reload()} className="min-h-[36px] rounded-lg bg-white/20 px-3 hover:bg-white/30">Recargar</button></div>}
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10 print:max-w-none print:p-0">
          {vista === 'laboratorio' && <Laboratorio g={g} setG={setG} />}
          {vista === 'evaluacion' && <Evaluacion g={g} setG={setG} />}
          {vista === 'valoracion' && <Valoracion g={g} setG={setG} />}
          {vista === 'manos' && <Manos g={g} setG={setG} />}
          {vista === 'generador' && <Generador g={g} setG={setG} />}
          {vista === 'casos' && <CasosResueltos g={g} setG={setG} />}
          {vista === 'ensenar' && <Ensenar g={g} setG={setG} />}
          {vista === 'grupo' && <Grupo g={g} setG={setG} />}
          {vista === 'plan' && <Plan g={g} setG={setG} />}
          {vista === 'directo' && <Directo g={g} setG={setG} />}
          {vista === 'simulador' && <Simulador g={g} setG={setG} />}
          {vista === 'anatomia' && <Anatomia g={g} setG={setG} />}
          {vista === 'biomecanica' && <Biomecanica g={g} setG={setG} />}
          {vista === 'tutor' && <Tutor g={g} setG={setG} />}
          <footer className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-500 print:hidden">
            <b>Aviso legal:</b> PilatesBio Studio es una herramienta de apoyo profesional para instructores. No sustituye el diagnóstico ni la prescripción de un médico o fisioterapeuta. Los cálculos biomecánicos son modelos simplificados con fines formativos.
            <span className="mt-1 block">Versión {__VERSION__}{(window as any).PB_ACCESO && <> · <a href="index.php?salir" className="font-medium underline">Cerrar sesión</a></>}</span>
          </footer>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto border-t border-slate-200 bg-white lg:hidden print:hidden">
        {VISTAS.map((v) => (
          <a key={v.id} href={`#${v.id}`} aria-current={vista === v.id ? 'page' : undefined}
            className={cx('flex min-h-[60px] min-w-[76px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium', vista === v.id ? 'text-cobalt-600' : 'text-slate-500')}>
            <v.icon className="h-5 w-5" />{v.l}</a>
        ))}
      </nav>
    </div>
  );
}
