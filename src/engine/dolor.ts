// Semáforo de dolor: decide si bajar, mantener o subir de escalón con el dolor durante el ejercicio
// (escala 0–10) y cómo está a las 24 h. Adaptado del modelo de monitorización del dolor de
// Silbernagel 2007 (PMID 17307888), con el límite de dolor de la patología (por defecto 3/10).

export type Despues = 'mejor' | 'igual' | 'peor';
export type Color = 'verde' | 'ambar' | 'rojo';
export interface Semaforo { color: Color; accion: 'subir' | 'mantener' | 'bajar'; titulo: string; texto: string }

export const LIMITE_POR_DEFECTO = 3;
/** Techo del modelo original: por encima, se baja siempre aunque la patología no tenga límite propio */
export const TECHO = 5;

/** Límite de dolor aceptable durante el ejercicio para un conjunto de patologías (el más estricto) */
export function limiteDolor(pats: any[]): number {
  const ls = pats.map((p) => p?.limites?.dolor_max_eva).filter((x): x is number => typeof x === 'number');
  return ls.length ? Math.min(...ls) : LIMITE_POR_DEFECTO;
}

export function semaforo(durante: number, despues?: Despues, limite = LIMITE_POR_DEFECTO): Semaforo {
  const techo = Math.max(TECHO, limite);
  if (despues === 'peor')
    return { color: 'rojo', accion: 'bajar', titulo: 'Peor a las 24 h: bajar',
      texto: 'Baja un escalón (rango, palanca o apoyo) y repite así hasta que pase una sesión sin empeorar al día siguiente. Si sigue empeorando, deriva al médico o fisioterapeuta.' };
  if (durante > techo)
    return { color: 'rojo', accion: 'bajar', titulo: `Dolor ${durante}/10: bajar ya`,
      texto: `Por encima de ${techo}/10 no se sigue igual: baja un escalón ahora y no vuelvas a subir hasta que el dolor quede en ${limite}/10 o menos.` };
  if (durante > limite)
    return { color: 'ambar', accion: 'mantener', titulo: `Dolor ${durante}/10: no subir`,
      texto: `Por encima del límite (${limite}/10). Se puede terminar si no aumenta durante la serie; si sube, baja un escalón. No progreses hasta que quede en ${limite}/10 o menos.` };
  if (!despues)
    return { color: 'verde', accion: 'mantener', titulo: `Dolor ${durante}/10: aceptable`,
      texto: 'Dentro del límite. Confirma a las 24 h: si no empeora, la próxima sesión puede subir un escalón.' };
  return { color: 'verde', accion: 'subir', titulo: 'Sin empeorar a las 24 h: subir',
    texto: 'Dolor dentro del límite y sin empeorar al día siguiente: la próxima sesión puede subir un escalón (más rango, palanca o resistencia), de uno en uno.' };
}
