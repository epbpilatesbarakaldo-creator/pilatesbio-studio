<?php
/**
 * PilatesBio Studio · acceso con contraseña para monitores
 *
 * - La contraseña está DESACTIVADA hasta que el administrador la active en ?admin (interruptor).
 * - Una contraseña compartida para el equipo que cambia sola cada 15 días.
 *   El administrador ve la actual y la siguiente (para enviarla antes del cambio).
 * - Al cambiar, todas las sesiones caducan y hay que entrar con la nueva.
 * - La configuración se guarda FUERA de la carpeta pública (raíz de la suscripción).
 *   Si no se puede escribir ahí, la app no se abre (falla cerrada).
 * - Alta inicial con un código de un solo uso que solo tiene el administrador.
 * - La app (app.php) solo se sirve tras comprobar el acceso.
 */
declare(strict_types=1);
require __DIR__ . '/comun.php';   // $BASE, $HTTPS, h, leer, guardar, nuevaClave, límite de intentos y cuentas de monitores

const DIAS = 15;
const SESION_ADMIN = 7200;       // 2 horas
// SHA-256 del código de alta (el código no está en el repositorio)
const REPO = 'epbpilatesbarakaldo-creator/pilatesbio-studio';
const ALTA_SHA256 = 'e2a5b8b0debb118f59f0dd25121decab4f68030a8e5e91fe8c964d29adc2b948';

$CONF = $BASE . '/pilatesbio-acceso.json';
$FALLOS = $BASE . '/pilatesbio-acceso-intentos.json';
$GITHUB = $BASE . '/pilatesbio-github.json';                       // token para el repositorio privado (lo lee el actualizador)
$ACT_INSTALADO = dirname(__DIR__) . '/_deploy/actualizar.php';     // el actualizador que llama la app

header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: same-origin');

/** Avanza los periodos vencidos: la siguiente pasa a actual y se genera otra; las sesiones caducan. */
function rotar(array &$c, bool $forzar = false): bool {
  $cambio = false; $ahora = time();
  if ($forzar) {
    $c['clave'] = nuevaClave(); $c['siguiente'] = nuevaClave(); $c['inicio'] = $ahora; $c['secreto'] = bin2hex(random_bytes(32));
    return true;
  }
  while ($ahora >= (int)$c['inicio'] + DIAS * 86400) {
    $c['clave'] = $c['siguiente']; $c['siguiente'] = nuevaClave();
    $c['inicio'] = (int)$c['inicio'] + DIAS * 86400; $c['secreto'] = bin2hex(random_bytes(32));
    $cambio = true;
  }
  return $cambio;
}
function fin(array $c): int { return (int)$c['inicio'] + DIAS * 86400; }

function avisar(array &$c): void {
  if (empty($c['email'])) return;
  $host = preg_replace('/^www\./', '', (string)($_SERVER['HTTP_HOST'] ?? 'estudiopilatesbarakaldo.es'));
  $asunto = '=?UTF-8?B?' . base64_encode('PilatesBio Studio: nueva contraseña de la app') . '?=';
  $cuerpo = "Contraseña de la app hasta el " . fecha(fin($c)) . ":\n\n    " . $c['clave'] . "\n\n"
    . "La siguiente (desde el " . fecha(fin($c)) . ") será:\n\n    " . $c['siguiente'] . "\n\n"
    . "Puedes ver y renovar las contraseñas en https://$host/app-pilates/index.php?admin\n";
  $ok = @mail((string)$c['email'], $asunto, $cuerpo, "From: PilatesBio Studio <no-reply@$host>\r\nContent-Type: text/plain; charset=UTF-8");
  $c['ultimo_aviso'] = ['fecha' => time(), 'ok' => $ok];
}

