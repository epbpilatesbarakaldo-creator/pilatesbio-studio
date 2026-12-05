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

## Cuentas de monitores (despliegue/acceso/cuenta.php)

Cada monitor tiene su usuario y contraseña y guarda en el servidor sus datos de la app (valoraciones, grupo, plan mensual, clase en directo, preferencias), para recuperarlos en cualquier dispositivo. Es independiente de la contraseña común: funciona esté activada o no.

- **Altas, contraseñas nuevas y bajas:** en el panel `index.php?admin`, sección «Cuentas de monitores». La contraseña se genera sola y solo se muestra en ese momento (con un mensaje listo para enviárselo). «Contraseña nueva» cierra sus sesiones abiertas; «Borrar cuenta» borra también sus datos y copias.
- **En la app:** botón «Mi cuenta» (solo aparece si hay alguna cuenta creada). Al entrar por primera vez con la cuenta vacía, pregunta si pasa a la cuenta lo que el dispositivo tenía guardado sin cuenta. Cada monitor puede cambiar su contraseña desde ahí (cierra sus otras sesiones).
- **Sincronización:** la app sube los cambios 1,2 s después de hacerlos y trae los de otros dispositivos al volver a la pestaña. Si dos dispositivos guardan a la vez, se juntan campo a campo (gana el último cambio en el mismo campo). Sin conexión, los cambios se quedan en el dispositivo y se suben al volver.
- **Cerrar sesión** borra del dispositivo los datos de la cuenta (siguen en el servidor). En dispositivos compartidos, cada monitor cierra sesión al terminar.
- **Dónde se guarda:** `private/pilatesbio-cuentas.json` (contraseñas con `password_hash`, clave de cifrado y secreto de sesiones) y `private/pilatesbio-datos/<usuario>.dat` (datos cifrados con AES-256-GCM, más una copia diaria de los últimos 7 días). Nada de esto está en la web ni en GitHub. Sesión: cookie `pb_cuenta` firmada, 60 días, se renueva sola.
- **Copia de seguridad:** incluye `pilatesbio-cuentas.json` junto con la carpeta de datos; sin ese archivo (tiene la clave) los datos no se pueden leer.
- Las peticiones que guardan exigen la cabecera `X-PB: 1` y el mismo origen; 8 intentos fallidos de entrar por IP en 15 minutos bloquean durante ese tiempo.
