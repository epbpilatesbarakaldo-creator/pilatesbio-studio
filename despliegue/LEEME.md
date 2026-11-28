# Despliegue en Plesk sin la extensión Git

`actualizar.php` va en `httpdocs/_deploy/actualizar.php`. No necesita configuración ni token (el repositorio es público).

La app lo llama al abrirse en estudiopilatesbarakaldo.es. Cada 5 minutos como mucho, consulta el último commit de la rama `deploy`; si es nuevo, descarga el zip, lo instala en `httpdocs/app-pilates/` y deja la versión anterior en `httpdocs/app-pilates.anterior/`. La app muestra entonces «Nueva versión · Recargar».

Forzar la comprobación: `https://estudiopilatesbarakaldo.es/_deploy/actualizar.php?ya`
Registro: `pilatesbio-actualizar.log` en la raíz de la suscripción.
