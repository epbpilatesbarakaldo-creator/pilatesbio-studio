<?php
if (!defined('PB_OK')) { http_response_code(403); exit; }
return <<<'PB_ACT_FIN_R3M8'
<?php
/**
 * PilatesBio Studio · actualizador automático
 * La app lo llama al abrirse. Como mucho cada 5 minutos consulta en GitHub la última
 * versión de la rama "deploy"; si ha cambiado, la descarga y sustituye /app-pilates/.
 * Solo instala lo publicado en ese repositorio: llamarlo desde fuera no permite nada más.
 *
 * Repositorio privado: si existe private/pilatesbio-github.json con {"token": "..."} (lo guarda
 * el panel de administración de la app), usa la API de GitHub con ese token. Sin token, funciona
 * como antes con el repositorio público. Este archivo lo instala el panel de administración.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const REPO = 'epbpilatesbarakaldo-creator/pilatesbio-studio';
const RAMA = 'deploy';
const CARPETA = 'app-pilates';
const ESPERA = 300; // segundos entre comprobaciones

$raizSus = dirname(__DIR__, 2);              // raíz de la suscripción (fuera de httpdocs)
$base = is_writable($raizSus) ? $raizSus : __DIR__;
$estadoRuta = $base . '/pilatesbio-estado.json';
$log = $base . '/pilatesbio-actualizar.log';
$destino = dirname(__DIR__) . '/' . CARPETA;

function responder(array $r, int $code = 200): void { http_response_code($code); echo json_encode($r, JSON_UNESCAPED_UNICODE); exit; }
function anotar(string $log, string $m): void { @file_put_contents($log, date('c') . ' ' . $m . "\n", FILE_APPEND); }
function token(string $raiz): string {
  foreach ([$raiz . '/private/pilatesbio-github.json', $raiz . '/pilatesbio-github.json'] as $f) {
    if (!is_file($f)) continue;
    $j = json_decode((string)file_get_contents($f), true);
    if (is_array($j) && !empty($j['token'])) return trim((string)$j['token']);
  }
  return '';
}
/** GET; con $seguir=false devuelve también la URL de redirección (para no reenviar el token a otro host) */
function pedir(string $url, ?string $archivo = null, array $cabeceras = [], bool $seguir = true): array {
  $ch = curl_init($url);
  $fp = $archivo ? fopen($archivo, 'wb') : null;
  curl_setopt_array($ch, [CURLOPT_FOLLOWLOCATION => $seguir, CURLOPT_TIMEOUT => 120, CURLOPT_USERAGENT => 'pilatesbio-actualizador',
    CURLOPT_HTTPHEADER => $cabeceras] + ($fp ? [CURLOPT_FILE => $fp] : [CURLOPT_RETURNTRANSFER => true]));
  $cuerpo = curl_exec($ch);
  $http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $redir = (string)curl_getinfo($ch, CURLINFO_REDIRECT_URL);
  curl_close($ch); if ($fp) fclose($fp);
  return [$http, $fp ? '' : (string)$cuerpo, $redir];
}
function borrar(string $ruta): void {
  if (!file_exists($ruta) && !is_link($ruta)) return;
  if (is_file($ruta) || is_link($ruta)) { @unlink($ruta); return; }
  foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($ruta, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f)
    $f->isDir() ? @rmdir($f->getPathname()) : @unlink($f->getPathname());
  @rmdir($ruta);
}
function copiar(string $de, string $a): void { // copia recursiva, incluidos archivos que empiezan por punto (.htaccess)
  @mkdir($a, 0755, true);
  foreach (scandir($de) ?: [] as $n) {
    if ($n === '.' || $n === '..') continue;
    is_dir("$de/$n") ? copiar("$de/$n", "$a/$n") : copy("$de/$n", "$a/$n");
  }
}

