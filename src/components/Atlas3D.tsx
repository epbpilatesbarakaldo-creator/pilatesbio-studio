import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Capa } from '../data/anatomy';
import { CADENAS } from '../data/cadenas';

export interface Fase { lab: string; p: number; angulo?: number }
interface Props {
  capas: Record<Capa, boolean>; sel: string | null; onSelect: (id: string) => void;
  vista: { id: string; n: number }; lab: string | null; modo: number; play: boolean; onFase: (f: Fase) => void; cadena?: string | null;
}

type V = [number, number, number];
const COL = { hueso: 0xe9e1cf, sup: 0xc65a4f, prof: 0x9c3d55, disco: 0x8fb3d9, neutro: 0xd6d3cc, sel: 0x2f5bea };
const CAMARAS: Record<string, { p: V; t: V }> = {
  anterior: { p: [0, 1.1, 2.4], t: [0, 1, 0] }, posterior: { p: [0, 1.1, -2.4], t: [0, 1, 0] }, lateral: { p: [2.4, 1.1, 0], t: [0, 1, 0] },
  lumbopelvico: { p: [0.65, 1.1, -0.95], t: [0, 0.98, 0] }, escapular: { p: [0.55, 1.55, -0.95], t: [0.08, 1.35, -0.08] },
  rodilla: { p: [0.45, 0.62, 0.95], t: [0.1, 0.5, 0.03] },
  lab_pelvis: { p: [1.15, 1.0, 0.1], t: [0, 0.95, 0] }, lab_disco: { p: [3.55, 1.25, 0.75], t: [3, 1, 0] },
  lab_hombro: { p: [0.55, 1.35, 1.25], t: [0.15, 1.25, 0] }, lab_rodilla: { p: [0.3, 0.8, 1.55], t: [0.05, 0.5, 0] },
};
const LAB_MUSCULOS: Record<string, string[]> = {
  pelvis: ['psoas', 'cuadrado_lumbar', 'gluteo_mayor', 'transverso', 'recto_abdominal'],
  hombro: ['serrato', 'supraespinoso', 'trapecio_inferior'],
  rodilla: ['gluteo_medio', 'vasto_medial', 'recto_femoral'],
  disco: [],
};

