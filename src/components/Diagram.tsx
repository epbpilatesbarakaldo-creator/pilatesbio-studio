import React from 'react';

const R = Math.PI / 180;
const INK = '#0f172a', MUTE = '#94a3b8', FRAME = '#cbd5e1', CARRO = '#e2e8f0', ROJO = '#e5484d';
type P = [number, number];
const ln = (a: P, b: P, c: string, w = 3, extra: any = {}) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" {...extra} />;

function Muelles({ desde, hasta, colores }: { desde: number; hasta: number; colores: string[] }) {
  if (!colores.length) return <text x={(desde + hasta) / 2} y={292} textAnchor="middle" fontSize="12" fill={MUTE}>sin muelles</text>;
  return <g>{colores.map((c, i) => {
    const y = 270 + i * 6, n = 14, w = (hasta - desde) / n;
    const d = Array.from({ length: n + 1 }, (_, k) => `${k ? 'L' : 'M'}${desde + k * w} ${y + (k % 2 ? -2.5 : 2.5)}`).join('');
    return <path key={i} d={d} fill="none" stroke={c} strokeWidth="2.5" />;
  })}</g>;
}

function Flecha({ a, b, color, w }: { a: P; b: P; color: string; w: number }) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 8 + w * 1.6;
  const p1: P = [b[0] - h * Math.cos(ang - 0.45), b[1] - h * Math.sin(ang - 0.45)];
  const p2: P = [b[0] - h * Math.cos(ang + 0.45), b[1] - h * Math.sin(ang + 0.45)];
  const c: P = [b[0] - h * 0.8 * Math.cos(ang), b[1] - h * 0.8 * Math.sin(ang)];
  return <g>{ln(a, c, color, w)}<path d={`M${b[0]} ${b[1]}L${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}Z`} fill={color} /></g>;
}

const Nodo = ({ p, c = INK }: { p: P; c?: string }) => <circle cx={p[0]} cy={p[1]} r="6" fill="white" stroke={c} strokeWidth="2.5" />;
const Cabeza = ({ p }: { p: P }) => <circle cx={p[0]} cy={p[1]} r="15" fill="white" stroke={INK} strokeWidth="3" />;

function Reformer({ carroX, carroW, colores }: { carroX: number; carroW: number; colores: string[] }) {
  return <g>
    <rect x="20" y="250" width="560" height="14" rx="5" fill={FRAME} />
    {ln([30, 264], [30, 300], FRAME, 6)}{ln([570, 264], [570, 300], FRAME, 6)}
    <rect x={carroX} y="232" width={carroW} height="18" rx="5" fill={CARRO} stroke={FRAME} />
    {ln([548, 250], [548, 268], MUTE, 4)}
    <Muelles desde={carroX + carroW} hasta={548} colores={colores} />
    {ln([520, 250], [520, 150], MUTE, 5)}{ln([506, 150], [534, 150], MUTE, 7)}
  </g>;
}