/** Consulta a la API de GitHub con el token guardado */
function github(string $ruta, string $token): array {
  $ch = curl_init('https://api.github.com' . $ruta);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_USERAGENT => 'pilatesbio-admin',
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token, 'Accept: application/vnd.github+json', 'X-GitHub-Api-Version: 2022-11-28']]);
  $cuerpo = (string)curl_exec($ch); $http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return [$http, json_decode($cuerpo, true) ?: []];
}
/** Código del actualizador que trae esta versión (empaquetado en actualizador.php) */
function actualizadorNuevo(): string {
  if (!is_file(__DIR__ . '/actualizador.php')) return '';
  if (!defined('PB_OK')) define('PB_OK', true);
  return (string)(require __DIR__ . '/actualizador.php');
}

function firma(array $c, int $fin): string { return hash_hmac('sha256', 'monitor|' . $fin, (string)$c['secreto']); }
function cookieMonitor(array $c, bool $https): void {
  $fin = fin($c);
  setcookie('pb_acceso', $fin . '.' . firma($c, $fin), ['expires' => $fin, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
}
function monitorDentro(array $c): bool {
  $v = (string)($_COOKIE['pb_acceso'] ?? '');
  if (!preg_match('/^(\d+)\.([0-9a-f]{64})$/', $v, $m)) return false;
  return (int)$m[1] === fin($c) && hash_equals(firma($c, (int)$m[1]), $m[2]) && time() < fin($c);
}

function adminSesion(bool $https): void {
  session_name('pb_admin');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
function adminDentro(): bool { return isset($_SESSION['admin']) && time() - (int)$_SESSION['admin'] < SESION_ADMIN; }
function csrfOk(): bool { return hash_equals((string)($_SESSION['csrf'] ?? ''), (string)($_POST['csrf'] ?? '')); }

// ---------- páginas ----------
function pagina(string $titulo, string $cuerpo): void {
  header('Content-Type: text/html; charset=utf-8');
  header('Cache-Control: no-store');
  echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
    . '<title>' . h($titulo) . ' · PilatesBio Studio</title><style>'
    . 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0F1A2E;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F1A2E}'
    . '.caja{width:min(92vw,440px);background:#F6F7FB;border-radius:20px;padding:32px;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.35)}'
    . '.caja.ancha{width:min(94vw,640px)}h1{font-size:24px;margin:0 0 4px}p{line-height:1.5;color:#4A5568;margin:8px 0}'
    . '.marca{font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#1F47D6;margin-bottom:12px}'
    . 'label{display:block;font-size:14px;font-weight:600;margin:16px 0 6px}input{width:100%;box-sizing:border-box;min-height:48px;border:1px solid #CBD5E1;border-radius:12px;padding:0 14px;font-size:17px;background:#fff}'
    . 'button,.boton{display:inline-flex;align-items:center;justify-content:center;min-height:48px;border:0;border-radius:12px;padding:0 18px;font-size:16px;font-weight:600;cursor:pointer;text-decoration:none}'
    . '.primario{width:100%;margin-top:18px;background:#1F47D6;color:#fff}.secundario{background:#E2E8F0;color:#0F1A2E}.peligro{background:#B91C1C;color:#fff}'
    . '.error{background:#FEE2E2;color:#991B1B;border-radius:12px;padding:10px 14px;margin-top:14px}.ok{background:#DCFCE7;color:#166534;border-radius:12px;padding:10px 14px;margin-top:14px}'
    . '.clave{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:22px;font-weight:700;background:#fff;border:1px dashed #1F47D6;border-radius:12px;padding:12px 14px;margin:6px 0;word-break:break-all}'
    . '.bloque{border-top:1px solid #E2E8F0;margin-top:22px;padding-top:6px}.fila{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}textarea{width:100%;box-sizing:border-box;min-height:96px;border:1px solid #CBD5E1;border-radius:12px;padding:10px;font:inherit}'
    . 'small{color:#64748B}.monitor{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px;margin-top:10px}.monitor .fila{margin-top:8px}'
    . 'code{font-family:ui-monospace,Menlo,Consolas,monospace;background:#EEF2FF;border-radius:6px;padding:1px 6px}</style></head><body><main class="caja' . (str_contains($cuerpo, 'data-ancha') ? ' ancha' : '') . '">'
    . '<div class="marca">Estudio Pilates Barakaldo</div>' . $cuerpo . '</main></body></html>';
  exit;
}

function cerrado(string $motivo): void {
  http_response_code(503);
  pagina('No disponible', '<h1>La app no está disponible</h1><p>' . h($motivo) . '</p>');
}

/** Sirve la app. Con $sesion, la app muestra «Cerrar sesión». */
function servirApp(bool $sesion): void {
  if (!defined('PB_OK')) define('PB_OK', true);
  header('Content-Type: text/html; charset=utf-8');
  header('Cache-Control: private, no-cache');
  $html = (string)(require __DIR__ . '/app.php');
  echo $sesion ? preg_replace('/<head>/i', '<head><script>window.PB_ACCESO=1</script>', $html, 1) : $html;
  exit;
}

// ---------- carga de la configuración ----------
if ($BASE === '' && !isset($_GET['admin'])) servirApp(false);   // sin almacén privado no puede haber contraseña
if ($BASE === '') cerrado('No se puede guardar la configuración de acceso fuera de la carpeta pública del servidor. Avisa al administrador.');
$c = leer($CONF);
$configurado = isset($c['admin'], $c['clave'], $c['siguiente'], $c['inicio'], $c['secreto']);

// ---------- alta inicial (solo una vez, con el código de alta, desde ?admin) ----------
if (!$configurado && !isset($_GET['admin'])) servirApp(false);
if (!$configurado) {
  adminSesion($HTTPS);
  $err = '';
  if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (bloqueado($FALLOS)) $err = 'Demasiados intentos. Espera 15 minutos.';
    elseif (!csrfOk()) $err = 'La página ha caducado. Vuelve a intentarlo.';
    elseif (!hash_equals(ALTA_SHA256, hash('sha256', strtoupper(trim((string)($_POST['codigo'] ?? '')))))) { fallo($FALLOS); $err = 'Código de alta incorrecto.'; }
    elseif (strlen((string)($_POST['admin1'] ?? '')) < 10) $err = 'La contraseña de administrador debe tener al menos 10 caracteres.';
    elseif (($_POST['admin1'] ?? '') !== ($_POST['admin2'] ?? '')) $err = 'Las dos contraseñas de administrador no coinciden.';
    else {
      $c = ['admin' => password_hash((string)$_POST['admin1'], PASSWORD_DEFAULT), 'clave' => nuevaClave(), 'siguiente' => nuevaClave(),
        'inicio' => time(), 'secreto' => bin2hex(random_bytes(32)), 'email' => trim((string)($_POST['email'] ?? '')), 'creado' => time()];
      $c['activo'] = false;   // se activa a mano desde el panel
      if (!guardar($CONF, $c)) cerrado('No se pudo guardar la configuración.');
      session_regenerate_id(true);
      $_SESSION['admin'] = time();
      header('Location: index.php?admin'); exit;
    }
  }
  pagina('Alta', '<h1>Configurar el acceso</h1><p>Primera vez: introduce el código de alta y elige tu contraseña de administrador. Solo se hace una vez.</p>'
    . ($err ? '<div class="error">' . h($err) . '</div>' : '')
    . '<form method="post"><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '">'
    . '<label for="codigo">Código de alta</label><input id="codigo" name="codigo" autocomplete="off" autocapitalize="characters" required>'
    . '<label for="admin1">Contraseña de administrador (mínimo 10 caracteres)</label><input id="admin1" name="admin1" type="password" autocomplete="new-password" required>'
    . '<label for="admin2">Repite la contraseña</label><input id="admin2" name="admin2" type="password" autocomplete="new-password" required>'
    . '<label for="email">Email para avisarte de cada cambio (opcional)</label><input id="email" name="email" type="email" autocomplete="email">'
    . '<button class="primario">Guardar y continuar</button></form>');
}

// ---------- rotación automática cada 15 días ----------
if (rotar($c)) { avisar($c); guardar($CONF, $c); }

// ---------- panel de administración ----------
if (isset($_GET['admin'])) {
  adminSesion($HTTPS);
  $msg = ''; $err = ''; $alta = null;
  if (isset($_GET['salir'])) { $_SESSION = []; session_destroy(); header('Location: index.php?admin'); exit; }
  if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrfOk()) $err = 'La página ha caducado. Vuelve a intentarlo.';
    elseif (!adminDentro()) {
      if (bloqueado($FALLOS)) $err = 'Demasiados intentos. Espera 15 minutos.';
      elseif (password_verify((string)($_POST['pass'] ?? ''), (string)$c['admin'])) { session_regenerate_id(true); $_SESSION['admin'] = time(); }
      else { fallo($FALLOS); $err = 'Contraseña de administrador incorrecta.'; }
    } else {
      $accion = (string)($_POST['accion'] ?? '');
      if ($accion === 'activar') { rotar($c, true); $c['activo'] = true; avisar($c); $msg = 'Contraseña activada: desde ahora la app la pide. Empieza un periodo de 15 días.'; }
      elseif ($accion === 'desactivar') { $c['activo'] = false; $msg = 'Contraseña desactivada: la app se abre sin pedirla.'; }
      elseif ($accion === 'renovar') { rotar($c, true); avisar($c); $msg = 'Contraseñas renovadas. Todas las sesiones se han cerrado.'; }
      elseif ($accion === 'email') { $c['email'] = trim((string)($_POST['email'] ?? '')); $msg = 'Email guardado.'; }
      elseif ($accion === 'probar') { avisar($c); $msg = !empty($c['ultimo_aviso']['ok']) ? 'Email de prueba enviado.' : 'El servidor no pudo enviar el email.'; }
      elseif ($accion === 'token') {
        $t = trim((string)($_POST['token'] ?? ''));
        if (!preg_match('/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/', $t)) $err = 'Eso no parece un token de GitHub (empieza por github_pat_).';
        elseif (!guardar($GITHUB, ['token' => $t, 'guardado' => time()])) $err = 'No se pudo guardar el token.';
        else {
          [$http, $j] = github('/repos/' . REPO, $t);
          $msg = $http === 200 ? 'Token guardado: puede leer el repositorio (' . (!empty($j['private']) ? 'privado' : 'todavía público') . ').'
            : "Token guardado, pero GitHub responde $http: revisa que tenga acceso de lectura a Contents en pilatesbio-studio.";
        }
      }
      elseif ($accion === 'quitar_token') { @unlink($GITHUB); $msg = 'Token borrado. El actualizador solo funcionará si el repositorio es público.'; }
      elseif ($accion === 'probar_github') {
        $t = (string)(leer($GITHUB)['token'] ?? '');
        if (!$t) $err = 'No hay token guardado.';
        else { [$http, $j] = github('/repos/' . REPO, $t);
          if ($http === 200) $msg = 'GitHub OK: el token lee el repositorio, que es ' . (!empty($j['private']) ? 'privado.' : 'todavía público.');
          else $err = "GitHub responde $http con este token."; }
      }
      elseif ($accion === 'instalar_act') {
        $nuevo = actualizadorNuevo();
        if ($nuevo === '') $err = 'Esta versión no trae actualizador.';
        else {
          if (is_file($ACT_INSTALADO)) @copy($ACT_INSTALADO, $BASE . '/actualizar.php.anterior');
          $ok = @file_put_contents($ACT_INSTALADO . '.tmp', $nuevo, LOCK_EX) !== false && @rename($ACT_INSTALADO . '.tmp', $ACT_INSTALADO);
          $ok ? $msg = 'Actualizador instalado.' : $err = 'No se pudo escribir en _deploy/actualizar.php.';
        }
      }
      elseif ($accion === 'monitor_alta') {
        $nombre = trim((string)($_POST['nombre'] ?? ''));
        $u = strtolower(trim((string)($_POST['usuario'] ?? ''))) ?: usuarioDe($nombre);
        if ($nombre === '' || largo($nombre) > 60) $err = 'Escribe el nombre del monitor.';
        elseif (!usuarioValido($u)) $err = 'El usuario solo puede llevar letras sin tilde, números y guiones (de 2 a 30).';
        else {
          $clave = nuevaClave(); $existe = false;
          conCuentas($BASE, function (array &$cc) use ($u, $nombre, $clave, &$existe) {
            if (isset($cc['monitores'][$u])) { $existe = true; return false; }
            $cc['monitores'][$u] = ['nombre' => $nombre, 'hash' => password_hash($clave, PASSWORD_DEFAULT), 'ver' => 1, 'creado' => time()];
            return true;
          });
          if ($existe) $err = "Ya existe el usuario $u: elige otro.";
          else { $alta = [$u, $nombre, $clave]; $msg = "Cuenta creada para $nombre."; }
        }
      }
      elseif ($accion === 'monitor_clave') {
        $u = (string)($_POST['usuario'] ?? ''); $clave = nuevaClave(); $nombre = '';
        conCuentas($BASE, function (array &$cc) use ($u, $clave, &$nombre) {
          if (!isset($cc['monitores'][$u])) return false;
          $cc['monitores'][$u]['hash'] = password_hash($clave, PASSWORD_DEFAULT);
          $cc['monitores'][$u]['ver'] = (int)($cc['monitores'][$u]['ver'] ?? 1) + 1;   // cierra sus sesiones abiertas
          $nombre = (string)$cc['monitores'][$u]['nombre'];
          return true;
        });
        if ($nombre === '') $err = 'Ese monitor no existe.';
        else { $alta = [$u, $nombre, $clave]; $msg = "Contraseña nueva para $nombre. Sus sesiones abiertas se han cerrado; sus datos siguen intactos."; }
      }
      elseif ($accion === 'monitor_baja') {
        $u = (string)($_POST['usuario'] ?? ''); $nombre = '';
        if (!usuarioValido($u)) $err = 'Ese monitor no existe.';
        else {
          conCuentas($BASE, function (array &$cc) use ($u, &$nombre) {
            if (!isset($cc['monitores'][$u])) return false;
            $nombre = (string)$cc['monitores'][$u]['nombre']; unset($cc['monitores'][$u]);
            return true;
          });
          if ($nombre === '') $err = 'Ese monitor no existe.';
          else { borrarDatos($BASE, $u); $msg = "Cuenta de $nombre borrada, con todos sus datos."; }
        }
      }
      elseif ($accion === 'admin') {
        $n = (string)($_POST['nueva'] ?? '');
        if (!password_verify((string)($_POST['actual'] ?? ''), (string)$c['admin'])) $err = 'La contraseña de administrador actual no es correcta.';
        elseif (strlen($n) < 10) $err = 'La nueva contraseña debe tener al menos 10 caracteres.';
        else { $c['admin'] = password_hash($n, PASSWORD_DEFAULT); $msg = 'Contraseña de administrador cambiada.'; }
      }
      if (!$err && !guardar($CONF, $c)) $err = 'No se pudo guardar.';
    }
  }
  if (!adminDentro()) {
    pagina('Administración', '<h1>Administración del acceso</h1><p>Entra con tu contraseña de administrador.</p>'
      . ($err ? '<div class="error">' . h($err) . '</div>' : '')
      . '<form method="post"><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '"><label for="pass">Contraseña de administrador</label>'
      . '<input id="pass" name="pass" type="password" autocomplete="current-password" autofocus required><button class="primario">Entrar</button></form>'
      . '<p><small><a href="index.php">Volver a la app</a></small></p>');
  }
  $fin = fin($c);
  $whatsapp = "Contraseña de la app PilatesBio hasta el " . date('d/m', $fin) . ": " . $c['clave'];
  $whatsSig = "Contraseña de la app PilatesBio desde el " . date('d/m', $fin) . ": " . $c['siguiente'];
  $aviso = isset($c['ultimo_aviso']) ? ('Último email: ' . fecha((int)$c['ultimo_aviso']['fecha']) . (empty($c['ultimo_aviso']['ok']) ? ' (no se pudo enviar)' : ' (enviado)')) : 'Aún no se ha enviado ningún email.';
  $csrf = '<input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '">';
  $tok = (string)(leer($GITHUB)['token'] ?? '');
  $nuevoAct = actualizadorNuevo();
  $actAlDia = $nuevoAct !== '' && is_file($ACT_INSTALADO) && hash('sha256', (string)file_get_contents($ACT_INSTALADO)) === hash('sha256', $nuevoAct);
  $bloqueGit = '<div class="bloque"><h1 style="font-size:18px">Repositorio privado en GitHub</h1>'
    . '<p>Para que el código de la app no sea público, el repositorio debe ser privado y el servidor necesita un token de solo lectura para seguir actualizándose.</p>'
    . '<p>Actualizador: <b>' . ($actAlDia ? 'al día' : 'hay una versión nueva') . '</b> · Token: <b>' . ($tok ? 'guardado (…' . h(substr($tok, -4)) . ')' : 'sin guardar') . '</b></p>'
    . ($actAlDia ? '' : '<form method="post">' . $csrf . '<input type="hidden" name="accion" value="instalar_act"><div class="fila"><button class="primario" style="width:auto">Instalar el actualizador nuevo</button></div></form>')
    . '<form method="post">' . $csrf . '<input type="hidden" name="accion" value="token"><label for="token">Token de GitHub (empieza por github_pat_)</label>'
    . '<input id="token" name="token" type="password" autocomplete="off" required><div class="fila"><button class="secundario">Guardar y comprobar token</button></div></form>'
    . ($tok ? '<div class="fila"><form method="post">' . $csrf . '<input type="hidden" name="accion" value="probar_github"><button class="secundario">Comprobar acceso</button></form>'
      . '<form method="post" onsubmit="return confirm(\'¿Borrar el token?\')">' . $csrf . '<input type="hidden" name="accion" value="quitar_token"><button class="secundario">Borrar token</button></form></div>' : '')
    . '</div>';
  $cs = cuentas($BASE);
  $host = preg_replace('/^www\./', '', (string)($_SERVER['HTTP_HOST'] ?? 'estudiopilatesbarakaldo.es'));
  $filas = '';
  foreach ($cs['monitores'] as $u => $m) {
    $ruta = rutaDatos($BASE, (string)$u);
    $datosTxt = is_file($ruta) ? 'datos guardados el ' . fecha((int)filemtime($ruta)) . ' (' . max(1, (int)round(filesize($ruta) / 1024)) . ' KB)' : 'sin datos todavía';
    $oculto = $csrf . '<input type="hidden" name="usuario" value="' . h((string)$u) . '">';
    $filas .= '<div class="monitor"><b>' . h((string)$m['nombre']) . '</b> · usuario <code>' . h((string)$u) . '</code><br><small>Último acceso: '
      . (empty($m['ultimo']) ? 'todavía no ha entrado' : h(fecha((int)$m['ultimo']))) . ' · ' . h($datosTxt) . '</small><div class="fila">'
      . '<form method="post" onsubmit="return confirm(\'¿Crear una contraseña nueva? Se cerrarán sus sesiones abiertas.\')">' . $oculto . '<input type="hidden" name="accion" value="monitor_clave"><button class="secundario">Contraseña nueva</button></form>'
      . '<form method="post" onsubmit="return confirm(\'¿Borrar esta cuenta y TODOS sus datos (clientes, valoraciones, planes, grupos)? No se puede deshacer.\')">' . $oculto
      . '<input type="hidden" name="accion" value="monitor_baja"><button class="peligro">Borrar cuenta</button></form></div></div>';
  }
  $mensajeAlta = $alta ? "Tu cuenta de PilatesBio Studio:\nUsuario: {$alta[0]}\nContraseña: {$alta[2]}\nEntra en https://$host/app-pilates/ y pulsa «Mi cuenta». Desde ahí puedes cambiar la contraseña." : '';
  $bloqueMonitores = '<div class="bloque" style="border-top:0;margin-top:8px"><h1 style="font-size:18px">Cuentas de monitores</h1>'
    . '<p>Cada monitor entra con su usuario en «Mi cuenta» y guarda sus clientes, valoraciones, planes y grupos para recuperarlos en cualquier dispositivo. '
    . 'Se guardan cifrados en la carpeta privada del servidor (no en la web ni en GitHub); desde aquí no se ven sus datos. Sin cuenta, la app guarda todo solo en el navegador.</p>'
    . ($alta ? '<div class="ok"><b>Usuario y contraseña de ' . h($alta[1]) . '</b> (solo se muestran ahora):<div class="clave">' . h($alta[0]) . '<br>' . h($alta[2]) . '</div>'
      . '<label for="msjalta">Mensaje para enviárselo</label><textarea id="msjalta" readonly>' . h($mensajeAlta) . '</textarea></div>' : '')
    . ($filas ?: '<p><small>Todavía no hay ninguna cuenta.</small></p>')
    . '<form method="post">' . $csrf . '<input type="hidden" name="accion" value="monitor_alta"><label for="nombre">Dar de alta a un monitor: nombre</label>'
    . '<input id="nombre" name="nombre" maxlength="60" autocomplete="off" required><label for="usuario">Usuario (opcional; si lo dejas vacío se crea a partir del nombre)</label>'
    . '<input id="usuario" name="usuario" maxlength="30" autocomplete="off" autocapitalize="none" pattern="[a-z0-9][a-z0-9_\-]{1,29}" placeholder="por ejemplo, maria">'
    . '<div class="fila"><button class="primario" style="width:auto">Crear cuenta y contraseña</button></div></form></div>';
  $activo = !empty($c['activo']);
  $interruptor = '<div class="' . ($activo ? 'ok' : 'error') . '" style="margin-top:8px"><b>Contraseña para monitores: ' . ($activo ? 'ACTIVADA' : 'DESACTIVADA') . '</b><br>'
    . ($activo ? 'La app pide la contraseña y la cambia sola cada 15 días.' : 'La app se abre sin contraseña. Al activarla empieza un periodo de 15 días con una contraseña nueva.') . '</div>'
    . '<form method="post"' . ($activo ? ' onsubmit="return confirm(\'¿Desactivar? La app se abrirá sin contraseña.\')"' : '') . '>' . $csrf
    . '<input type="hidden" name="accion" value="' . ($activo ? 'desactivar' : 'activar') . '"><div class="fila"><button class="' . ($activo ? 'secundario' : 'primario') . '" style="width:auto">'
    . ($activo ? 'Desactivar la contraseña' : 'Activar la contraseña') . '</button></div></form>';
  pagina('Administración', '<div data-ancha></div><h1>Acceso de monitores</h1>'
    . ($msg ? '<div class="ok">' . h($msg) . '</div>' : '') . ($err ? '<div class="error">' . h($err) . '</div>' : '') . $bloqueMonitores
    . '<div class="bloque"><h1 style="font-size:18px">Contraseña común para abrir la app</h1>' . $interruptor
    . '<p>Contraseña actual, válida hasta el <b>' . h(fecha($fin)) . '</b>:</p><div class="clave">' . h($c['clave']) . '</div>'
    . '<p>Próxima contraseña, desde el <b>' . h(fecha($fin)) . '</b>. Puedes enviarla al equipo antes del cambio:</p><div class="clave">' . h($c['siguiente']) . '</div>'
    . '<label for="msj">Mensaje para el grupo</label><textarea id="msj" readonly>' . h($whatsapp . "\n" . $whatsSig) . '</textarea>'
    . '</div>'
    . '<div class="bloque"><h1 style="font-size:18px">Renovar ahora</h1><p>Úsalo si alguien deja el equipo o la contraseña ha circulado: cambia la actual y la próxima y cierra todas las sesiones.</p>'
    . '<form method="post" onsubmit="return confirm(\'¿Renovar ahora? Todos tendrán que entrar con la nueva contraseña.\')">' . $csrf . '<input type="hidden" name="accion" value="renovar"><button class="peligro">Renovar ahora</button></form></div>'
    . '<div class="bloque"><h1 style="font-size:18px">Aviso por email</h1><p>Cada vez que cambie la contraseña te llega un email con la nueva y la siguiente. ' . h($aviso) . '</p>'
    . '<form method="post">' . $csrf . '<input type="hidden" name="accion" value="email"><label for="email">Email</label><input id="email" name="email" type="email" value="' . h((string)($c['email'] ?? '')) . '"><div class="fila"><button class="secundario">Guardar email</button></div></form>'
    . '<form method="post">' . $csrf . '<input type="hidden" name="accion" value="probar"><div class="fila"><button class="secundario"' . (empty($c['email']) ? ' disabled' : '') . '>Enviar email de prueba</button></div></form></div>'
    . $bloqueGit
    . '<div class="bloque"><h1 style="font-size:18px">Tu contraseña de administrador</h1><form method="post">' . $csrf . '<input type="hidden" name="accion" value="admin">'
    . '<label for="actual">Actual</label><input id="actual" name="actual" type="password" autocomplete="current-password" required>'
    . '<label for="nueva">Nueva (mínimo 10 caracteres)</label><input id="nueva" name="nueva" type="password" autocomplete="new-password" required><div class="fila"><button class="secundario">Cambiar</button></div></form></div>'
    . '<div class="fila" style="margin-top:22px"><a class="boton primario" style="width:auto" href="index.php">Abrir la app</a><a class="boton secundario" href="index.php?admin&amp;salir">Cerrar sesión de administrador</a></div>');
}

