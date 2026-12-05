// «Mi cuenta»: el monitor entra con su usuario y la app guarda sus datos en el servidor del estudio.
import React, { useEffect, useRef, useState } from 'react';
import { UserRound, X } from 'lucide-react';
import type { ControlCuenta, EstadoCuenta } from '../useCuenta';
import { cx } from './ui';

const PUNTO: Record<EstadoCuenta, string> = {
  conectando: 'bg-slate-400', guardado: 'bg-emerald-500', pendiente: 'bg-amber-400', guardando: 'bg-amber-400',
  sinred: 'bg-rose-500', error: 'bg-rose-500', caducada: 'bg-rose-500',
};
const hhmm = (t: number) => new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
function textoEstado(e: EstadoCuenta, hora: number): string {
  switch (e) {
    case 'conectando': return 'Conectando con tu cuenta…';
    case 'guardado': return hora ? `Todo guardado en tu cuenta (${hhmm(hora)}).` : 'Todo guardado en tu cuenta.';
    case 'pendiente': return 'Cambios por guardar…';
    case 'guardando': return 'Guardando en tu cuenta…';
    case 'sinred': return 'Sin conexión: tus cambios se quedan en este dispositivo y se guardarán en tu cuenta al volver la conexión.';
    case 'error': return 'No se ha podido guardar. Se volverá a intentar solo.';
    case 'caducada': return 'Tu sesión ha caducado. Vuelve a entrar para seguir guardando en tu cuenta (tus cambios de este dispositivo no se pierden).';
  }
}

/** Botón para la barra lateral (oscura) o la cabecera del móvil. No aparece si el servidor no tiene cuentas. */
export function BotonCuenta({ c, onClick, className = '' }: { c: ControlCuenta; onClick: () => void; className?: string }) {
  if (!c.disponible && !c.cuenta) return null;
  const etiqueta = c.cuenta ? (c.estado === 'caducada' ? 'Entrar de nuevo' : c.cuenta.nombre || c.cuenta.usuario) : 'Mi cuenta';
  return (
    <button type="button" onClick={onClick} title={c.cuenta ? textoEstado(c.estado, c.hora) : 'Entra para guardar tus datos en tu cuenta'}
      className={cx('flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-sm font-medium', className)}>
      <span className="relative"><UserRound className="h-5 w-5" />
        {c.cuenta && <span className={cx('absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-slate-900', PUNTO[c.estado])} />}</span>
      <span className="max-w-[10rem] truncate">{etiqueta}</span>
    </button>
  );
}

const campo = 'mt-1 block min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 text-base focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-100';
const primario = 'inline-flex min-h-[48px] items-center justify-center rounded-xl bg-cobalt-600 px-4 font-semibold text-white hover:bg-cobalt-700 disabled:opacity-60';
const secundario = 'inline-flex min-h-[48px] items-center justify-center rounded-xl bg-slate-100 px-4 font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-60';