export default function Diagram({ geom, colores, color, grosor }: { geom: any; colores: string[]; color: string; grosor: number }) {
  let body: React.ReactNode = null, leyenda = '';
  if (geom.tipo === 'footwork') {
    const s = 330 / (geom.Lt + geom.Ls), Dp = geom.D * s;
    const foot: P = [520, 150], hipY = 222, dx = Math.sqrt(Math.max(1, Dp ** 2 - (hipY - foot[1]) ** 2));
    const hip: P = [foot[0] - dx, hipY];
    const u: P = [(foot[0] - hip[0]) / Dp, (foot[1] - hip[1]) / Dp], nrm: P = [u[1], -u[0]];
    const ax = (geom.Lt ** 2 - geom.Ls ** 2 + geom.D ** 2) / (2 * geom.D) * s;
    const ay = Math.sqrt(Math.max(0, (geom.Lt * s) ** 2 - ax ** 2));
    const base: P = [hip[0] + ax * u[0], hip[1] + ax * u[1]];
    const knee: P = [base[0] + ay * nrm[0], base[1] + ay * nrm[1]];
    const carroX = Math.max(30, hip[0] - 230);
    body = <g>
      <Reformer carroX={carroX} carroW={hip[0] - carroX + 20} colores={colores} />
      {ln([carroX + 30, 222], hip, INK, 13)}<Cabeza p={[carroX + 14, 214]} />
      {ln(hip, foot, color, 1.5, { strokeDasharray: '6 5' })}
      <Flecha a={foot} b={[foot[0] - u[0] * Dp * 0.38, foot[1] - u[1] * Dp * 0.38]} color={color} w={grosor} />
      {ln(hip, knee, INK, 9)}{ln(knee, foot, INK, 9)}
      {ay > 2 && ln(knee, base, ROJO, 2.5)}
      {ay > 2 && <text x={(knee[0] + base[0]) / 2 + 8} y={(knee[1] + base[1]) / 2} fontSize="14" fill={ROJO}>d</text>}
      <Nodo p={hip} /><Nodo p={knee} c={ROJO} /><Nodo p={foot} />
    </g>;
    leyenda = 'Línea de fuerza pie–cadera y brazo de palanca d';
  } else if (geom.tipo === 'piernas') {
    const s = 210 / (geom.Lt + geom.Ls), hip: P = [270, 240];
    const knee: P = [hip[0] + geom.Lt * s * Math.cos(geom.cad * R), hip[1] - geom.Lt * s * Math.sin(geom.cad * R)];
    const sd = (geom.cad - geom.rod) * R, foot: P = [knee[0] + geom.Ls * s * Math.cos(sd), knee[1] - geom.Ls * s * Math.sin(sd)];
    const com: P = [(hip[0] * 0.6 + knee[0] * 1.2 + foot[0] * 0.5) / 2.3, (hip[1] * 0.6 + knee[1] * 1.2 + foot[1] * 0.5) / 2.3];
    body = <g>
      <rect x="20" y="252" width="560" height="10" rx="4" fill={FRAME} />
      {ln([80, 238], hip, INK, 14)}<Cabeza p={[60, 232]} />
      {geom.straps && <g><circle cx="560" cy="40" r="7" fill="none" stroke={MUTE} strokeWidth="3" /><Flecha a={foot} b={[foot[0] + (560 - foot[0]) * 0.45, foot[1] + (40 - foot[1]) * 0.45]} color={color} w={grosor} />{ln(foot, [560, 40], MUTE, 1.5, { strokeDasharray: '5 4' })}<Muelles desde={430} hasta={560} colores={colores} /></g>}
      {geom.n === 0 ? <g>{ln(hip, [hip[0] + 90, hip[1] - 70], INK, 10)}{ln([hip[0] + 90, hip[1] - 70], [hip[0] + 150, 246], INK, 9)}</g> : <g>{ln(hip, knee, INK, 10)}{ln(knee, foot, INK, 9)}</g>}
      {geom.n === 1 && <g>{ln(hip, [hip[0] + 90, hip[1] - 70], MUTE, 8)}{ln([hip[0] + 90, hip[1] - 70], [hip[0] + 150, 246], MUTE, 7)}</g>}
      {geom.n !== 0 && <circle cx={com[0]} cy={com[1]} r="7" fill="#1f47d6" />}
      {geom.n !== 0 && <Flecha a={com} b={[com[0], com[1] + 55]} color="#1f47d6" w={3} />}
      {geom.n !== 0 && ln([hip[0], 272], [com[0], 272], ROJO, 2.5)}
      <Nodo p={hip} c={ROJO} />{geom.n !== 0 && <Nodo p={knee} />}
    </g>;
    leyenda = geom.n === 0 ? 'Pies apoyados: el suelo sostiene el peso de las piernas' : geom.straps ? 'Tensión de las correas y peso de las piernas (azul)' : 'Peso de las piernas (azul) y brazo horizontal (rojo)';
  } else if (geom.tipo === 'tronco') {
    const hip: P = [330, 240], sh: P = [hip[0] - 170 * Math.cos(geom.ang * R), hip[1] - 170 * Math.sin(geom.ang * R)];
    const com: P = [hip[0] - 95 * Math.cos(geom.ang * R), hip[1] - 95 * Math.sin(geom.ang * R)];
    body = <g>
      <rect x="20" y="252" width="560" height="10" rx="4" fill={FRAME} />
      {ln(hip, [560, 244], INK, 10)}{ln(hip, sh, INK, 14)}
      <Cabeza p={[sh[0] - 22 * Math.cos(geom.ang * R), sh[1] - 22 * Math.sin(geom.ang * R)]} />
      {ln(sh, [sh[0] + 90 * Math.cos((geom.ang - 30) * R), sh[1] - 90 * Math.sin((geom.ang - 30) * R) * -0.2], MUTE, 6)}
      <circle cx={com[0]} cy={com[1]} r="7" fill="#1f47d6" /><Flecha a={com} b={[com[0], com[1] + 55]} color={color} w={grosor} />
      {ln([com[0], 274], [hip[0], 274], ROJO, 2.5)}<Nodo p={hip} c={ROJO} />
    </g>;
    leyenda = 'Peso del tronco y brazo horizontal respecto a L5-S1';
  } else if (geom.tipo === 'plancha') {
    const off = geom.desp * 3, hands: P = [520, 150], feetX = 520 - 300 - off;
    const sh: P = [520, 108], feet: P = [feetX, 210];
    body = <g>
      {geom.suelo ? <rect x="20" y="232" width="560" height="10" rx="4" fill={FRAME} /> : <Reformer carroX={feetX - 30} carroW={120} colores={colores} />}
      {geom.rodillas ? <g>{ln(sh, [feetX + 110, 222], INK, 13)}{ln([feetX + 110, 222], [feetX + 10, 224], INK, 9)}<Nodo p={[feetX + 110, 222]} /></g>
        : <g>{ln(feet, [feetX, 232], MUTE, 8)}{ln(sh, feet, INK, 13)}</g>}
      {geom.suelo ? ln(sh, [520, 232], INK, 8) : ln(sh, hands, INK, 8)}<Cabeza p={[548, 96]} />
      {!geom.suelo && <Flecha a={[feetX + 40, 241]} b={[feetX + 40 + 90, 241]} color={color} w={grosor} />}
      <Flecha a={[hands[0] - 40, hands[1] - 30]} b={[hands[0] - 40, hands[1] + 20]} color="#1f47d6" w={3} />
      <Nodo p={sh} c={ROJO} />
    </g>;
    leyenda = geom.suelo ? (geom.rodillas ? 'Rodillas apoyadas: menos peso en las manos (azul)' : 'Plancha en el suelo: peso en las manos (azul)') : geom.rodillas ? 'Rodillas en el carro: menos peso en las manos (azul)' : 'Muelles tirando del carro (color de carga) y apoyo en manos (azul)';
  } else if (geom.tipo === 'straps') {
    const sh: P = [300, 176], L = 72, a = (180 - geom.hom) * R;
    const hand: P = [sh[0] - L * Math.cos(a), sh[1] + L * Math.sin(a)];
    body = <g>
      <Reformer carroX={230} carroW={250} colores={colores} />
      <rect x="318" y="192" width="200" height="40" rx="6" fill="#f1f5f9" stroke={FRAME} />
      {ln([300, 178], [470, 182], INK, 14)}{ln([470, 182], [560, 190], INK, 9)}<Cabeza p={[272, 170]} />
      <circle cx="40" cy="120" r="7" fill="none" stroke={MUTE} strokeWidth="3" />
      {ln(hand, [40, 120], MUTE, 1.5, { strokeDasharray: '5 4' })}
      <Flecha a={hand} b={[hand[0] + (40 - hand[0]) * 0.5, hand[1] + (120 - hand[1]) * 0.5]} color={color} w={grosor} />
      {ln(sh, hand, INK, 8)}<Nodo p={sh} c={ROJO} />
    </g>;
    leyenda = 'Tensión de la correa respecto al hombro';
  } else if (geom.tipo === 'silla' || geom.tipo === 'subida') {
    const hinge: P = [232, 280], anc = geom.anc ?? 0.18, tilt = geom.tipo === 'subida' ? -8 : 14;
    const pedEnd: P = [hinge[0] - 150, hinge[1] - 150 * Math.sin(tilt * R)];
    const ancP: P = [hinge[0] - anc * 450, hinge[1] - anc * 450 * Math.sin(tilt * R)];
    let fig: React.ReactNode = null;
    if (geom.tipo === 'silla' && geom.pose === 'pumping') {
      const hip: P = [300, 150], knee: P = [230, 165];
      fig = <g>{ln(hip, [300, 50], INK, 14)}<Cabeza p={[300, 32]} />{ln(hip, knee, INK, 10)}{ln(knee, [pedEnd[0] + 40, pedEnd[1] - 10], INK, 9)}<Nodo p={knee} c={ROJO} /></g>;
    } else if (geom.tipo === 'silla' && geom.pose === 'triceps') {
      const hip: P = [330, 150], sh: P = [330, 62], elbow: P = [262, 92];
      fig = <g>{ln(hip, sh, INK, 14)}<Cabeza p={[336, 42]} />{ln(hip, [420, 160], INK, 10)}{ln([420, 160], [430, 286], INK, 9)}
        {ln(sh, elbow, INK, 7)}{ln(elbow, [pedEnd[0] + 40, pedEnd[1] - 10], INK, 7)}<Nodo p={elbow} c={ROJO} /></g>;
    } else if (geom.tipo === 'silla') {
      fig = <g>{ln([330, 160], [470, 170], INK, 9)}{ln([330, 160], [230, 140], INK, 14)}<Cabeza p={[206, 132]} />{ln([240, 144], [pedEnd[0] + 30, pedEnd[1] - 8], INK, 7)}</g>;
    } else {
      const s = 105 / (geom.Lt + geom.Ls), ank: P = [330, 160], tau = 0.45 * geom.flex * R, th = geom.flex * R - tau;
      const knee: P = [ank[0] + geom.Ls * s * Math.sin(tau), ank[1] - geom.Ls * s * Math.cos(tau)];
      const hip: P = [knee[0] - geom.Lt * s * Math.sin(th), knee[1] - geom.Lt * s * Math.cos(th)];
      fig = <g>{ln(ank, knee, INK, 9)}{ln(knee, hip, INK, 10)}{ln(hip, [hip[0] + 8, hip[1] - 62], INK, 13)}<Cabeza p={[hip[0] + 10, hip[1] - 80]} />{ln(hip, [pedEnd[0] + 35, pedEnd[1] - 8], MUTE, 8)}<Nodo p={knee} c={ROJO} /></g>;
    }
    body = <g>
      <rect x="230" y="160" width="180" height="125" rx="8" fill="#f1f5f9" stroke={FRAME} strokeWidth="2" />
      {ln([20, 290], [580, 290], FRAME, 4)}
      {ln(hinge, pedEnd, MUTE, 8)}<Nodo p={hinge} c={MUTE} />
      {ln(ancP, [ancP[0], 288], colores[0] || MUTE, 3, { strokeDasharray: '3 3' })}
      <Flecha a={[pedEnd[0] + 18, pedEnd[1] + (geom.tipo === 'silla' && geom.pose !== 'pumping' ? 50 : 55)]} b={[pedEnd[0] + 18, pedEnd[1] + 8]} color={color} w={grosor} />
      {fig}
    </g>;
    leyenda = geom.tipo === 'subida' ? 'El pedal asiste empujando el pie de atrás hacia arriba' : 'El muelle actúa sobre el pedal como una palanca';
  }
  return (
    <figure className="m-0">
      <svg viewBox="0 0 600 310" className="h-auto w-full" role="img" aria-label={leyenda}>{body}</svg>
      <figcaption className="text-center text-xs text-slate-500">{leyenda}</figcaption>
    </figure>
  );
}
