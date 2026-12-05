<?php
/**
 * PilatesBio Studio · cuentas de monitores (API JSON que usa la app)
 *
 * GET  ?yo                      → monitor con sesión (o null) y si el servicio está disponible
 * GET  ?datos                   → datos guardados del monitor: { rev, ts, datos }
 * POST {accion:"entrar", usuario, clave}
 * POST {accion:"guardar", rev, datos}   → guarda si nadie lo ha hecho desde rev; si no, 409 con lo guardado (la app fusiona)
 * POST {accion:"clave", actual, nueva}  → cambia la contraseña y cierra sus otras sesiones
 * POST {accion:"salir"}
 *
 * Las altas, contraseñas nuevas y bajas las hace el administrador en index.php?admin.
 * Los POST exigen la cabecera X-PB: 1 (un formulario de otra web no puede ponerla) y el mismo origen.
 */
declare(strict_types=1);
require __DIR__ . '/comun.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

function responder(array $j, int $http = 200): void {
  http_response_code($http);
  echo json_encode(['pb' => 'cuentas'] + $j, JSON_UNESCAPED_UNICODE);
  exit;
}
function fallar(string $msg, int $http = 400, array $extra = []): void { responder(['ok' => false, 'error' => $msg] + $extra, $http); }

if ($BASE === '') fallar('El servidor no tiene carpeta privada para guardar las cuentas.', 503, ['disponible' => false]);
if (!function_exists('openssl_encrypt') || !in_array('aes-256-gcm', openssl_get_cipher_methods(), true)) fallar('El servidor no puede cifrar los datos.', 503, ['disponible' => false]);
$FALLOS_C = $BASE . '/pilatesbio-cuentas-intentos.json';
$cs = cuentas($BASE);
$yo = cuentaDentro($cs);
$mon = $yo ? $cs['monitores'][$yo['u']] : null;
$metodo = (string)($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
  if ($metodo === 'GET') {
    if (isset($_GET['yo'])) {
      // la sesión se renueva sola mientras se use la app
      if ($yo && $yo['exp'] - time() < (DIAS_CUENTA - 15) * 86400) cookieCuenta($cs, $yo['u'], $HTTPS);
      responder(['ok' => true, 'disponible' => !empty($cs['monitores']), 'usuario' => $yo['u'] ?? null, 'nombre' => $mon['nombre'] ?? null]);
    }
    if (isset($_GET['datos'])) {
      if (!$yo) fallar('Tu sesión ha caducado. Vuelve a entrar.', 401, ['sesion' => false]);
      responder(['ok' => true] + leerDatos($BASE, $cs, $yo['u']));
    }
    fallar('Petición no válida.');
  }
  if ($metodo !== 'POST') fallar('Método no permitido.', 405);

  // ---------- protección frente a peticiones de otras webs ----------
  if (($_SERVER['HTTP_X_PB'] ?? '') !== '1') fallar('Petición no válida.', 403);
  $origen = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
  $host = strtolower((string)preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
  if ($origen !== '' && strtolower((string)parse_url($origen, PHP_URL_HOST)) !== $host) fallar('Petición no válida.', 403);

  $crudo = (string)file_get_contents('php://input', false, null, 0, MAX_DATOS + 2000);
  if (strlen($crudo) > MAX_DATOS + 1000) fallar('Los datos son demasiado grandes para guardarlos.', 413);
  $p = json_decode($crudo, true);
  if (!is_array($p)) fallar('Petición no válida.');
  $accion = (string)($p['accion'] ?? '');

  if ($accion === 'entrar') {
    if (bloqueado($FALLOS_C)) fallar('Demasiados intentos. Espera 15 minutos.', 429);
    $u = strtolower(trim((string)($p['usuario'] ?? '')));
    $m = usuarioValido($u) ? ($cs['monitores'][$u] ?? null) : null;
    $ok = password_verify((string)($p['clave'] ?? ''), (string)($m['hash'] ?? HASH_VACIO)) && $m !== null;
    if (!$ok) { fallo($FALLOS_C); fallar('Usuario o contraseña incorrectos.', 401); }
    $cs = conCuentas($BASE, function (array &$c) use ($u) {
      if (!isset($c['monitores'][$u])) return false;
      $c['monitores'][$u]['ultimo'] = time();
      return true;
    });
    if (!isset($cs['monitores'][$u])) fallar('Usuario o contraseña incorrectos.', 401);
    cookieCuenta($cs, $u, $HTTPS);
    responder(['ok' => true, 'usuario' => $u, 'nombre' => $cs['monitores'][$u]['nombre'] ?? $u]);
  }

  if ($accion === 'salir') { borrarCookieCuenta($HTTPS); responder(['ok' => true]); }

  if (!$yo) fallar('Tu sesión ha caducado. Vuelve a entrar.', 401, ['sesion' => false]);

  if ($accion === 'guardar') {
    $datos = $p['datos'] ?? null;
    if (!is_array($datos) || esLista($datos)) fallar('Datos no válidos.');
    $r = guardarDatos($BASE, $cs, $yo['u'], (int)($p['rev'] ?? -1), $datos);
    if (!empty($r['conflicto'])) responder(['ok' => false, 'conflicto' => true, 'rev' => $r['rev'], 'ts' => $r['ts'], 'datos' => $r['datos']], 409);
    responder(['ok' => true, 'rev' => $r['rev'], 'ts' => $r['ts']]);
  }

  if ($accion === 'clave') {
    if (bloqueado($FALLOS_C)) fallar('Demasiados intentos. Espera 15 minutos.', 429);
    if (!password_verify((string)($p['actual'] ?? ''), (string)$mon['hash'])) { fallo($FALLOS_C); fallar('La contraseña actual no es correcta.', 401); }
    $nueva = (string)($p['nueva'] ?? '');
    if (largo($nueva) < 8) fallar('La nueva contraseña debe tener al menos 8 caracteres.');
    $u = $yo['u'];
    $cs = conCuentas($BASE, function (array &$c) use ($u, $nueva) {
      if (!isset($c['monitores'][$u])) return false;
      $c['monitores'][$u]['hash'] = password_hash($nueva, PASSWORD_DEFAULT);
      $c['monitores'][$u]['ver'] = (int)($c['monitores'][$u]['ver'] ?? 1) + 1;   // cierra sus sesiones en otros dispositivos
      $c['monitores'][$u]['cambio'] = time();
      return true;
    });
    cookieCuenta($cs, $u, $HTTPS);
    responder(['ok' => true]);
  }

  fallar('Petición no válida.');
} catch (Throwable $e) {
  error_log('PilatesBio cuentas: ' . $e->getMessage());
  fallar('El servidor no ha podido completar la operación. Inténtalo de nuevo.', 500);
}
