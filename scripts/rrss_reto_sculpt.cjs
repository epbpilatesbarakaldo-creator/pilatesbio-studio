// Piezas de Instagram del Reto Sculpt (carrusel 4:5 y story 9:16), con el estilo de las de diciembre.
// Salen en public/rrss/reto-sculpt-*.jpg (se sirven en /app-pilates/rrss/ para programarlas en Metricool).
// Fuentes (Sora e Inter, OFL) desde npm, fuera del repositorio:
//   mkdir -p .tmp/fuentes && cd .tmp/fuentes && npm pack @fontsource/sora @fontsource/inter
//   tar xzf fontsource-sora-*.tgz && mkdir -p inter && tar xzf fontsource-inter-*.tgz -C inter && cd ../..
// Uso (desde la carpeta del repositorio): node scripts/rrss_reto_sculpt.cjs
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const path = require('path');
const fs = require('fs');

const OUT = path.join(process.cwd(), 'public/rrss');
const HTML = path.join(process.cwd(), '.tmp/rrss');
const F = (f) => 'file://' + path.join(process.cwd(), '.tmp/fuentes', f);
const FOTO = 'file://' + path.join(process.cwd(), 'public/rrss/estudio-reformer.jpg');

const INICIO = 'el lunes 11 de enero';
const C = { navy: '#0f172a', card: '#1d2436', borde: 'rgba(255,255,255,.07)', cobalt: '#2747d8', indigo: '#8fa0f2', gris: '#cbd5e1', gris2: '#94a3b8' };

