# Despliegue en Plesk sin la extensión Git

`actualizar.php` va en `httpdocs/_deploy/actualizar.php`. Se instala y actualiza desde el panel de administración de la app (botón «Instalar el actualizador nuevo»), que lo trae empaquetado en `app-pilates/actualizador.php` (403 si se pide directamente).

Repositorio privado: el actualizador usa el token de GitHub guardado en `private/pilatesbio-github.json` (se pega en el panel de administración; token *fine-grained* de solo lectura de Contents, solo para `pilatesbio-studio`). Sin token, funciona solo si el repositorio es público. La respuesta de `?ya` dice `"via":"api"` cuando usa el token.

La app lo llama al abrirse en estudiopilatesbarakaldo.es. Cada 5 minutos como mucho, consulta el último commit de la rama `deploy`; si es nuevo, descarga el zip, lo instala en `httpdocs/app-pilates/` y deja la versión anterior en `httpdocs/app-pilates.anterior/`. La app muestra entonces «Nueva versión · Recargar».

Forzar la comprobación: `https://estudiopilatesbarakaldo.es/_deploy/actualizar.php?ya`
Registro: `pilatesbio-actualizar.log` en la raíz de la suscripción.

## Acceso con contraseña (despliegue/acceso)

`scripts/publicar.sh` empaqueta la rama `deploy` así: la app va dentro de `app.php` (responde 403 si se pide directamente), `index.php` comprueba el acceso y `index.html` solo redirige a `index.php` (el actualizador exige que exista).

- **Interruptor:** la contraseña está desactivada hasta que el administrador la activa en el panel («Activar la contraseña»); mientras tanto la app se abre sin pedirla. Al activarla empieza un periodo de 15 días con una contraseña nueva.
- Contraseña compartida para los monitores que cambia sola cada 15 días; al cambiar, todas las sesiones caducan.
- Panel de administración: `https://estudiopilatesbarakaldo.es/app-pilates/index.php?admin` (contraseña actual, la siguiente para enviarla antes del cambio, «Renovar ahora», aviso por email y cambio de contraseña de administrador).
- Alta inicial, una sola vez: se pide un código de alta que no está en el repositorio (solo su SHA-256 en `index.php`).
- Configuración guardada fuera de la web: `private/pilatesbio-acceso.json` (o la raíz de la suscripción). Si no se puede escribir en ninguna de las dos, la app no se abre.
- 8 intentos fallidos por IP en 15 minutos bloquean el acceso durante ese tiempo.
- Si alguna vez se pierde la contraseña de administrador: borra `pilatesbio-acceso.json` desde el gestor de archivos de Plesk y vuelve a hacer el alta con el código.
