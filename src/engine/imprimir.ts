// Impresión en una ventana aparte (hoja para casa y fichas de sala): HTML autónomo, sin tocar la página de la app
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export interface Impresion { titulo: string; css: string; html: string; ajustar?: string; altoMax?: number }

/** Abre la ventana y lanza la impresión. `ajustar`: bloques que deben caber en una página; si la letra del equipo los alarga, se reducen lo justo. */
export function imprimirVentana({ titulo, css, html, ajustar, altoMax }: Impresion): boolean {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>${css}</style></head><body>${html}</body></html>`);
  w.document.close(); w.focus();
  setTimeout(() => {
    if (ajustar && altoMax) w.document.querySelectorAll<HTMLElement>(ajustar).forEach((el) => {
      const h = el.getBoundingClientRect().height;
      if (h > altoMax) (el.style as any).zoom = String(Math.floor((altoMax / h) * 1000) / 1000);
    });
    w.print();
  }, 300);
  return true;
}
