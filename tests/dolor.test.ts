// Semáforo de dolor: umbrales del límite de la patología y del techo de 5/10, y regla de las 24 h.
import { PATS } from '../src/data';
import { semaforo, limiteDolor, LIMITE_POR_DEFECTO } from '../src/engine/dolor';

let mal = 0;
const espera = (nombre: string, real: string, esperado: string) => { if (real !== esperado) { console.log('MAL', nombre, real, '≠', esperado); mal++; } };

espera('0/10 sin 24 h', semaforo(0).accion, 'mantener');
espera('3/10 límite 3', semaforo(3, undefined, 3).color, 'verde');
espera('4/10 límite 3', semaforo(4, undefined, 3).color, 'ambar');
espera('6/10 límite 3', semaforo(6, undefined, 3).color, 'rojo');
espera('6/10 baja', semaforo(6, 'mejor', 3).accion, 'bajar');
espera('2/10 y peor a las 24 h', semaforo(2, 'peor', 3).accion, 'bajar');
espera('2/10 e igual a las 24 h', semaforo(2, 'igual', 3).accion, 'subir');
espera('5/10 límite 5', semaforo(5, 'igual', 5).accion, 'subir');
espera('sin patologías', String(limiteDolor([])), String(LIMITE_POR_DEFECTO));
for (const p of PATS) { const l = limiteDolor([p]); if (!(l >= 0 && l <= 10)) { console.log('MAL límite', p.id, l); mal++; } }
const dos = limiteDolor(PATS.filter((p) => p.limites?.dolor_max_eva !== undefined).slice(0, 5));
console.log('semáforo de dolor · límite combinado', dos, '· problemas', mal);
if (mal) process.exit(1);