export default function Atlas3D(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<any>(null);
  const live = useRef(props);
  live.current = props;

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 50);
    camera.position.set(0, 1.1, 2.4);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1, 0); controls.enableDamping = true; controls.minDistance = 0.25; controls.maxDistance = 5;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(1.5, 3, 2); scene.add(sun);
    const back = new THREE.DirectionalLight(0xffffff, 0.7); back.position.set(-1.5, 2, -2); scene.add(back);
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    suelo.rotation.x = -Math.PI / 2; scene.add(suelo);

    const porId = new Map<string, THREE.Mesh[]>();
    const todos: THREE.Mesh[] = [];
    const mat = (color: number, extra: any = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.02, ...extra });
    const reg = (mesh: THREE.Mesh, id: string, capa: Capa | '') => {
      mesh.userData = { id, capa };
      todos.push(mesh);
      if (id) porId.set(id, [...(porId.get(id) || []), mesh]);
      return mesh;
    };
    const colorCapa = (capa: Capa | '') => (capa === 'osea' ? COL.hueso : capa === 'superficial' ? COL.sup : capa === 'profunda' ? COL.prof : COL.neutro);
    const v = (a: V) => new THREE.Vector3(...a);
    const capsula = (parent: THREE.Object3D, a: V, b: V, r: number, id: string, capa: Capa | '', sx = 1, sz = 1, origen?: V) => {
      const A = v(a), B = v(b), o = origen ? v(origen) : new THREE.Vector3();
      const len = A.distanceTo(B);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14), mat(colorCapa(capa)));
      m.position.copy(A.clone().add(B).multiplyScalar(0.5).sub(o));
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      m.scale.set(sx, 1, sz);
      parent.add(m);
      return reg(m, id, capa);
    };
    const elipse = (parent: THREE.Object3D, p: V, s: V, id: string, capa: Capa | '', rot: V = [0, 0, 0], origen?: V, geo?: THREE.BufferGeometry, color?: number) => {
      const m = new THREE.Mesh(geo || new THREE.SphereGeometry(1, 24, 16), mat(color ?? colorCapa(capa), geo ? { side: THREE.DoubleSide } : {}));
      const o = origen || [0, 0, 0];
      m.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); m.scale.set(...s); m.rotation.set(...rot);
      parent.add(m);
      return reg(m, id, capa);
    };
    const caja = (parent: THREE.Object3D, p: V, s: V, id: string, capa: Capa | '', color?: number, rot: V = [0, 0, 0]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), mat(color ?? colorCapa(capa)));
      m.position.set(...p); m.rotation.set(...rot); parent.add(m); return reg(m, id, capa);
    };

    const cuerpo = new THREE.Group(); scene.add(cuerpo);
    // ---------- cabeza, cuello y columna ----------
    elipse(cuerpo, [0, 1.63, 0], [0.085, 0.105, 0.095], '', 'osea');
    capsula(cuerpo, [0, 1.47, -0.03], [0, 1.54, -0.02], 0.026, 'columna_cervical', 'osea');
    capsula(cuerpo, [0, 1.47, 0.0], [0, 1.54, 0.005], 0.014, 'flexores_cervicales', 'profunda', 1.4, 0.6);
    for (let i = 0; i < 12; i++) caja(cuerpo, [0, 1.46 - i * 0.027, -0.075 - 0.01 * Math.sin((Math.PI * i) / 11)], [0.04, 0.02, 0.035], 'caja_toracica', 'osea');
    for (let i = 0; i < 5; i++) {
      const y = 1.12 - i * 0.034, z = -0.05 + 0.012 * Math.sin((Math.PI * i) / 4);
      caja(cuerpo, [0, y, z], [0.06, 0.024, 0.048], 'columna_lumbar', 'osea');
      caja(cuerpo, [0, y, z - 0.04], [0.012, 0.018, 0.035], 'columna_lumbar', 'osea');
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 18), mat(COL.disco));
      d.position.set(0, y - 0.017, z); cuerpo.add(d); reg(d, 'columna_lumbar', 'osea');
    }
    // ---------- caja torácica ----------
    for (let i = 0; i < 10; i++) {
      const r = 0.1 + 0.045 * Math.sin((Math.PI * (i + 1.5)) / 11);
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0065, 6, 40, Math.PI * 1.75), mat(COL.hueso));
      t.rotation.set(Math.PI / 2, 0, Math.PI / 2 + Math.PI * 0.125); t.scale.set(1, 0.72, 1);
      t.position.set(0, 1.43 - i * 0.028, -0.005); cuerpo.add(t); reg(t, 'caja_toracica', 'osea');
    }
    caja(cuerpo, [0, 1.33, 0.1], [0.03, 0.17, 0.012], 'caja_toracica', 'osea');

    // ---------- pelvis (grupo animable) ----------
    const PIV_P: V = [0, 0.9, 0];
    const pelvis = new THREE.Group(); pelvis.position.set(...PIV_P); cuerpo.add(pelvis);
    for (const s of [-1, 1]) {
      elipse(pelvis, [s * 0.1, 0.97, -0.015], [0.085, 0.1, 0.028], 'pelvis_si', 'osea', [0, s * 0.55, s * -0.25], PIV_P);
      elipse(pelvis, [s * 0.05, 0.86, 0.05], [0.04, 0.03, 0.02], 'pelvis_si', 'osea', [0, s * 0.4, 0], PIV_P);
      elipse(pelvis, [s * 0.09, 0.88, -0.1], [0.085, 0.1, 0.06], 'gluteo_mayor', 'superficial', [0, 0, 0], PIV_P);
      elipse(pelvis, [s * 0.14, 0.97, -0.04], [0.045, 0.065, 0.07], 'gluteo_medio', 'superficial', [0, 0, s * 0.2], PIV_P);
      elipse(pelvis, [s * 0.13, 0.94, -0.01], [0.032, 0.045, 0.05], 'gluteo_menor', 'profunda', [0, 0, s * 0.2], PIV_P);
      capsula(pelvis, [s * 0.035, 0.9, -0.08], [s * 0.13, 0.875, -0.04], 0.013, 'piramidal', 'profunda', 1, 1, PIV_P);
    }
    caja(pelvis, [0, 0.03, -0.08], [0.07, 0.09, 0.035], 'pelvis_si', 'osea', undefined, [0.35, 0, 0]);
    elipse(pelvis, [0, 0.905, 0], [0.075, 0.04, 0.065], 'suelo_pelvico', 'profunda', [Math.PI, 0, 0], PIV_P,
      new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2));

    // ---------- tronco: músculos ----------
    for (const s of [-1, 1]) {
      capsula(cuerpo, [s * 0.035, 0.92, 0.105], [s * 0.035, 1.3, 0.11], 0.032, 'recto_abdominal', 'superficial', 1, 0.35);
      elipse(cuerpo, [s * 0.115, 1.06, 0.055], [0.045, 0.12, 0.075], 'oblicuos', 'superficial', [0, 0, s * 0.25]);
      elipse(cuerpo, [s * 0.11, 1.2, -0.105], [0.075, 0.16, 0.028], 'dorsal_ancho', 'superficial', [0, 0, s * 0.25]);
      elipse(cuerpo, [s * 0.05, 1.27, -0.125], [0.045, 0.12, 0.012], 'trapecio_inferior', 'superficial', [0, 0, -s * 0.35]);
      for (let k = 0; k < 4; k++) elipse(cuerpo, [s * (0.152 - k * 0.004), 1.38 - k * 0.04, 0.02 - k * 0.005], [0.018, 0.022, 0.04], 'serrato', 'superficial', [0, s * 0.4, 0]);
      capsula(cuerpo, [s * 0.025, 1.13, -0.085], [s * 0.028, 0.93, -0.09], 0.011, 'multifidos', 'profunda');
      capsula(cuerpo, [s * 0.03, 1.1, -0.03], [s * 0.08, 0.82, 0.035], 0.021, 'psoas', 'profunda');
      elipse(cuerpo, [s * 0.055, 1.06, -0.06], [0.022, 0.07, 0.014], 'cuadrado_lumbar', 'profunda');
    }
    const banda = elipse(cuerpo, [0, 1.03, 0.005], [1, 1, 0.75], 'transverso', 'profunda', [0, 0, 0], undefined,
      new THREE.CylinderGeometry(0.14, 0.125, 0.2, 32, 1, true));
    (banda.material as THREE.MeshStandardMaterial).transparent = true; (banda.material as THREE.MeshStandardMaterial).opacity = 0.75;
    elipse(cuerpo, [0, 1.16, 0], [0.135, 0.07, 0.1], 'diafragma', 'profunda', [0, 0, 0], undefined,
      new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2));

    // ---------- brazos y escápulas ----------
    const ARM_R: V = [0.2, 1.41, -0.02], SCAP_R: V = [0.1, 1.36, -0.12];
    let armR!: THREE.Group, scapR!: THREE.Group;
    for (const s of [-1, 1]) {
      const sh: V = [s * 0.2, 1.41, -0.02], sc: V = [s * 0.1, 1.36, -0.12];
      const scap = new THREE.Group(); scap.position.set(...sc); cuerpo.add(scap);
      const tri = elipse(scap, [0, 0, 0], [0.065, 0.075, 0.012], 'escapula_gh', 'osea', [0, 0, Math.PI], [0, 0, 0], new THREE.ConeGeometry(1, 1.6, 3));
      tri.rotation.set(Math.PI / 2, 0, s * 0.15); tri.scale.set(0.07, 0.012, 0.08);
      capsula(scap, [sc[0] - s * 0.05, 1.42, -0.11], [s * 0.18, 1.44, -0.04], 0.013, 'supraespinoso', 'profunda', 1, 1, sc);
      elipse(scap, [s * 0.11, 1.34, -0.135], [0.048, 0.045, 0.012], 'infraespinoso', 'profunda', [0, 0, 0], sc);
      capsula(cuerpo, [s * 0.02, 1.46, 0.06], [s * 0.18, 1.45, 0], 0.008, 'escapula_gh', 'osea');
      const arm = new THREE.Group(); arm.position.set(...sh); cuerpo.add(arm);
      elipse(arm, sh, [0.026, 0.026, 0.026], 'escapula_gh', 'osea', [0, 0, 0], sh);
      capsula(arm, sh, [s * 0.225, 1.13, -0.03], 0.018, 'escapula_gh', 'osea', 1, 1, sh);
      capsula(arm, [s * 0.225, 1.13, -0.03], [s * 0.245, 0.88, 0.02], 0.014, '', 'osea', 1, 1, sh);
      elipse(arm, [s * 0.215, 1.33, -0.02], [0.04, 0.09, 0.045], '', '', [0, 0, 0], sh, undefined, 0xd9c6be);
      if (s === 1) { armR = arm; scapR = scap; }
    }

    // ---------- piernas ----------
    let musloR!: THREE.Group, piernaR!: THREE.Group;
    for (const s of [-1, 1]) {
      const hip: V = [s * 0.09, 0.88, 0], knee: V = [s * 0.1, 0.47, 0.02];
      const muslo = new THREE.Group(); muslo.position.set(...hip); cuerpo.add(muslo);
      elipse(muslo, hip, [0.027, 0.027, 0.027], 'femur_cadera', 'osea', [0, 0, 0], hip);
      capsula(muslo, [s * 0.11, 0.85, 0], knee, 0.019, 'femur_cadera', 'osea', 1, 1, hip);
      elipse(muslo, [s * 0.1, 0.48, 0.065], [0.025, 0.03, 0.012], 'femoropatelar', 'osea', [0, 0, 0], hip);
      capsula(muslo, [s * 0.11, 0.82, 0.065], [s * 0.1, 0.54, 0.07], 0.034, 'recto_femoral', 'superficial', 1, 1, hip);
      elipse(muslo, [s * 0.07, 0.56, 0.045], [0.033, 0.06, 0.035], 'vasto_medial', 'superficial', [0, 0, 0], hip);
      capsula(muslo, [s * 0.1, 0.82, -0.06], [s * 0.1, 0.53, -0.045], 0.034, 'isquiosurales', 'superficial', 1, 1, hip);
      const pierna = new THREE.Group(); pierna.position.set(knee[0] - hip[0], knee[1] - hip[1], knee[2] - hip[2]); muslo.add(pierna);
      capsula(pierna, knee, [s * 0.1, 0.08, 0], 0.017, '', 'osea', 1, 1, knee);
      elipse(pierna, [s * 0.1, 0.32, -0.04], [0.04, 0.1, 0.04], 'triceps_sural', 'superficial', [0, 0, 0], knee);
      caja(pierna, [0, 0.05 - 0.47, 0.04 - 0.02], [0.06, 0.035, 0.18], 'tobillo_pie', 'osea');
      if (s === 1) { musloR = muslo; piernaR = pierna; }
    }

    // ---------- cadenas miofasciales ----------
    const cadenas = new Map<string, THREE.Group>();
    for (const c of CADENAS) {
      const grp = new THREE.Group(); grp.visible = false; grp.renderOrder = 10;
      const mt = new THREE.MeshBasicMaterial({ color: c.color, depthTest: false, transparent: true, opacity: 0.95 });
      for (const cam of c.caminos) {
        const curva = new THREE.CatmullRomCurve3(cam.map((p) => new THREE.Vector3(...p)));
        const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 90, 0.0075, 8, false), mt); tubo.renderOrder = 10; grp.add(tubo);
        for (const p of [cam[0], cam[cam.length - 1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 8), mt); b.position.set(...p); b.renderOrder = 10; grp.add(b); }
      }
      cuerpo.add(grp); cadenas.set(c.id, grp);
    }

    // ---------- laboratorio de disco ----------
    const disco = new THREE.Group(); disco.position.set(3, 1, 0); scene.add(disco);
    const vInf = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.24), mat(COL.hueso)); vInf.position.y = -0.1; disco.add(vInf);
    const espInf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.16), mat(COL.hueso)); espInf.position.set(0, -0.1, -0.2); disco.add(espInf);
    const anillo = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 40), mat(COL.disco, { transparent: true, opacity: 0.55 })); disco.add(anillo);
    const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), mat(0xe5484d)); nucleo.scale.y = 0.6; disco.add(nucleo);
    const vSup = new THREE.Group(); vSup.position.set(0, 0.04, 0.12); disco.add(vSup);
    const vs = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.24), mat(COL.hueso)); vs.position.set(0, 0.06, -0.12); vSup.add(vs);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.16), mat(COL.hueso)); esp.position.set(0, 0.06, -0.32); vSup.add(esp);
    const carga = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0.45, 0.05), 0.25, 0xe5484d, 0.07, 0.05); disco.add(carga);

    // ---------- interacción ----------
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    let hover: string | null = null, down: [number, number] | null = null;
    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(todos.filter((m) => m.visible && m.userData.id), false)[0];
      return hit ? (hit.object.userData.id as string) : null;
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hover = pick(e); renderer.domElement.style.cursor = hover ? 'pointer' : 'grab'; } };
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const id = pick(e); if (id) live.current.onSelect(id); }
      down = null;
    };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    // ---------- cámara animada ----------
    let camDestino: { p: THREE.Vector3; t: THREE.Vector3 } | null = null;
    const irA = (k: string) => { const c = CAMARAS[k]; if (c) camDestino = { p: v(c.p), t: v(c.t) }; };

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, hgt = el.clientHeight; renderer.setSize(w, hgt); camera.aspect = w / Math.max(1, hgt); camera.updateProjectionMatrix();
    });
    ro.observe(el);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let t = 0, ultimaFase = 0, raf = 0;
    const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = clock.getDelta();
      const P = live.current;
      if (P.play && P.lab) t += dt * (reduce ? 0.25 : 1);
      const p = (1 - Math.cos(t * 1.4)) / 2;
      // estado base
      pelvis.rotation.x = 0; musloR.rotation.set(0, 0, 0); piernaR.rotation.set(0, 0, 0); armR.rotation.set(0, 0, 0); scapR.rotation.set(0, 0, 0);
      cuerpo.visible = P.lab !== 'disco'; disco.visible = P.lab === 'disco';
      const activos = P.lab ? LAB_MUSCULOS[P.lab] : [];
      let angulo: number | undefined;
      if (P.lab === 'pelvis') {
        pelvis.rotation.x = (p - 0.5) * 0.42;
        musloR.rotation.x = -(p - 0.5) * 0.1;
      } else if (P.lab === 'hombro') {
        const max = P.modo === 1 ? 120 : 170, abd = p * max; angulo = abd;
        armR.rotation.z = (abd * Math.PI) / 180;
        scapR.rotation.z = (Math.max(0, abd - 30) / 2.4) * (Math.PI / 180) * (P.modo === 1 ? 0.5 : 1);
        if (P.modo === 1) scapR.rotation.y = -0.45 * p;
      } else if (P.lab === 'rodilla') {
        const flex = p * 60; angulo = flex;
        musloR.rotation.x = -(flex / 2) * (Math.PI / 180); piernaR.rotation.x = flex * (Math.PI / 180);
        if (P.modo === 1) { musloR.rotation.z = -0.22 * p; musloR.rotation.y = -0.35 * p; piernaR.rotation.z = 0.18 * p; }
      } else if (P.lab === 'disco') {
        if (P.modo === 0) {
          vSup.rotation.x = 0.32 * p; vSup.position.y = 0.04; nucleo.position.z = -0.06 * p; anillo.scale.set(1, 1 - 0.18 * p, 1); carga.visible = true;
        } else {
          vSup.rotation.x = 0; vSup.position.y = 0.04 + 0.025 * p; nucleo.position.z = 0; anillo.scale.set(1, 1 + 0.3 * p, 1); carga.visible = false;
        }
        nucleo.position.y = 0; nucleo.scale.set(1, 0.6 * anillo.scale.y, 1);
      }
      if (P.lab && performance.now() - ultimaFase > 120) { ultimaFase = performance.now(); P.onFase({ lab: P.lab, p, angulo }); }
      cadenas.forEach((grp, id) => { grp.visible = !P.lab && P.cadena === id; });
      // visibilidad y resaltado
      for (const m of todos) {
        const { id, capa } = m.userData; const mm = m.material as THREE.MeshStandardMaterial;
        const enLab = activos.includes(id);
        m.visible = capa === '' ? P.capas.osea || P.capas.superficial : !!P.capas[capa as Capa] || enLab;
        const sel = id && id === P.sel, hv = id && id === hover;
        mm.emissive.setHex(sel ? COL.sel : enLab ? 0xff7a59 : hv ? 0x2f5bea : 0x000000);
        mm.emissiveIntensity = sel ? 0.75 : enLab ? 0.35 + 0.3 * p : hv ? 0.3 : 0;
      }
      if (camDestino) {
        camera.position.lerp(camDestino.p, 0.12); controls.target.lerp(camDestino.t, 0.12);
        if (camera.position.distanceTo(camDestino.p) < 0.005) camDestino = null;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    loop();
    api.current = { irA };
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      renderer.dispose(); el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => { api.current?.irA(props.vista.id); }, [props.vista]);
  useEffect(() => { if (props.lab) api.current?.irA('lab_' + props.lab); }, [props.lab]);

  return <div ref={host} className="h-full w-full touch-none" aria-label="Modelo anatómico 3D: arrastra para girar, pellizca o usa la rueda para acercar y toca una estructura para ver su ficha" role="img" />;
}
