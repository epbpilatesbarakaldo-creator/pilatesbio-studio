import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useEnLinea, useInstalar } from '../pwa';
import { cx } from './ui';

const CLAVE_IOS = 'pb-ios-instalar-oculto';
const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

/** Botón «Instalar la app» (Android, Chrome, Edge). No sale si ya está instalada o el navegador no lo ofrece. */
export function BotonInstalar({ className = '' }: { className?: string }) {
  const { puede, instalar } = useInstalar();
  if (!puede) return null;
  return (
    <button onClick={instalar} className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium', className)}>
      <Download className="h-4 w-4" />Instalar la app
    </button>
  );
}

/** Avisos de arriba: sin conexión, y cómo instalarla en iPhone o iPad (se puede cerrar) */
export function AvisosApp() {
  const enLinea = useEnLinea();
  const { ios } = useInstalar();
  const [iosOculto, setIosOculto] = useState(() => leer(CLAVE_IOS) === '1');
  return (<>
    {!enLinea && <div role="status" className="sticky top-0 z-20 flex items-center justify-center gap-2 bg-slate-800 px-4 py-2 text-center text-sm text-white print:hidden">
      <WifiOff className="h-4 w-4 shrink-0" />Sin conexión: usas la copia guardada de la app. Lo que hagas se guarda en este dispositivo y, con tu cuenta, se sube al volver la conexión.</div>}
    {ios && !iosOculto && <div className="flex items-center gap-2 bg-cobalt-50 px-4 py-2 text-sm text-cobalt-900 print:hidden lg:hidden">
      <Share className="h-4 w-4 shrink-0" /><span className="flex-1">Para tenerla como una app y usarla sin conexión: botón <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>.</span>
      <button onClick={() => { guardar(CLAVE_IOS, '1'); setIosOculto(true); }} aria-label="Cerrar" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-cobalt-100"><X className="h-4 w-4" /></button>
    </div>}
  </>);
}
