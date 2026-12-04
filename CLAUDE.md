# PilatesBio Studio — guía para Claude

App de Andoni (Estudio Pilates Barakaldo). Responde siempre en español; Andoni prefiere recomendaciones directas.

## Estructura
- `src/data/pilatesbio-data.json`: ejercicios (500: repertorio en `scripts/repertorio/*.txt` con `scripts/repertorio_build.py`, luego `scripts/ensenar_build.py` y `scripts/sustitutos_patron.py`), patologías (42), vocabulario de tags, muelles. Ampliaciones con `scripts/ampliar*.py` (`ampliar_impacto.py`: tag `impacto` de los saltos de jumpboard, excluido en 11 patologías y con precaución en 3). Ejercicios del simulador (55) en `biomecanica.simulador`; ampliación con `scripts/simulador_ampliar.py` (solo si el modelo describe bien la carga; nada de repartos de peso inventados).
- `src/data/casosResueltos.ts`: 42 casos resueltos (uno por patología, 3 fases). `src/data/casos.ts` deriva de ellos los casos interactivos.
- `src/engine/rules.ts`: motor de reglas (excluir → sustituir: sustitución de la patología, variante propia sin riesgo o sustituto del patrón → precauciones). Toda recomendación debe pasar por él.
- `src/data/anatomy.ts` + `src/data/anatomiaAmpliada.ts` (generado con `scripts/atlas_build.py` desde `scripts/atlas/*.txt`): 108 músculos y 15 articulaciones mapeados al modelo Z-Anatomy.
- Páginas en `src/pages/` (Generador, Plan mensual, Grupo, Enseñar, Casos resueltos, Directo, Tutor con IA, Atlas, etc.). Motores: `engine/plan.ts`, `engine/grupo.ts`, `engine/ensenar.ts`, `engine/modificar.ts`, `engine/escaleras.ts` (escaleras de progresión de los 500 ejercicios: regresiones, variantes, ajustes de Modificar y progresiones que conservan toda la carga, sin cambiar el patrón de columna; equivalentes entre aparatos con mismo patrón, gesto principal y familia de posición, hasta 2 por aparato; vecino apto en Directo), `engine/retest.ts` (Valoración: 18 tests en `data/clase.ts`, 4 de ellos de flexibilidad relativa con lecturas corto/rígido; re-test a las 4 semanas comparando prueba a prueba), `engine/escapes.ts` (escapes de movimiento por flexibilidad relativa: 20 escapes con señal, mano en punto óseo, indicación, escalera rango → palanca → apoyo → resistencia y gesto de la vida diaria; se ven en Guiar con las manos y en Directo), `engine/comparar.ts` (comparador A/B por lesión: variante del motor → variante que quita el riesgo → límites y muelles; equivalencias en `SIM_VARIANTE`). Evidencia PubMed en `src/data/evidencia.ts`.

## Comprobaciones obligatorias antes de publicar
1. `npm ci` (si no hay node_modules) · `npx tsc --noEmit -p .` · `npm test` (incluye validar que ningún ejercicio de los casos resueltos esté excluido por el motor) · `npm run build`.
2. Nada de datos clínicos inventados: cada ejercicio nuevo con tags correctos del vocabulario; si un tag de riesgo falta, el motor dejará pasar algo peligroso. `tests/tags.test.ts` audita posición/movimientos/nombre → tags, y exige ángulo de rodilla en todo ejercicio de rodilla en carga (si no, no se aplican los límites de flexión).

## Publicar
- Código en `main`. `./scripts/publicar.sh` construye y actualiza la rama `deploy`; luego `git push origin main deploy`.
- La web (https://estudiopilatesbarakaldo.es/app-pilates/) se actualiza sola: `httpdocs/_deploy/actualizar.php` comprueba la rama `deploy` cada 5 min cuando alguien abre la app. Forzar y verificar: WebFetch a `https://estudiopilatesbarakaldo.es/_deploy/actualizar.php?ya` (debe dar `"actualizada":true` o `"sin cambios"` con el SHA corto del último commit de `deploy`).
- Copia en Claude: artefacto `d386765d-f4c8-44ff-bfe6-2605da9a3cc9` (publish_files de `dist/index.html`, base_version de get_artifact). Declara `assets` y `sample`.
- No toques `despliegue/actualizar.php` salvo que el despliegue esté roto.
- La web pide contraseña (`despliegue/acceso/index.php`, empaquetado por `scripts/empaquetar_acceso.py` dentro de `publicar.sh`): contraseña de monitores que rota cada 15 días, panel en `/app-pilates/index.php?admin`. Ver `despliegue/LEEME.md`. El código de alta nunca va al repositorio (es público). La app también llama a `/_deploy/actualizar.php`, que sigue abierto.
