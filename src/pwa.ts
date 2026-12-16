// App instalable y sin conexión: registro del service worker (public/sw.js), botón de instalar y estado de la red.
import { useEffect, useState } from 'react';

/** Solo en la web del estudio (https) o en una prueba local servida en /app-pilates/; nunca en la copia de Claude */
export const swPermitido = (l: Location = location) =>
  (/estudiopilatesbarakaldo\.es$/.test(l.hostname) && l.protocol === 'https:') || (l.hostname === 'localhost' && l.pathname.startsWith('/app-pilates/'));

export function registrarSW() {
  try {
    if (!('serviceWorker' in navigator) || !swPermitido()) return;
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* sin service worker: la app funciona igual con conexión */ }); });
  } catch { /* navegador sin soporte */ }
}

const enModoApp = () => { try { return matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true; } catch { return false; } };
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Instalar: en Android, Chrome y Edge el navegador avisa (beforeinstallprompt); en iPhone y iPad se hace desde Compartir */
export function useInstalar() {
  const [evento, setEvento] = useState<any>(null);
  const [instalada, setInstalada] = useState(enModoApp);
  useEffect(() => {
    const f = (e: Event) => { e.preventDefault(); setEvento(e); };
    const g = () => { setInstalada(true); setEvento(null); };
    window.addEventListener('beforeinstallprompt', f);
    window.addEventListener('appinstalled', g);
    return () => { window.removeEventListener('beforeinstallprompt', f); window.removeEventListener('appinstalled', g); };
  }, []);
  const instalar = async () => {
    if (!evento) return;
    evento.prompt();
    try { const r = await evento.userChoice; if (r?.outcome === 'accepted') setInstalada(true); } catch { /* cancelado */ }
    setEvento(null);
  };
  return { puede: !!evento && !instalada, ios: !instalada && esIOS() && swPermitido(), instalada, instalar };
}

/** true mientras hay conexión */
export function useEnLinea() {
  const [en, setEn] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  useEffect(() => {
    const on = () => setEn(true), off = () => setEn(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return en;
}
