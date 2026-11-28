import { EX, PATS, exById } from '../src/data';
import { ESTRUCTURAS } from '../src/data/anatomy';
import { resolver } from '../src/engine/rules';
import { CASOS_RESUELTOS } from '../src/data/casosResueltos';
const est = new Set(ESTRUCTURAS.map(e=>e.id));
console.log('casos', CASOS_RESUELTOS.length, 'sin caso:', PATS.filter(p=>!CASOS_RESUELTOS.some(c=>c.pat===p.id)).map(p=>p.id));
let mal=0;
for (const c of CASOS_RESUELTOS) {
  const p = PATS.find(x=>x.id===c.pat); if(!p) console.log('PAT?', c.id);
  for (const o of c.estructura.opciones) if(!est.has(o)) console.log('EST?', c.id, o);
  if (new Set(c.estructura.opciones).size!==4) console.log('OPC dup', c.id);
  c.fases.forEach((f,i)=>f.ejercicios.forEach(id=>{
    const e=exById(id); if(!e){console.log('EX?',c.id,id);mal++;return;}
    const r=resolver(e,[p],{trimestre:c.trimestre??2});
    if(r.excl) {console.log('EXCL',c.id,'F'+(i+1),id, r.excl.motivos.join('; '));mal++;}
    else if(r.ok!.sustituidoDe && r.ok!.id!==e.id){console.log('SUST',c.id,'F'+(i+1),id,'->',r.ok!.nombre);mal++;}
  }));
}
console.log('problemas', mal);
if (mal) process.exit(1);
