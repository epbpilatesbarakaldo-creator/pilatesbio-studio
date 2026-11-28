import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export type CapaReal = 'huesos' | 'superficial' | 'profunda';

/** Músculos que se consideran capa profunda */
const PROFUNDOS = /transversus abdominis|multifidus|psoas|iliacus|quadratus lumborum|diaphragm|coccygeus|pubococcygeus|iliococcygeus|puborectalis|rotatores|intertransversarii|interspinales|longus colli|longus capitis|rectus (anterior|lateralis|posterior)|obliquus capitis|gluteus minimus|piriformis|obturator|gemellus|quadratus femoris|supraspinatus|infraspinatus|teres minor|subscapularis|rhomboid|levator scapulae|serratus posterior|internal abdominal oblique|semispinalis|spinalis|longissimus|iliocostalis|tibialis posterior|flexor digitorum longus|flexor hallucis longus|popliteus|soleus|vastus intermedius|adductor (brevis|magnus|minimus)|pectoralis minor|intercostal|levatores costarum|subcostal|transversus thoracis|splenius|scalen|coracobrachialis|brachialis|supinator|pronator quadratus|thoracolumbar/i;

const MODELO_URL = '/_blob/9f17c0c0e062f4b2216d35f118975953';

export const nombreBase = (n: string) => n.replace(/\.(l|r)$/, '').replace(/^\(|\)$/g, '');

interface Props {
  capas: Record<CapaReal, boolean>; resaltar: RegExp | null; vista: { id: string; n: number };
  onPick: (nombre: string) => void; onListo: (n: number) => void;
}
const CAM: Record<string, { p: [number, number, number]; t: [number, number, number] }> = {
  anterior: { p: [0, 1.0, 2.6], t: [0, 0.95, 0] }, posterior: { p: [0, 1.0, -2.6], t: [0, 0.95, 0] }, lateral: { p: [2.6, 1.0, 0], t: [0, 0.95, 0] },
  lumbopelvico: { p: [0.7, 1.05, -1.0], t: [0, 0.98, 0] }, escapular: { p: [0.6, 1.5, -1.0], t: [0.08, 1.35, -0.05] }, rodilla: { p: [0.5, 0.6, 1.0], t: [0.1, 0.5, 0.03] },
};

export default function AtlasReal({ capas, resaltar, vista, onPick, onListo }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef({ capas, resaltar, onPick });
  live.current = { capas, resaltar, onPick };
  const api = useRef<any>(null);
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [hover, setHover] = useState('');

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
    camera.position.set(0, 1.0, 2.6);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0); controls.enableDamping = true; controls.minDistance = 0.15; controls.maxDistance = 6;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.5));
    const d1 = new THREE.DirectionalLight(0xffffff, 1.7); d1.position.set(1.5, 3, 2.5); scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xffffff, 0.8); d2.position.set(-2, 2, -2.5); scene.add(d2);

    const mallas: THREE.Mesh[] = [];
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const alCargar = (gltf: any) => {
      gltf.scene.traverse((o: any) => {
        if (!o.isMesh) return;
        let p = o, nombre = '', capa = '';
        while (p && !nombre) { if (p.userData?.name) { nombre = p.userData.name; capa = p.userData.capa || ''; } p = p.parent; }
        const base = nombreBase(nombre);
        const tipo: CapaReal = capa === 'osea' ? 'huesos' : PROFUNDOS.test(base) ? 'profunda' : 'superficial';
        o.material = new THREE.MeshStandardMaterial({ color: tipo === 'huesos' ? 0xe9e1cf : tipo === 'profunda' ? 0x9c3d55 : 0xc65a4f, roughness: 0.6, metalness: 0.02 });
        if (!base) return;
        o.userData = { nombre: base, tipo };
        mallas.push(o);
      });
      scene.add(gltf.scene);
      setEstado('ok'); onListo(new Set(mallas.map((m) => m.userData.nombre)).size);
    };
    // En la página publicada el modelo es un recurso del artefacto; en local se sirve como anatomia.glb
    loader.load(MODELO_URL, alCargar, undefined, () => loader.load('anatomia.glb', alCargar, undefined, () => setEstado('error')));

    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    let down: [number, number] | null = null, hov = '';
    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(mallas.filter((m) => m.visible), false)[0];
      return hit ? (hit.object.userData.nombre as string) : '';
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const n = pick(e); if (n !== hov) { hov = n; setHover(n); renderer.domElement.style.cursor = n ? 'pointer' : 'grab'; } };
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const n = pick(e); if (n) live.current.onPick(n); } down = null; };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    let destino: { p: THREE.Vector3; t: THREE.Vector3 } | null = null;
    const irA = (k: string) => { const c = CAM[k]; if (c) destino = { p: new THREE.Vector3(...c.p), t: new THREE.Vector3(...c.t) }; };
    const enfocar = (re: RegExp) => {
      const box = new THREE.Box3();
      mallas.filter((m) => re.test(m.userData.nombre)).forEach((m) => box.expandByObject(m));
      if (box.isEmpty()) return;
      const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()).length();
      const dir = camera.position.clone().sub(controls.target).normalize();
      destino = { p: c.clone().add(dir.multiplyScalar(Math.max(0.5, s * 1.8))), t: c };
    };
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); });
    ro.observe(el);
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const { capas: C, resaltar: R } = live.current;
      for (const m of mallas) {
        const { tipo, nombre } = m.userData, mt = m.material as THREE.MeshStandardMaterial;
        const sel = !!R && R.test(nombre);
        m.visible = C[tipo as CapaReal] || sel;
        mt.emissive.setHex(sel ? 0x2f5bea : nombre === hov ? 0x2f5bea : 0);
        mt.emissiveIntensity = sel ? 0.7 : nombre === hov ? 0.3 : 0;
      }
      if (destino) { camera.position.lerp(destino.p, 0.12); controls.target.lerp(destino.t, 0.12); if (camera.position.distanceTo(destino.p) < 0.004) destino = null; }
      controls.update(); renderer.render(scene, camera);
    };
    loop();
    api.current = { irA, enfocar };
    return () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, []);

  useEffect(() => { api.current?.irA(vista.id); }, [vista]);
  useEffect(() => { if (resaltar && estado === 'ok') api.current?.enfocar(resaltar); }, [resaltar?.source, estado]);

  return (
    <div className="relative h-full w-full">
      <div ref={host} className="h-full w-full touch-none" role="img" aria-label="Modelo anatómico real: arrastra para girar y toca un músculo o un hueso" />
      {estado !== 'ok' && <div className="absolute inset-0 grid place-items-center text-sm text-slate-500">{estado === 'cargando' ? 'Cargando el modelo anatómico (3 MB)…' : 'No se pudo cargar el modelo anatómico.'}</div>}
      {hover && <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-900/85 px-3 py-1.5 text-xs text-white">{hover}</div>}
    </div>
  );
}
