// Cuentas de monitores: cada monitor guarda sus datos de la app (clientes, valoraciones, planes, grupos…)
// en el servidor del estudio (cuenta.php, datos cifrados en la carpeta privada) y los recupera en cualquier dispositivo.
// Sin cuenta, la app guarda todo solo en el navegador, como siempre.

export interface Cuenta { usuario: string; nombre: string }

export const CLAVE_ANON = 'pilatesbio-studio-v5';               // datos sin cuenta (los de siempre)
export const claveCuenta = (u: string) => `${CLAVE_ANON}@${u}`;  // copia local de los datos de un monitor
export const claveBase = (u: string) => `${claveCuenta(u)}:base`; // última versión confirmada por el servidor (para fusionar)
export const PISTA = 'pilatesbio-cuenta';                         // monitor con sesión en este navegador

export class SinRed extends Error {}
export class SesionCaducada extends Error {}

const URL_API = 'cuenta.php';

async function api(metodo: 'GET' | 'POST', consulta: string, cuerpo?: object, keepalive = false): Promise<{ status: number; j: any }> {
  let r: Response;
  const body = cuerpo ? JSON.stringify(cuerpo) : undefined;
  try {
    r = await fetch(URL_API + consulta, {
      method: metodo, credentials: 'same-origin', cache: 'no-store',
      keepalive: keepalive && !!body && body.length < 60000,
      headers: cuerpo ? { 'Content-Type': 'application/json', 'X-PB': '1' } : undefined, body,
    });
  } catch { throw new SinRed('Sin conexión'); }
  let j: any = null;
  try { j = await r.json(); } catch { /* no es la API */ }
  if (!j || j.pb !== 'cuentas') throw new SinRed('Servicio de cuentas no disponible');
  if (r.status === 401 && j.sesion === false) throw new SesionCaducada(j.error);
  return { status: r.status, j };
}

/** ¿Hay servicio de cuentas en este servidor? ¿Con qué monitor hay sesión? */
export async function sondear(): Promise<{ disponible: boolean; cuenta: Cuenta | null }> {
  const { j } = await api('GET', '?yo');
  return { disponible: !!j.ok && (!!j.disponible || !!j.usuario), cuenta: j.usuario ? { usuario: j.usuario, nombre: j.nombre || j.usuario } : null };
}

export async function entrar(usuario: string, clave: string): Promise<Cuenta> {
  const { j } = await api('POST', '', { accion: 'entrar', usuario, clave });
  if (!j.ok) throw new Error(j.error || 'No se ha podido entrar.');
  return { usuario: j.usuario, nombre: j.nombre || j.usuario };
}

export async function salir(): Promise<void> { await api('POST', '', { accion: 'salir' }); }

export async function cambiarClave(actual: string, nueva: string): Promise<void> {
  const { j } = await api('POST', '', { accion: 'clave', actual, nueva });
  if (!j.ok) throw new Error(j.error || 'No se ha podido cambiar la contraseña.');
}

export async function leerRemoto(): Promise<{ rev: number; datos: Record<string, unknown> | null }> {
  const { j } = await api('GET', '?datos');
  if (!j.ok) throw new Error(j.error || 'No se han podido leer tus datos.');
  return { rev: Number(j.rev) || 0, datos: j.datos && typeof j.datos === 'object' && !Array.isArray(j.datos) ? j.datos : null };
}

export type ResultadoGuardar = { ok: true; rev: number } | { ok: false; conflicto: true; rev: number; datos: Record<string, unknown> };

/** Guarda si nadie lo ha hecho desde la versión rev; si otro dispositivo guardó antes, devuelve lo suyo para fusionar. */
export async function guardarRemoto(rev: number, datos: object, keepalive = false): Promise<ResultadoGuardar> {
  const { status, j } = await api('POST', '', { accion: 'guardar', rev, datos }, keepalive);
  if (j.ok) return { ok: true, rev: Number(j.rev) };
  if (status === 409 && j.conflicto) return { ok: false, conflicto: true, rev: Number(j.rev) || 0, datos: j.datos || {} };
  throw new Error(j.error || 'No se han podido guardar tus datos.');
}

// ---------- fusión ----------
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Campos que han cambiado aquí desde la última versión común con el servidor */
export function cambiados(base: Record<string, unknown>, actual: Record<string, unknown>): string[] {
  return Object.keys(actual).filter((k) => !igual(actual[k], base[k]));
}

/** Versión del servidor + lo que este dispositivo cambió desde la versión común (a nivel de campo; gana lo de aquí). */
export function fusionar<T extends object>(remoto: T, actual: T, base: T): T {
  const r: Record<string, unknown> = { ...(remoto as Record<string, unknown>) };
  for (const k of cambiados(base as Record<string, unknown>, actual as Record<string, unknown>)) r[k] = (actual as Record<string, unknown>)[k];
  return r as T;
}

/** Datos de trabajo (no preferencias de pantalla) guardados en este dispositivo, para preguntar si se pasan a la cuenta */
export function describirDatos(g: { valoraciones?: unknown[]; grupoAlumnos?: unknown[]; grupoClase?: unknown[]; plan?: unknown; reto?: unknown; directo?: unknown }): string {
  const n = (x?: unknown[]) => (Array.isArray(x) ? x.length : 0);
  const partes: string[] = [];
  const v = n(g.valoraciones), a = n(g.grupoAlumnos), c = n(g.grupoClase);
  if (v) partes.push(`${v} ${v === 1 ? 'valoración' : 'valoraciones'}`);
  if (a) partes.push(`${a} ${a === 1 ? 'alumno' : 'alumnos'} del grupo`);
  else if (c) partes.push('una clase en grupo');
  if (g.plan) partes.push('un plan mensual');
  if (g.reto) partes.push('un reto Sculpt');
  if (g.directo) partes.push('una clase en directo');
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0] || '';
}
