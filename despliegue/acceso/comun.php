<?php
/**
 * PilatesBio Studio · utilidades compartidas por index.php (acceso y panel) y cuenta.php (cuentas de monitores).
 * No produce salida. Todo lo que guarda va a la carpeta privada del hosting, nunca a la carpeta pública.
 *
 * Cuentas de monitores:
 * - pilatesbio-cuentas.json: clave de cifrado, secreto de las sesiones y monitores (contraseña con password_hash).
 * - pilatesbio-datos/<usuario>.dat: datos de la app de cada monitor cifrados con AES-256-GCM (+ copias diarias de 7 días).
 * - Sesión: cookie firmada (HMAC) de 60 días; cambiar o renovar la contraseña invalida las sesiones de ese monitor.
 */
declare(strict_types=1);
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }
date_default_timezone_set('Europe/Madrid');

const MAX_FALLOS = 8;            // intentos fallidos por IP…
const VENTANA_FALLOS = 900;      // …en 15 minutos
const DIAS_CUENTA = 60;          // duración de la sesión de un monitor (se renueva sola al usar la app)
const MAX_DATOS = 3000000;       // tamaño máximo de los datos de un monitor (bytes de JSON)
const COPIAS_DIARIAS = 7;
// Hash de una contraseña que no existe: igualar el tiempo de respuesta cuando el usuario no existe
const HASH_VACIO = '$2y$10$wOXNw.8bSZ0OyU.UiM0AwOT6bFXw9W48Adyy71fVr2om8/hIZzdxu';

// Carpeta privada de Plesk (fuera de httpdocs) o, si no existe, la raíz de la suscripción. Nunca la carpeta pública.
$RAIZ = dirname(__DIR__, 2);
$BASE = '';
foreach ([$RAIZ . '/private', $RAIZ] as $d) if (@is_dir($d) && @is_writable($d)) { $BASE = $d; break; }
$HTTPS = (($_SERVER['HTTPS'] ?? '') !== '' && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

// ---------- utilidades ----------
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
function fecha(int $t): string { return date('d/m/Y H:i', $t); }
function largo(string $s): int { return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s); }
function esLista(array $a): bool { return $a !== [] && array_keys($a) === range(0, count($a) - 1); }

function leer(string $ruta): array {
  if (!is_file($ruta)) return [];
  $j = json_decode((string)file_get_contents($ruta), true);
  return is_array($j) ? $j : [];
}
function guardar(string $ruta, array $datos): bool {
  $tmp = $ruta . '.' . bin2hex(random_bytes(4)) . '.tmp';
  if (@file_put_contents($tmp, json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) === false) return false;
  @chmod($tmp, 0600);
  if (@rename($tmp, $ruta)) return true;
  @unlink($tmp);
  return false;
}

const PALABRAS = ['sirena', 'teaser', 'muelle', 'carro', 'barril', 'cadillac', 'reformer', 'silla', 'rulo', 'aro', 'banda', 'balon', 'puente', 'plancha',
  'cisne', 'sierra', 'foca', 'cangrejo', 'tijera', 'bicicleta', 'circulo', 'espiral', 'centro', 'control', 'fluidez', 'precision', 'respira', 'columna',
  'escapula', 'pelvis', 'costilla', 'esternon', 'sacro', 'talon', 'empeine', 'rodilla', 'cadera', 'hombro', 'nuca', 'ombligo', 'eje', 'arco', 'ola',
  'roble', 'pino', 'olivo', 'nube', 'brisa', 'marea', 'faro', 'puerto', 'ria', 'monte', 'ladera', 'cima', 'valle', 'rio', 'lago', 'playa', 'duna'];
function nuevaClave(): string {
  $p = [];
  for ($i = 0; $i < 3; $i++) $p[] = PALABRAS[random_int(0, count(PALABRAS) - 1)];
  return implode('-', $p) . '-' . str_pad((string)random_int(0, 99), 2, '0', STR_PAD_LEFT);
}
function normaliza(string $s): string { return strtolower(trim(preg_replace('/\s+/', '-', $s) ?? '')); }

