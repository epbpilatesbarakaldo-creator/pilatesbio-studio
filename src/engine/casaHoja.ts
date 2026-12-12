// Hoja imprimible de ejercicios para casa (HTML autónomo: se ve en la app y se imprime en una ventana aparte)
import { ensenarDe } from './ensenar';
import { qrSvg } from './qr';
import type { Resuelto } from './rules';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const CSS_HOJA = `
.hoja-casa{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f172a;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;max-width:780px;line-height:1.4}
.hoja-casa .hc-cab{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.hoja-casa h3{font-size:21px;margin:0;font-weight:700}
.hoja-casa .hc-sub{color:#475569;font-size:13px;margin:4px 0 0}
.hoja-casa .hc-qr{flex:none;width:132px;text-align:center;font-size:11px;color:#475569}
.hoja-casa .hc-qr svg{display:block;margin:0 auto 4px}
.hoja-casa ol.hc-lista{margin:14px 0 0;padding:0;list-style:none;counter-reset:n}
.hoja-casa ol.hc-lista>li{border-top:1px solid #e2e8f0;padding:10px 0;counter-increment:n;break-inside:avoid}
.hoja-casa .hc-nom{font-weight:700;font-size:15px}
.hoja-casa .hc-nom::before{content:counter(n) ". ";color:#2747d9}
.hoja-casa .hc-dosis{color:#475569;font-size:13px;margin-left:6px}
.hoja-casa ul{margin:6px 0 0 18px;padding:0;font-size:13px;list-style:disc}
.hoja-casa .hc-resp{font-size:13px;margin-top:4px;color:#1e293b}
.hoja-casa .hc-dolor{margin-top:12px;background:#fef3c7;border-radius:10px;padding:10px 12px;font-size:13px;break-inside:avoid}
.hoja-casa .hc-pie{margin-top:12px;font-size:12px;color:#475569}
@media print{.hoja-casa{border:0;border-radius:0;max-width:none;padding:0}}
`;

export interface DatosHoja { para: string; fecha: string; items: Resuelto[]; limite: number; enlace: string }

export function hojaCasaHtml({ para, fecha, items, limite, enlace }: DatosHoja): string {
  const lis = items.map((r) => {
    const en = ensenarDe(r.base.id);
    const pasos = (en?.pasos || []).slice(0, 3);
    const resp = (r.base.respiracion || []).map((f: any) => `${mayus(f.fase)}: ${f.accion}`).join(' · ');
    const claves = (r.base.claves || []).slice(0, 2);
    return `<li><div><span class="hc-nom">${esc(r.nombre)}</span><span class="hc-dosis">${esc(r.base.dosis || '')}</span></div>`
      + (pasos.length ? `<ul>${pasos.map((p) => `<li>${esc(mayus(p))}</li>`).join('')}</ul>` : '')
      + (resp ? `<div class="hc-resp"><b>Respira.</b> ${esc(resp)}</div>` : '')
      + (claves.length ? `<div class="hc-resp"><b>Fíjate en:</b> ${esc(claves.join('; '))}</div>` : '')
      + '</li>';
  }).join('');
  return `<div class="hoja-casa"><div class="hc-cab"><div><h3>Tus ejercicios para casa</h3>`
    + `<p class="hc-sub">Para ${esc(para || 'ti')} · ${esc(fecha)}</p>`
    + `<p class="hc-sub">Hazlos 2 o 3 días por semana, despacio y con la respiración. Si tienes dudas, pregúntanos en clase.</p></div>`
    + `<div class="hc-qr">${qrSvg(enlace, 120)}Escanéalo para verlos en el móvil</div></div>`
    + `<ol class="hc-lista">${lis}</ol>`
    + `<div class="hc-dolor"><b>Dolor:</b> durante el ejercicio no debe pasar de ${limite} sobre 10. Si al día siguiente estás peor, haz menos repeticiones o menos recorrido y cuéntanoslo en la próxima clase. Si aparece un dolor fuerte o distinto, para.</div>`
    + `<div class="hc-pie">Estudio Pilates Barakaldo · WhatsApp 652 779 922 · C/ Francisco Goya 14, Barakaldo</div></div>`;
}

/** Abre la hoja en una ventana nueva y lanza la impresión */
export function imprimirHoja(html: string) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ejercicios para casa</title><style>@page{margin:14mm}body{margin:0}${CSS_HOJA}</style></head><body>${html}</body></html>`);
  w.document.close(); w.focus();
  setTimeout(() => w.print(), 300);
  return true;
}