const css = (w, h) => `
@font-face { font-family: Sora; font-weight: 600; src: url(${F('package/files/sora-latin-600-normal.woff2')}); }
@font-face { font-family: Sora; font-weight: 700; src: url(${F('package/files/sora-latin-700-normal.woff2')}); }
@font-face { font-family: Inter; font-weight: 400; src: url(${F('inter/package/files/inter-latin-400-normal.woff2')}); }
@font-face { font-family: Inter; font-weight: 500; src: url(${F('inter/package/files/inter-latin-500-normal.woff2')}); }
@font-face { font-family: Inter; font-weight: 600; src: url(${F('inter/package/files/inter-latin-600-normal.woff2')}); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${w}px; height: ${h}px; }
body { background: ${C.navy}; color: #fff; font-family: Inter, sans-serif; position: relative; overflow: hidden; -webkit-font-smoothing: antialiased; }
.marca { position: absolute; left: 64px; top: 72px; font: 600 24px Inter; letter-spacing: .2em; color: ${C.indigo}; }
.marca.blanca { color: rgba(255,255,255,.92); text-shadow: 0 1px 8px rgba(0,0,0,.35); }
.kicker { font: 600 24px Inter; letter-spacing: .18em; text-transform: uppercase; color: ${C.indigo}; }
h1 { font-family: Sora; font-weight: 700; letter-spacing: -.035em; line-height: 1.04; }
.sub { font: 400 38px/1.35 Inter; color: rgba(255,255,255,.92); }
.pie { position: absolute; left: 64px; right: 64px; bottom: 58px; font: 400 29px Inter; color: ${C.gris}; display: flex; justify-content: space-between; align-items: center; }
.raya { position: absolute; left: 64px; right: 64px; height: 1px; background: rgba(255,255,255,.22); }
.desliza { color: #fff; font-weight: 600; display: inline-flex; align-items: center; gap: 12px; }
.desliza svg { width: 34px; height: 34px; stroke: ${C.indigo}; }
svg { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
`;
const flecha = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
const icono = {
  whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  mapa: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  web: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
};
const pagina = (w, h, extra, cuerpo) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${css(w, h)}${extra}</style></head><body>${cuerpo}</body></html>`;

// ---------- 1 · Portada ----------
const portada = pagina(1080, 1350, `
.foto { position: absolute; inset: 0 0 auto 0; height: 862px; background: url(${FOTO}) center 38% / cover; }
.fundido { position: absolute; left: 0; right: 0; top: 480px; height: 384px; background: linear-gradient(to bottom, rgba(15,23,42,0), rgba(15,23,42,.65) 55%, ${C.navy}); }
.velo { position: absolute; left: 0; right: 0; top: 0; height: 220px; background: linear-gradient(to bottom, rgba(15,23,42,.55), rgba(15,23,42,0)); }
.bloque { position: absolute; left: 64px; right: 64px; top: 770px; }
h1 { font-size: 98px; margin: 18px 0 22px; }
`, `<div class="foto"></div><div class="fundido"></div><div class="velo"></div><div class="marca blanca">ESTUDIO PILATES BARAKALDO</div>
<div class="bloque"><div class="kicker">Reto Sculpt · Enero</div><h1>7 clases de Pilates<br>con pesas</h1>
<p class="sub">Mancuernas y tobilleras ligeras, en máquina y en suelo. Cada clase, un paso más.</p></div>
<div class="raya" style="bottom:128px"></div>
<div class="pie"><span>Empieza ${INICIO}</span><span class="desliza">Desliza ${flecha}</span></div>`);

// ---------- 2 · Los 7 pasos ----------
const PASOS = [
  ['Técnica', 'Aprendes los gestos sin peso.'],
  ['Peso ligero', 'El que te deja hacer 12 repeticiones limpias.'],
  ['Volumen', 'Una serie más con el mismo peso.'],
  ['Tiempo bajo tensión', 'Bajadas lentas y pausas.'],
  ['Más peso', 'Solo si la técnica sale limpia.'],
  ['Menos apoyo', 'Más equilibrio, más cerca del día a día.'],
  ['Comprobación', 'Repites la clase 2 y comparas.'],
];
const pasos = pagina(1080, 1350, `
.cab { position: absolute; left: 64px; right: 64px; top: 150px; }
h1 { font-size: 70px; margin-top: 16px; }
.lista { position: absolute; left: 64px; right: 64px; top: 318px; display: flex; flex-direction: column; gap: 11px; }
.fila { display: flex; align-items: center; gap: 26px; background: ${C.card}; border: 1px solid ${C.borde}; border-radius: 24px; padding: 15px 28px; }
.num { flex: none; width: 56px; height: 56px; border-radius: 50%; background: ${C.cobalt}; display: grid; place-items: center; font: 700 27px Sora; }
.fila.final { background: ${C.cobalt}; border-color: transparent; }
.fila.final .num { background: #fff; color: ${C.cobalt}; }
.fila.final .d { color: rgba(255,255,255,.9); }
.t { font: 600 31px Sora; letter-spacing: -.02em; }
.d { font: 400 26px/1.3 Inter; color: ${C.gris}; margin-top: 3px; }
`, `<div class="marca">ESTUDIO PILATES BARAKALDO</div>
<div class="cab"><div class="kicker">Cómo es el reto</div><h1>Cada clase, un paso más</h1></div>
<div class="lista">${PASOS.map(([t, d], i) => `<div class="fila${i === 6 ? ' final' : ''}"><div class="num">${i + 1}</div><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`).join('')}</div>
<div class="pie"><span>2 clases por semana, en grupos reducidos.</span><span class="desliza">${flecha}</span></div>`);

// ---------- 3 · Se adapta ----------
const TARJETAS = [
  ['Cada ejercicio, revisado', 'Con PilatesBio Studio, la herramienta que hemos creado en el estudio, cada clase pasa por las reglas de 43 lesiones y situaciones: lo que no te conviene se cambia por otra versión.'],
  ['Semáforo de dolor', 'Nos dices de 0 a 10 cómo lo notas y cómo estás a las 24 h. Con eso decidimos si subir, mantener o bajar el peso.'],
  ['Tu monitor, al lado', 'Máximo 5 por clase en máquina, para corregirte en cada repetición.'],
];
const adapta = pagina(1080, 1350, `
.cab { position: absolute; left: 64px; right: 64px; top: 150px; }
h1 { font-size: 76px; margin-top: 18px; }
.lista { position: absolute; left: 64px; right: 64px; top: 360px; display: flex; flex-direction: column; gap: 26px; }
.tarjeta { display: flex; gap: 32px; background: ${C.card}; border: 1px solid ${C.borde}; border-radius: 28px; padding: 36px 36px; }
.num { flex: none; width: 84px; height: 84px; border-radius: 50%; background: ${C.cobalt}; display: grid; place-items: center; font: 700 38px Sora; }
.t { font: 600 40px Sora; letter-spacing: -.02em; }
.d { font: 400 31px/1.35 Inter; color: ${C.gris}; margin-top: 10px; }
`, `<div class="marca">ESTUDIO PILATES BARAKALDO</div>
<div class="cab"><div class="kicker">¿Tienes una lesión?</div><h1>El reto se adapta a ti</h1></div>
<div class="lista">${TARJETAS.map(([t, d], i) => `<div class="tarjeta"><div class="num">${i + 1}</div><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`).join('')}</div>
<div class="pie"><span>Sin adivinar: adaptamos, medimos y progresamos.</span><span class="desliza">${flecha}</span></div>`);

// ---------- 4 · Comprobación ----------
const progreso = pagina(1080, 1350, `
.cab { position: absolute; left: 64px; right: 64px; top: 150px; }
h1 { font-size: 76px; margin-top: 18px; }
.sub { position: absolute; left: 64px; right: 64px; top: 410px; color: ${C.gris}; font-size: 35px; }
.etiqueta { position: absolute; left: 64px; top: 660px; font: 600 22px Inter; letter-spacing: .16em; text-transform: uppercase; color: ${C.gris2}; }
.comp { position: absolute; left: 64px; right: 64px; top: 710px; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.caja { background: ${C.card}; border: 1px solid ${C.borde}; border-radius: 28px; padding: 34px 36px; }
.caja.siete { background: ${C.cobalt}; border-color: transparent; }
.clase { font: 600 24px Inter; letter-spacing: .16em; text-transform: uppercase; color: ${C.indigo}; }
.siete .clase { color: rgba(255,255,255,.85); }
.dato { font: 700 64px Sora; letter-spacing: -.03em; margin-top: 16px; }
.uni { font: 400 30px Inter; color: ${C.gris}; margin-top: 6px; }
.siete .uni { color: rgba(255,255,255,.88); }
.nota { position: absolute; left: 64px; right: 64px; top: 990px; font: 400 29px/1.4 Inter; color: ${C.gris}; }
`, `<div class="marca">ESTUDIO PILATES BARAKALDO</div>
<div class="cab"><div class="kicker">Clase 7</div><h1>Comprueba lo que has avanzado</h1></div>
<p class="sub">En la séptima clase repites los ejercicios de la segunda. Anotamos peso y repeticiones en las dos: la comparación es tuya.</p>
<div class="etiqueta">Ejemplo de anotación</div>
<div class="comp"><div class="caja"><div class="clase">Clase 2</div><div class="dato">1 kg</div><div class="uni">12 repeticiones</div></div>
<div class="caja siete"><div class="clase">Clase 7</div><div class="dato">1,5 kg</div><div class="uni">12 repeticiones</div></div></div>
<p class="nota">El peso sube solo cuando la técnica sale limpia y el dolor queda dentro de tu límite.</p>
<div class="pie"><span>Más peso o más repeticiones, con la misma técnica.</span><span class="desliza">${flecha}</span></div>`);

// ---------- 5 · Apúntate ----------
const contacto = `<div class="contacto">
  <div class="linea"><svg viewBox="0 0 24 24">${icono.whatsapp}</svg><span>WhatsApp <b>652 779 922</b></span></div>
  <div class="linea"><svg viewBox="0 0 24 24">${icono.mapa}</svg><span>C/ Francisco Goya 14, Barakaldo</span></div>
  <div class="linea"><svg viewBox="0 0 24 24">${icono.web}</svg><span>estudiopilatesbarakaldo.es</span></div></div>`;
const cssContacto = `
.contacto { position: absolute; left: 64px; right: 64px; bottom: 64px; background: ${C.navy}; border-radius: 30px; padding: 40px 44px; display: flex; flex-direction: column; gap: 26px; }
.linea { display: flex; align-items: center; gap: 26px; font: 400 36px Inter; }
.linea b { font-weight: 600; }
.linea svg { width: 40px; height: 40px; stroke: ${C.indigo}; flex: none; }`;
const cta = pagina(1080, 1350, `
body { background: ${C.cobalt}; }
.marca { color: rgba(255,255,255,.9); }
.bloque { position: absolute; left: 64px; right: 64px; top: 230px; }
h1 { font-size: 104px; }
.sub { margin-top: 30px; font-size: 40px; }
.chips { margin-top: 28px; font: 400 30px Inter; color: rgba(255,255,255,.85); }
${cssContacto}`, `<div class="marca">ESTUDIO PILATES BARAKALDO</div>
<div class="bloque"><h1>Apúntate<br>al reto</h1><p class="sub">Empieza ${INICIO}.<br>7 clases, 2 por semana.</p>
<p class="chips">Plazas limitadas · Grupos reducidos · Pesas ligeras</p></div>${contacto}`);

// ---------- Story 9:16 ----------
const story = pagina(1080, 1920, `
.foto { position: absolute; inset: 0 0 auto 0; height: 1152px; background: url(${FOTO}) center 40% / cover; }
.fundido { position: absolute; left: 0; right: 0; top: 660px; height: 494px; background: linear-gradient(to bottom, rgba(15,23,42,0), rgba(15,23,42,.65) 55%, ${C.navy}); }
.velo { position: absolute; left: 0; right: 0; top: 0; height: 420px; background: linear-gradient(to bottom, rgba(15,23,42,.6), rgba(15,23,42,0)); }
.marca { top: 250px; }
.bloque { position: absolute; left: 64px; right: 64px; top: 1010px; }
h1 { font-size: 108px; margin: 20px 0 26px; }
.boton { position: absolute; left: 64px; right: 64px; top: 1560px; background: ${C.cobalt}; border-radius: 999px; padding: 34px 40px; font: 600 38px Inter; text-align: center; }
.boton small { display: block; font: 400 28px Inter; color: rgba(255,255,255,.85); margin-top: 6px; }
`, `<div class="foto"></div><div class="fundido"></div><div class="velo"></div><div class="marca blanca">ESTUDIO PILATES BARAKALDO</div>
<div class="bloque"><div class="kicker">Reto Sculpt · Enero</div><h1>7 clases de Pilates con pesas</h1>
<p class="sub">Empieza ${INICIO}. Plazas limitadas.</p></div>
<div class="boton">Escríbenos por WhatsApp<small>652 779 922 · C/ Francisco Goya 14, Barakaldo</small></div>`);

const PIEZAS = [
  ['reto-sculpt-1-portada', portada, 1080, 1350], ['reto-sculpt-2-pasos', pasos, 1080, 1350], ['reto-sculpt-3-se-adapta', adapta, 1080, 1350],
  ['reto-sculpt-4-comprobacion', progreso, 1080, 1350], ['reto-sculpt-5-apuntate', cta, 1080, 1350], ['reto-sculpt-story', story, 1080, 1920],
];

(async () => {
  fs.mkdirSync(HTML, { recursive: true });
  const b = await chromium.launch();
  for (const [nombre, html, w, h] of PIEZAS) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const f = path.join(HTML, nombre + '.html');
    fs.writeFileSync(f, html);
    await p.goto('file://' + f);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, nombre + '.jpg'), type: 'jpeg', quality: 90 });
    await p.close();
  }
  await b.close();
  console.log('piezas:', PIEZAS.length);
})();
