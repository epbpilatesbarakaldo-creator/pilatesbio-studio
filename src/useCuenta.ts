// Estado global de la app con guardado local y, si el monitor entra en su cuenta, sincronizado con el servidor.
// - Sin cuenta: localStorage del navegador, como siempre.
// - Con cuenta: copia local por monitor + subida al servidor 1,2 s después de cada cambio.
//   Si otro dispositivo guardó antes, se fusiona campo a campo (gana lo cambiado aquí) y se vuelve a subir.
//   Al volver a la pestaña se traen los cambios hechos en otros dispositivos.
//   Sin conexión (o al recargar con algo sin subir), lo local se fusiona con la cuenta al volver,
//   usando como base la última versión confirmada por el servidor, que se guarda junto a la copia local.
import { useEffect, useRef, useState } from 'react';
import * as C from './cuenta';

export type EstadoCuenta = 'conectando' | 'guardado' | 'pendiente' | 'guardando' | 'sinred' | 'error' | 'caducada';

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const ls = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch { /* sin almacenamiento */ } },
};
const leerBase = (u: string): { rev: number; datos: Record<string, unknown> } | null => { try { return JSON.parse(ls.get(C.claveBase(u)) || 'null'); } catch { return null; } };

export function useCuenta<T extends object>(inicial: T, describir: (g: T) => string) {
  const leerLocal = (clave: string): T | null => { try { const s = ls.get(clave); return s ? { ...inicial, ...JSON.parse(s) } : null; } catch { return null; } };

  const [pista0] = useState(() => ls.get(C.PISTA) || '');
  const [st, setSt] = useState<{ g: T; clave: string }>(() => pista0
    ? { g: leerLocal(C.claveCuenta(pista0)) || inicial, clave: C.claveCuenta(pista0) }
    : { g: leerLocal(C.CLAVE_ANON) || inicial, clave: C.CLAVE_ANON });
  const [cuenta, setCuenta] = useState<C.Cuenta | null>(pista0 ? { usuario: pista0, nombre: '' } : null);
  const [disponible, setDisponible] = useState(false);
  const [estado, setEstadoS] = useState<EstadoCuenta>(pista0 ? 'conectando' : 'guardado');
  const [aviso, setAviso] = useState('');
  const [hora, setHora] = useState(0);
  const [pasar, setPasar] = useState<null | { cuenta: C.Cuenta; rev: number; texto: string }>(null);

  const stRef = useRef(st); stRef.current = st;
  const cuentaRef = useRef(cuenta); cuentaRef.current = cuenta;
  const estadoRef = useRef(estado);
  const disponibleRef = useRef(disponible); disponibleRef.current = disponible;
  const remoto = useRef<{ rev: number; datos: T } | null>(null);   // última versión confirmada por el servidor
  const vuelo = useRef<Promise<void> | null>(null);
  const otraVez = useRef(false);
  const setEstado = (e: EstadoCuenta) => { estadoRef.current = e; setEstadoS(e); };

  const fijarRemoto = (u: string, rev: number, datos: T) => {
    remoto.current = { rev, datos };
    ls.set(C.claveBase(u), JSON.stringify({ rev, datos }));
  };

  // ---------- operaciones (solo usan refs y setters, así que se crean una vez) ----------
  const f = useRef<ReturnType<typeof crear>>();
  function crear() {
    const subir = (keepalive = false): Promise<void> => {
      if (vuelo.current) { otraVez.current = true; return vuelo.current; }
      const c = cuentaRef.current, base = remoto.current;
      if (!c || !base || estadoRef.current === 'caducada') return Promise.resolve();
      const datos = stRef.current.g;
      if (igual(datos, base.datos)) { setEstado('guardado'); return Promise.resolve(); }
      setEstado('guardando');
      const p = (async () => {
        try {
          const r = await C.guardarRemoto(base.rev, datos, keepalive);
          if (cuentaRef.current?.usuario !== c.usuario) return;   // cerró sesión mientras tanto
          if (!('conflicto' in r)) { fijarRemoto(c.usuario, r.rev, datos); setHora(Date.now()); }
          else {
            const srv = { ...inicial, ...r.datos } as T;
            const mezcla = C.fusionar(srv, stRef.current.g, base.datos);
            fijarRemoto(c.usuario, r.rev, srv);
            stRef.current = { ...stRef.current, g: mezcla };
            setSt((s) => ({ ...s, g: mezcla }));
          }
          if (igual(stRef.current.g, remoto.current!.datos)) setEstado('guardado'); else { setEstado('pendiente'); otraVez.current = true; }
        } catch (e) {
          if (e instanceof C.SesionCaducada) setEstado('caducada');
          else if (e instanceof C.SinRed) setEstado('sinred');
          else { setEstado('error'); setAviso((e as Error).message); }
        }
      })().finally(() => {
        vuelo.current = null;
        if (otraVez.current) { otraVez.current = false; setTimeout(() => void f.current!.subir(), 300); }
      });
      vuelo.current = p;
      return p;
    };

    /** Trae los datos de la cuenta y los junta con la copia local (lo cambiado aquí desde la última versión común se conserva). */
    const cargar = async (c: C.Cuenta, pre?: { rev: number; datos: Record<string, unknown> | null }) => {
      setEstado('conectando');
      const r = pre || await C.leerRemoto();
      const clave = C.claveCuenta(c.usuario);
      const cache = leerLocal(clave);
      const base = leerBase(c.usuario);
      ls.set(C.PISTA, c.usuario);
      if (!r.datos) {   // cuenta todavía sin datos: lo que haya en su copia local se sube
        fijarRemoto(c.usuario, r.rev, {} as T);
        setSt({ g: cache || inicial, clave });
        return;
      }
      const srv = { ...inicial, ...r.datos } as T;
      fijarRemoto(c.usuario, r.rev, srv);
      setSt({ g: cache && base ? C.fusionar(srv, cache, base.datos as T) : srv, clave });   // si difiere de la cuenta, se sube solo
      setEstado('guardado');
    };

    const datosSinCuenta = (): T => (stRef.current.clave === C.CLAVE_ANON ? stRef.current.g : leerLocal(C.CLAVE_ANON) || inicial);

    /** Primera vez en una cuenta vacía: pasar a la cuenta lo que hay en el dispositivo sin cuenta, o empezar de cero. */
    const decidir = (c: C.Cuenta, rev: number, pasarDatos: boolean) => {
      const anon = datosSinCuenta();
      fijarRemoto(c.usuario, rev, {} as T);       // fuerza la primera subida
      ls.set(C.PISTA, c.usuario);
      if (pasarDatos) ls.del(C.CLAVE_ANON);       // los datos pasan a la cuenta: ya no quedan sin cuenta en el dispositivo
      setPasar(null); setCuenta(c); setDisponible(true); setEstado('pendiente');
      setSt({ g: pasarDatos ? anon : inicial, clave: C.claveCuenta(c.usuario) });
    };

    const entrar = async (usuario: string, clave: string) => {
      const c = await C.entrar(usuario, clave);
      const r = await C.leerRemoto();
      const actual = cuentaRef.current;
      if (r.datos || actual?.usuario === c.usuario) {   // cuenta con datos, o vuelve a entrar tras caducar la sesión
        setCuenta(c); setDisponible(true); setPasar(null);
        await cargar(c, r);
        return;
      }
      const texto = describir(datosSinCuenta());
      if (texto) setPasar({ cuenta: c, rev: r.rev, texto });
      else decidir(c, r.rev, true);
    };

    /** Cierra la sesión y borra de este dispositivo los datos de la cuenta. false si quedan cambios sin poder subir. */
    const salir = async (forzar = false): Promise<boolean> => {
      const c = cuentaRef.current;
      if (!c) return true;
      if (!forzar && remoto.current && !igual(stRef.current.g, remoto.current.datos)) {
        await subir();
        if (vuelo.current) await vuelo.current;
        if (remoto.current && !igual(stRef.current.g, remoto.current.datos)) return false;
      }
      const base = leerBase(c.usuario);
      if (!forzar && !remoto.current && base && !igual(stRef.current.g, { ...inicial, ...base.datos })) return false;
      try { await C.salir(); } catch { /* la cookie caduca sola */ }
      ls.del(C.claveCuenta(c.usuario)); ls.del(C.claveBase(c.usuario)); ls.del(C.PISTA);
      remoto.current = null; otraVez.current = false;
      setCuenta(null); setEstado('guardado'); setAviso(''); setHora(0);
      setSt({ g: leerLocal(C.CLAVE_ANON) || inicial, clave: C.CLAVE_ANON });
      return true;
    };

    /** Al volver a la app: trae lo guardado desde otro dispositivo, reintenta lo pendiente o vuelve a sondear. */
    let ultima = 0;
    const comprobar = async (forzar = false) => {
      const c = cuentaRef.current;
      if (!c) {
        if (!disponibleRef.current && (forzar || Date.now() - ultima > 15000)) {
          ultima = Date.now();
          try { const s = await C.sondear(); setDisponible(s.disponible); } catch { /* sin servicio */ }
        }
        return;
      }
      if (estadoRef.current === 'caducada') return;
      if (!forzar && Date.now() - ultima < 15000) return;
      ultima = Date.now();
      try {
        if (!remoto.current) { const s = await C.sondear(); if (s.cuenta?.usuario === c.usuario) { setCuenta(s.cuenta); await cargar(s.cuenta); } else setEstado('caducada'); return; }
        if (vuelo.current) return;
        const r = await C.leerRemoto();
        if (remoto.current && r.datos && r.rev > remoto.current.rev) {
          const srv = { ...inicial, ...r.datos } as T;
          const mezcla = C.fusionar(srv, stRef.current.g, remoto.current.datos);
          fijarRemoto(c.usuario, r.rev, srv);
          stRef.current = { ...stRef.current, g: mezcla };
          setSt((s) => ({ ...s, g: mezcla }));
        }
        if (remoto.current && !igual(stRef.current.g, remoto.current.datos)) void subir();
        else setEstado('guardado');
      } catch (e) {
        if (e instanceof C.SesionCaducada) setEstado('caducada');
        else if (e instanceof C.SinRed) setEstado('sinred');
      }
    };

    return { subir, cargar, decidir, entrar, salir, comprobar };
  }
  if (!f.current) f.current = crear();

  // ---------- guardado local (siempre) ----------
  useEffect(() => { ls.set(st.clave, JSON.stringify(st.g)); }, [st]);

  // ---------- subida a la cuenta 1,2 s después del último cambio ----------
  useEffect(() => {
    if (!cuenta || !remoto.current || estadoRef.current === 'caducada') return;
    if (igual(st.g, remoto.current.datos)) { if (!vuelo.current && estadoRef.current !== 'conectando') setEstado('guardado'); return; }
    if (!vuelo.current) setEstado('pendiente');
    const t = setTimeout(() => void f.current!.subir(), 1200);
    return () => clearTimeout(t);
  }, [st.g, cuenta]);

  // ---------- arranque: ¿hay servicio de cuentas? ¿sigue la sesión? ----------
  const iniciado = useRef(false);
  useEffect(() => {
    if (iniciado.current || !/^https?:$/.test(location.protocol)) return;
    iniciado.current = true;
    (async () => {
      try {
        const s = await C.sondear();
        setDisponible(s.disponible);
        if (s.cuenta) { setCuenta(s.cuenta); await f.current!.cargar(s.cuenta); }
        else if (pista0) setEstado('caducada');
      } catch (e) {
        if (pista0) setEstado(e instanceof C.SesionCaducada ? 'caducada' : 'sinred');
      }
    })();
  }, []);

  // ---------- al volver a la pestaña, al recuperar la conexión y cada 30 s si hay algo pendiente ----------
  useEffect(() => {
    const vis = () => { if (document.visibilityState === 'hidden') void f.current!.subir(true); else void f.current!.comprobar(); };
    const foco = () => void f.current!.comprobar();
    const red = () => void f.current!.comprobar(true);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('focus', foco);
    window.addEventListener('online', red);
    const t = setInterval(() => { if (['sinred', 'error'].includes(estadoRef.current)) void f.current!.comprobar(true); }, 30000);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('focus', foco); window.removeEventListener('online', red); clearInterval(t); };
  }, []);

  return {
    g: st.g,
    setG: (p: Partial<T>) => setSt((s) => ({ ...s, g: { ...s.g, ...p } })),
    cuenta, disponible, estado, aviso, hora, pasar,
    limpiarAviso: () => setAviso(''),
    entrar: f.current.entrar,
    decidir: f.current.decidir,
    cancelarPasar: () => { setPasar(null); void C.salir().catch(() => {}); },
    salir: f.current.salir,
    cambiarClave: C.cambiarClave,
  };
}
export type ControlCuenta = ReturnType<typeof useCuenta>;
