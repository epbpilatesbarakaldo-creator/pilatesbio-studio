# PilatesBio Studio

Herramienta de estudio y de clases de Estudio Pilates Barakaldo: generador de clases por patología, casos resueltos, modo clase en directo, simulador de muelles, biomecánica, atlas anatómico 3D (Z-Anatomy, CC BY-SA 4.0) y tutor.

## Ramas
- `main`: código fuente (Vite + React + TypeScript + Tailwind).
- `deploy`: solo la app construida (`index.html`, `anatomia.glb`, licencia). Plesk la descarga en `httpdocs/app-pilates/`.

## Publicar
```bash
npm ci
npm run build
./scripts/publicar.sh   # construye y actualiza la rama deploy
```