function ip(): string { return (string)($_SERVER['REMOTE_ADDR'] ?? '0'); }
function bloqueado(string $ruta): bool {
  $f = leer($ruta); $ahora = time();
  $mios = array_filter($f[ip()] ?? [], fn($t) => $ahora - (int)$t < VENTANA_FALLOS);
  return count($mios) >= MAX_FALLOS;
}
function fallo(string $ruta): void {
  $f = leer($ruta); $ahora = time();
  foreach ($f as $k => $v) { $f[$k] = array_values(array_filter((array)$v, fn($t) => $ahora - (int)$t < VENTANA_FALLOS)); if (!$f[$k]) unset($f[$k]); }
  $f[ip()][] = $ahora;
  guardar($ruta, $f);
}

// ---------- cuentas de monitores ----------
function rutaCuentas(string $base): string { return $base . '/pilatesbio-cuentas.json'; }
function dirDatos(string $base): string { return $base . '/pilatesbio-datos'; }
function usuarioValido(string $u): bool { return (bool)preg_match('/^[a-z0-9][a-z0-9_-]{1,29}$/', $u); }
function usuarioDe(string $nombre): string {
  $s = strtolower(trim($nombre));
  $s = strtr($s, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n', 'ç' => 'c']);
  $s = trim((string)preg_replace('/[^a-z0-9]+/', '-', $s), '-');
  return substr($s, 0, 30);
}

/** Lee las cuentas sin bloquear (la escritura es atómica). Vacío si aún no existen. */
function cuentas(string $base): array {
  $c = leer(rutaCuentas($base));
  $c['monitores'] = (array)($c['monitores'] ?? []);
  return $c;
}
/** Modifica las cuentas en exclusiva; crea la clave de cifrado y el secreto la primera vez. $f devuelve false para no guardar. */
function conCuentas(string $base, callable $f): array {
  $lock = @fopen($base . '/pilatesbio-cuentas.lock', 'c');
  if ($lock) flock($lock, LOCK_EX);
  try {
    $c = cuentas($base);
    $nueva = !isset($c['clave'], $c['secreto']);
    if ($nueva) { $c['clave'] = bin2hex(random_bytes(32)); $c['secreto'] = bin2hex(random_bytes(32)); $c['creado'] = time(); }
    $r = $f($c);
    if (($r !== false || $nueva) && !guardar(rutaCuentas($base), $c)) throw new RuntimeException('No se pudo guardar las cuentas');
    return $c;
  } finally {
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
  }
}

function cifrar(string $claveHex, string $texto): string {
  $iv = random_bytes(12); $tag = '';
  $plano = function_exists('gzdeflate') ? 'g' . gzdeflate($texto, 6) : 'p' . $texto;
  $ct = openssl_encrypt($plano, 'aes-256-gcm', (string)hex2bin($claveHex), OPENSSL_RAW_DATA, $iv, $tag, 'pilatesbio');
  if ($ct === false) throw new RuntimeException('No se pudo cifrar');
  return 'v1:' . base64_encode($iv . $tag . $ct);
}
function descifrar(string $claveHex, string $s): ?string {
  if (!str_starts_with($s, 'v1:')) return null;
  $b = base64_decode(substr($s, 3), true);
  if ($b === false || strlen($b) < 29) return null;
  $plano = openssl_decrypt(substr($b, 28), 'aes-256-gcm', (string)hex2bin($claveHex), OPENSSL_RAW_DATA, substr($b, 0, 12), substr($b, 12, 16), 'pilatesbio');
  if ($plano === false || $plano === '') return null;
  if ($plano[0] === 'g') { $t = @gzinflate(substr($plano, 1)); return $t === false ? null : $t; }
  return substr($plano, 1);
}

function rutaDatos(string $base, string $u): string { return dirDatos($base) . '/' . $u . '.dat'; }
/** Datos del monitor: ['rev' => int, 'ts' => int, 'datos' => ?array] */
function leerDatos(string $base, array $cs, string $u): array {
  $f = leer(rutaDatos($base, $u));
  if (!$f) return ['rev' => 0, 'ts' => 0, 'datos' => null];
  $t = descifrar((string)$cs['clave'], (string)($f['d'] ?? ''));
  $d = $t === null ? null : json_decode($t, true);
  if (!is_array($d)) throw new RuntimeException('No se pudieron descifrar los datos');
  return ['rev' => (int)($f['rev'] ?? 0), 'ts' => (int)($f['ts'] ?? 0), 'datos' => $d];
}
/** Guarda si nadie ha guardado desde $revBase. Devuelve ['ok' => true, 'rev', 'ts'] o ['conflicto' => true] + lo guardado. */
function guardarDatos(string $base, array $cs, string $u, int $revBase, array $datos): array {
  $dir = dirDatos($base);
  if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('No se pudo crear la carpeta de datos');
  $lock = @fopen($dir . '/' . $u . '.lock', 'c');
  if (!$lock) throw new RuntimeException('No se pudo bloquear los datos');
  flock($lock, LOCK_EX);
  try {
    $actual = leerDatos($base, $cs, $u);
    if ($actual['rev'] !== $revBase) return ['conflicto' => true] + $actual;
    $ruta = rutaDatos($base, $u);
    // copia diaria de la versión anterior (para recuperar algo borrado por error)
    $copia = $dir . '/' . $u . '.' . date('Ymd') . '.dat';
    if (is_file($ruta) && !is_file($copia)) {
      @copy($ruta, $copia); @chmod($copia, 0600);
      $copias = glob($dir . '/' . $u . '.[0-9]*.dat') ?: [];
      rsort($copias);
      foreach (array_slice($copias, COPIAS_DIARIAS) as $vieja) @unlink($vieja);
    }
    $rev = $actual['rev'] + 1; $ts = time();
    if (!guardar($ruta, ['rev' => $rev, 'ts' => $ts, 'd' => cifrar((string)$cs['clave'], (string)json_encode($datos, JSON_UNESCAPED_UNICODE))]))
      throw new RuntimeException('No se pudieron guardar los datos');
    return ['ok' => true, 'rev' => $rev, 'ts' => $ts];
  } finally {
    flock($lock, LOCK_UN); fclose($lock);
  }
}
function borrarDatos(string $base, string $u): void {
  foreach (glob(dirDatos($base) . '/' . $u . '.*') ?: [] as $f) @unlink($f);
}

// Sesión del monitor: usuario.caduca.version.firma
function tokenCuenta(array $cs, string $u, int $ver, int $exp): string {
  $p = $u . '.' . $exp . '.' . $ver;
  return $p . '.' . hash_hmac('sha256', 'cuenta|' . $p, (string)$cs['secreto']);
}
function cookieCuenta(array $cs, string $u, bool $https): void {
  $exp = time() + DIAS_CUENTA * 86400;
  setcookie('pb_cuenta', tokenCuenta($cs, $u, (int)($cs['monitores'][$u]['ver'] ?? 1), $exp),
    ['expires' => $exp, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
}
function borrarCookieCuenta(bool $https): void {
  setcookie('pb_cuenta', '', ['expires' => 1, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
}
/** Monitor con sesión válida: ['u' => usuario, 'exp' => caducidad] o null */
function cuentaDentro(array $cs): ?array {
  if (empty($cs['secreto'])) return null;
  $v = (string)($_COOKIE['pb_cuenta'] ?? '');
  if (!preg_match('/^([a-z0-9][a-z0-9_-]{1,29})\.(\d+)\.(\d+)\.([0-9a-f]{64})$/', $v, $m)) return null;
  [, $u, $exp, $ver] = $m;
  $mon = $cs['monitores'][$u] ?? null;
  if (!$mon || (int)$exp < time() || (int)$ver !== (int)($mon['ver'] ?? 1)) return null;
  if (!hash_equals(tokenCuenta($cs, $u, (int)$ver, (int)$exp), $v)) return null;
  return ['u' => $u, 'exp' => (int)$exp];
}