// ---------- monitores ----------
if (empty($c['activo'])) {
  if (isset($_GET['salir'])) { header('Location: index.php'); exit; }
  servirApp(false);
}
if (isset($_GET['salir'])) {
  setcookie('pb_acceso', '', ['expires' => 1, 'path' => '/', 'secure' => $HTTPS, 'httponly' => true, 'samesite' => 'Lax']);
  header('Location: index.php'); exit;
}
if (!monitorDentro($c)) {
  $err = '';
  if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (bloqueado($FALLOS)) $err = 'Demasiados intentos. Espera 15 minutos.';
    elseif (hash_equals(normaliza((string)$c['clave']), normaliza((string)($_POST['clave'] ?? '')))) { cookieMonitor($c, $HTTPS); header('Location: index.php'); exit; }
    else { fallo($FALLOS); $err = 'Contraseña incorrecta. Recuerda que cambia cada 15 días.'; }
  }
  pagina('Acceso', '<h1>PilatesBio Studio</h1><p>Acceso para el equipo de monitores. Pide la contraseña vigente a Andoni.</p>'
    . ($err ? '<div class="error">' . h($err) . '</div>' : '')
    . '<form method="post"><label for="clave">Contraseña</label><input id="clave" name="clave" type="password" autocomplete="current-password" autocapitalize="none" autofocus required>'
    . '<button class="primario">Entrar</button></form>');
}

// ---------- la app ----------
servirApp(true);