export function PanelCuenta({ c, abierto, onCerrar }: { c: ControlCuenta; abierto: boolean; onCerrar: () => void }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [verClave, setVerClave] = useState(false);
  const [cc, setCc] = useState({ actual: '', nueva: '', repite: '' });
  const [okClave, setOkClave] = useState('');
  const [sinGuardar, setSinGuardar] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    setError(''); setOkClave(''); setSinGuardar(false);
    if (c.cuenta) setUsuario(c.cuenta.usuario);
    const t = setTimeout(() => { if (!caja.current?.contains(document.activeElement)) caja.current?.querySelector<HTMLElement>('input, button[data-foco]')?.focus(); }, 50);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !c.pasar) onCerrar(); };
    window.addEventListener('keydown', esc);
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc); };
  }, [abierto]);

  if (!abierto) return null;
  const quiereEntrar = !c.pasar && (!c.cuenta || c.estado === 'caducada');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setOcupado(true); setError('');
    try { await c.entrar(usuario.trim(), clave); setClave(''); }
    catch (err) { setError((err as Error).message || 'No se ha podido entrar.'); }
    finally { setOcupado(false); }
  };
  const salir = async (forzar = false) => {
    setOcupado(true);
    const ok = await c.salir(forzar);
    setOcupado(false);
    if (ok) { setSinGuardar(false); setUsuario(''); onCerrar(); } else setSinGuardar(true);
  };
  const cambiar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setOkClave('');
    if (cc.nueva !== cc.repite) { setError('Las dos contraseñas nuevas no coinciden.'); return; }
    setOcupado(true);
    try { await c.cambiarClave(cc.actual, cc.nueva); setCc({ actual: '', nueva: '', repite: '' }); setVerClave(false); setOkClave('Contraseña cambiada. Se han cerrado tus sesiones en otros dispositivos.'); }
    catch (err) { setError((err as Error).message); }
    finally { setOcupado(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 sm:items-center sm:p-4 print:hidden" onClick={() => !c.pasar && onCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-labelledby="cuenta-titulo" onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-md sm:rounded-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 id="cuenta-titulo" className="font-display text-xl font-bold text-slate-900">{c.pasar ? `Hola, ${c.pasar.cuenta.nombre}` : c.cuenta && !quiereEntrar ? `Hola, ${c.cuenta.nombre || c.cuenta.usuario}` : 'Mi cuenta'}</h2>
          {!c.pasar && <button type="button" onClick={onCerrar} aria-label="Cerrar" className="-m-2 flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>}
        </div>

        {c.pasar && (<>
          <p className="text-slate-700">Tu cuenta está vacía. Este dispositivo tiene guardado sin cuenta: <b>{c.pasar.texto}</b>.</p>
          <p className="mt-2 text-slate-700">¿Son tuyos? Pásalos a tu cuenta y los tendrás en cualquier dispositivo.</p>
          <div className="mt-5 grid gap-2">
            <button type="button" data-foco className={primario} onClick={() => { c.decidir(c.pasar!.cuenta, c.pasar!.rev, true); onCerrar(); }}>Pasar a mi cuenta</button>
            <button type="button" className={secundario} onClick={() => { c.decidir(c.pasar!.cuenta, c.pasar!.rev, false); onCerrar(); }}>Empezar con la cuenta vacía</button>
            <button type="button" className="min-h-[44px] text-sm font-medium text-slate-500 underline" onClick={() => { c.cancelarPasar(); onCerrar(); }}>Cancelar y no entrar</button>
          </div>
          <p className="mt-3 text-sm text-slate-500">Si este dispositivo lo usa más gente y esos datos no son tuyos, elige «vacía»: se quedan en el dispositivo, fuera de tu cuenta.</p>
        </>)}

        {quiereEntrar && (<>
          <p className="text-slate-700">{c.cuenta ? textoEstado('caducada', 0) : 'Entra con tu usuario para guardar tus clientes, valoraciones, planes y grupos en el servidor del estudio y recuperarlos en cualquier dispositivo.'}</p>
          {!c.cuenta && <p className="mt-2 text-sm text-slate-500">Sin cuenta, la app guarda todo solo en este navegador. Pide tu usuario a Andoni.</p>}
          <form onSubmit={enviar} className="mt-4">
            <label className="block text-sm font-semibold text-slate-800" htmlFor="cuenta-usuario">Usuario</label>
            <input id="cuenta-usuario" className={campo} value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
            <label className="mt-3 block text-sm font-semibold text-slate-800" htmlFor="cuenta-clave">Contraseña</label>
            <input id="cuenta-clave" className={campo} type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" autoCapitalize="none" required />
            {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
            <button className={cx(primario, 'mt-4 w-full')} disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button>
          </form>
          {c.cuenta && <button type="button" className="mt-3 min-h-[44px] w-full text-sm font-medium text-slate-500 underline" onClick={() => salir()}>Cerrar sesión y borrar sus datos de este dispositivo</button>}
        </>)}

        {c.cuenta && !quiereEntrar && !c.pasar && (<>
          <p className="text-sm text-slate-500">Usuario <b>{c.cuenta.usuario}</b></p>
          <p className="mt-3 flex items-start gap-2 text-slate-700" role="status"><span className={cx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', PUNTO[c.estado])} />{textoEstado(c.estado, c.hora)}</p>
          {c.aviso && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">{c.aviso} <button type="button" className="font-semibold underline" onClick={c.limpiarAviso}>Entendido</button></p>}
          {okClave && <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{okClave}</p>}

          {verClave ? (
            <form onSubmit={cambiar} className="mt-4 rounded-xl border border-slate-200 p-4">
              <label className="block text-sm font-semibold text-slate-800" htmlFor="cc-actual">Contraseña actual</label>
              <input id="cc-actual" className={campo} type="password" value={cc.actual} onChange={(e) => setCc({ ...cc, actual: e.target.value })} autoComplete="current-password" required />
              <label className="mt-3 block text-sm font-semibold text-slate-800" htmlFor="cc-nueva">Nueva (mínimo 8 caracteres)</label>
              <input id="cc-nueva" className={campo} type="password" minLength={8} value={cc.nueva} onChange={(e) => setCc({ ...cc, nueva: e.target.value })} autoComplete="new-password" required />
              <label className="mt-3 block text-sm font-semibold text-slate-800" htmlFor="cc-repite">Repite la nueva</label>
              <input id="cc-repite" className={campo} type="password" minLength={8} value={cc.repite} onChange={(e) => setCc({ ...cc, repite: e.target.value })} autoComplete="new-password" required />
              {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
              <div className="mt-4 flex gap-2"><button className={primario} disabled={ocupado}>Cambiar</button><button type="button" className={secundario} onClick={() => { setVerClave(false); setError(''); }}>Cancelar</button></div>
            </form>
          ) : (
            <div className="mt-5 grid gap-2">
              <button type="button" className={secundario} onClick={() => setVerClave(true)}>Cambiar mi contraseña</button>
              <button type="button" data-foco className={secundario} disabled={ocupado} onClick={() => salir()}>Cerrar sesión</button>
            </div>
          )}
          <p className="mt-4 text-sm text-slate-500">Al cerrar sesión, tus datos se borran de este dispositivo y siguen en tu cuenta. En la tablet o el ordenador del estudio, cierra sesión al terminar.</p>
        </>)}
        {c.cuenta && sinGuardar && (
          <div role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-3 text-sm text-rose-800">
            Tus últimos cambios todavía no se han podido guardar en tu cuenta (¿sin conexión?). Si cierras sesión ahora, se perderán.
            <div className="mt-2 flex flex-wrap gap-2"><button type="button" className="min-h-[40px] rounded-lg bg-rose-700 px-3 font-semibold text-white" onClick={() => salir(true)}>Cerrar igualmente</button>
              <button type="button" className="min-h-[40px] rounded-lg bg-white px-3 font-semibold text-rose-800" onClick={() => setSinGuardar(false)}>Seguir aquí</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
