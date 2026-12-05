"""Prepara la carpeta de la rama deploy con acceso por contraseña.
La app (index.html de Vite) pasa a app.php, que solo se sirve desde index.php tras comprobar el acceso.
index.html queda como redirección (el actualizador exige que exista)."""
import re, shutil, sys
from pathlib import Path

dest = Path(sys.argv[1])
raiz = Path(__file__).resolve().parent.parent
html = (dest / 'index.html').read_text(encoding='utf-8')
FIN = 'PB_APP_FIN_K7Q2'
if re.search(rf'^\s*{FIN}(?![A-Za-z0-9_])', html, re.M):
    sys.exit('El marcador de fin aparece dentro de la app: cambia FIN en empaquetar_acceso.py')
(dest / 'app.php').write_text(
    "<?php\nif (!defined('PB_OK')) { http_response_code(403); exit; }\nreturn <<<'" + FIN + "'\n" + html + "\n" + FIN + ";\n", encoding='utf-8')
(dest / 'index.html').write_text(
    '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
    '<meta http-equiv="refresh" content="0; url=index.php"><title>PilatesBio Studio</title>'
    '<script>location.replace("index.php" + location.hash)</script></head>'
    '<body><a href="index.php">Entrar en PilatesBio Studio</a></body></html>\n', encoding='utf-8')
act = (raiz / 'despliegue' / 'actualizar.php').read_text(encoding='utf-8')
FIN2 = 'PB_ACT_FIN_R3M8'
if re.search(rf'^\s*{FIN2}(?![A-Za-z0-9_])', act, re.M): sys.exit('Marcador de fin dentro del actualizador')
(dest / 'actualizador.php').write_text(  # lo instala el panel de administración en _deploy/actualizar.php
    "<?php\nif (!defined('PB_OK')) { http_response_code(403); exit; }\nreturn <<<'" + FIN2 + "'\n" + act + "\n" + FIN2 + ";\n", encoding='utf-8')
for f in ('index.php', 'comun.php', 'cuenta.php', '.htaccess'):
    shutil.copy(raiz / 'despliegue' / 'acceso' / f, dest / f)
import shutil as _s, subprocess
if _s.which('php'):
    for f in ('index.php', 'comun.php', 'cuenta.php', 'app.php', 'actualizador.php'):
        r = subprocess.run(['php', '-l', str(dest / f)], capture_output=True, text=True)
        if r.returncode: sys.exit(f'Error de PHP en {f}: {r.stdout}{r.stderr}')
print('Acceso por contraseña empaquetado:', ', '.join(sorted(p.name for p in dest.iterdir())))
