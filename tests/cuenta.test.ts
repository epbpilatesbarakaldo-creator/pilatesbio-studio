// Cuentas de monitores: la fusión entre dispositivos conserva los cambios de los dos lados
// y el resumen de «datos de este dispositivo» cuenta bien lo que se pasaría a la cuenta.
import { cambiados, describirDatos, fusionar } from '../src/cuenta';

let mal = 0;
const fallo = (...m: unknown[]) => { console.log(...m); mal++; };
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Base común; la tablet añade una valoración; el móvil cambió el plan y guardó antes
const base = { valoraciones: [{ nombre: 'Ana' }], plan: null as null | { mes: string }, grupoAlumnos: [] as string[], nivel: 2 };
const tablet = { ...base, valoraciones: [{ nombre: 'Ana' }, { nombre: 'Luis' }] };
const servidor = { ...base, plan: { mes: 'enero' }, nivel: 3 };
const m = fusionar(servidor, tablet, base);
if (!igual(m.valoraciones, tablet.valoraciones)) fallo('FUSIÓN pierde la valoración de la tablet', m);
if (!igual(m.plan, servidor.plan) || m.nivel !== 3) fallo('FUSIÓN pierde el plan del móvil', m);
if (!igual(cambiados(base, tablet), ['valoraciones'])) fallo('CAMBIADOS', cambiados(base, tablet));

// Mismo campo cambiado en los dos: gana el dispositivo que está guardando (el último cambio)
const tablet2 = { ...base, nivel: 1 };
if (fusionar(servidor, tablet2, base).nivel !== 1) fallo('FUSIÓN: el cambio local no gana en el mismo campo');

// Sin cambios locales, la fusión es la versión del servidor
if (!igual(fusionar(servidor, base, base), servidor)) fallo('FUSIÓN sin cambios locales no es la del servidor');

// Primera subida (base vacía): todo lo local se sube
if (!igual(fusionar({}, tablet, {} as typeof tablet), tablet)) fallo('FUSIÓN con base vacía');

// Resumen de datos del dispositivo
const d = describirDatos({ valoraciones: [1, 2, 3], grupoAlumnos: [1], plan: {}, directo: null });
if (d !== '3 valoraciones, 1 alumno del grupo y un plan mensual') fallo('RESUMEN', d);
if (describirDatos({ valoraciones: [], grupoAlumnos: [], plan: null, directo: null }) !== '') fallo('RESUMEN vacío debería ser ""');
if (describirDatos({ valoraciones: [1] }) !== '1 valoración') fallo('RESUMEN singular', describirDatos({ valoraciones: [1] }));

if (mal) { console.log(`${mal} fallos`); process.exit(1); }
console.log('Cuentas: fusión entre dispositivos y resumen OK');
