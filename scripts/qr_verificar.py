#!/usr/bin/env python3
"""Comprueba el generador QR propio (src/engine/qr.ts) leyendo los códigos con OpenCV.
Uso: python3 scripts/qr_verificar.py  (necesita opencv-python y node)"""
import json, subprocess, sys
import cv2, numpy as np
TEXTOS = ['A', 'hola', 'Estudio Pilates 2027', 'ñandú y pingüino', 'https://estudiopilatesbarakaldo.es', 'https://estudiopilatesbarakaldo.es/app-pilates/casa.html#e=12,3.1,40,7&l=3',
          'https://estudiopilatesbarakaldo.es/app-pilates/casa.html#e=101.2,102.1,103.3,104.2,105&l=10',
          'x' * 60, 'y' * 84, 'z' * 106]
subprocess.run(['npx', 'esbuild', 'scripts/qr_dump.ts', '--bundle', '--platform=node', '--outfile=.tmp/qr.cjs', '--log-level=error'], check=True)
datos = json.loads(subprocess.run(['node', '.tmp/qr.cjs', *TEXTOS], capture_output=True, text=True, check=True).stdout)
det, mal = cv2.QRCodeDetector(), 0
for d in datos:
    m = np.array([[int(c) for c in fila] for fila in d['m']], dtype=np.uint8)
    img = np.pad(255 - m * 255, 4, constant_values=255)
    img = cv2.resize(img, None, fx=10, fy=10, interpolation=cv2.INTER_NEAREST)
    txt, _, _ = det.detectAndDecode(img)
    ok = txt == d['t']
    mal += not ok
    print(('OK ' if ok else 'MAL'), f'v{(len(m) - 17) // 4}', len(d['t']), repr(d['t'][:50]), '' if ok else f'-> {txt!r}')
sys.exit(1 if mal else 0)
