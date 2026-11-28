# Despliegue en Plesk sin la extensión Git

- `actualizar.php` → subir a `httpdocs/_deploy/actualizar.php`
- `pilatesbio-config.php` → subir al directorio raíz de la suscripción (junto a `httpdocs`, NO dentro). Contiene el token de GitHub (solo lectura del repo) y el secreto del webhook; no está en el repositorio.
- Webhook de GitHub: `https://estudiopilatesbarakaldo.es/_deploy/actualizar.php`, tipo `application/json`, secreto = el de la configuración, evento `push`.
- Prueba manual: `https://estudiopilatesbarakaldo.es/_deploy/actualizar.php?clave=SECRETO`
- Registro: `pilatesbio-actualizar.log` junto a `httpdocs`. La versión anterior queda en `httpdocs/app-pilates.anterior/`.