// Un solo proceso a la vez
$lock = fopen($base . '/pilatesbio-actualizar.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) responder(['ok' => true, 'actualizada' => false, 'msg' => 'en curso']);

$estado = is_file($estadoRuta) ? (json_decode((string)file_get_contents($estadoRuta), true) ?: []) : [];
$ahora = time();
if (($ahora - (int)($estado['comprobado'] ?? 0)) < ESPERA && !isset($_GET['ya']))
  responder(['ok' => true, 'actualizada' => false, 'version' => $estado['sha'] ?? null, 'msg' => 'comprobado hace poco']);

$token = token($raizSus);
$via = $token ? 'api' : 'publico';
$api = $token ? ['Authorization: Bearer ' . $token, 'Accept: application/vnd.github.sha', 'X-GitHub-Api-Version: 2022-11-28'] : [];

// 1) ¿Hay versión nueva?
if ($token) {
  [$http, $cuerpo] = pedir('https://api.github.com/repos/' . REPO . '/commits/' . RAMA, null, $api);
  $sha = preg_match('~^[0-9a-f]{40}$~', trim($cuerpo)) ? trim($cuerpo) : null;
} else {
  // Lista de ramas del protocolo git (no gasta el límite de la API de GitHub)
  [$http, $refs] = pedir('https://github.com/' . REPO . '.git/info/refs?service=git-upload-pack');
  $sha = preg_match('~([0-9a-f]{40}) refs/heads/' . preg_quote(RAMA, '~') . '\b~', $refs, $m) ? $m[1] : null;
}
$estado['comprobado'] = $ahora;
@file_put_contents($estadoRuta, json_encode($estado));
if ($http !== 200 || !$sha) {
  anotar($log, "GitHub $http ($via)");
  $pista = $token && in_array($http, [401, 403, 404], true) ? ' · revisa el token en el panel de administración' : '';
  responder(['ok' => false, 'via' => $via, 'error' => "GitHub respondió $http$pista"], 502);
}
if (($estado['sha'] ?? '') === $sha && is_file($destino . '/index.html'))
  responder(['ok' => true, 'actualizada' => false, 'version' => substr($sha, 0, 7), 'via' => $via, 'msg' => 'sin cambios']);

// 2) Descargar y descomprimir
$tmp = $base . '/pilatesbio-tmp'; borrar($tmp); @mkdir($tmp, 0750, true);
if ($token) {
  // La API redirige a una URL temporal de codeload: se sigue a mano para no reenviar el token
  [$http, , $redir] = pedir('https://api.github.com/repos/' . REPO . '/zipball/' . $sha, null,
    ['Authorization: Bearer ' . $token, 'X-GitHub-Api-Version: 2022-11-28'], false);
  if ($http >= 300 && $http < 400 && $redir) [$http] = pedir($redir, $tmp . '/deploy.zip');
} else {
  [$http] = pedir('https://codeload.github.com/' . REPO . '/zip/' . $sha, $tmp . '/deploy.zip');
}
if ($http !== 200) { anotar($log, "zip $http ($via)"); responder(['ok' => false, 'via' => $via, 'error' => "Descarga $http"], 502); }
$zip = new ZipArchive();
if ($zip->open($tmp . '/deploy.zip') !== true) responder(['ok' => false, 'error' => 'Zip no válido'], 500);
$zip->extractTo($tmp . '/x'); $zip->close();
$raiz = glob($tmp . '/x/*', GLOB_ONLYDIR)[0] ?? null;
if (!$raiz || !is_file($raiz . '/index.html')) responder(['ok' => false, 'error' => 'El zip no contiene index.html'], 500);

// 3) Sustituir de forma atómica; la versión anterior queda en app-pilates.anterior
$nuevo = $destino . '.nuevo'; borrar($nuevo);
if (!@rename($raiz, $nuevo)) { borrar($nuevo); copiar($raiz, $nuevo); }
$anterior = $destino . '.anterior'; borrar($anterior);
if (is_dir($destino)) rename($destino, $anterior);
rename($nuevo, $destino);
borrar($tmp);

$estado['sha'] = $sha;
@file_put_contents($estadoRuta, json_encode($estado));
anotar($log, 'actualizada a ' . substr($sha, 0, 7) . " ($via)");
responder(['ok' => true, 'actualizada' => true, 'version' => substr($sha, 0, 7), 'via' => $via, 'msg' => 'App actualizada']);

PB_ACT_FIN_R3M8;
