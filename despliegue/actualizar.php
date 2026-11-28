<?php
/**
 * PilatesBio Studio · actualizador automático (sin configuración)
 * La app lo llama al abrirse. Como mucho cada 5 minutos consulta en GitHub la última
 * versión de la rama "deploy"; si ha cambiado, la descarga y sustituye /app-pilates/.
 * Solo instala lo publicado en ese repositorio: llamarlo desde fuera no permite nada más.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const REPO = 'epbpilatesbarakaldo-creator/pilatesbio-studio';
const RAMA = 'deploy';
const CARPETA = 'app-pilates';
const ESPERA = 300; // segundos entre comprobaciones

$base = dirname(__DIR__, 2);                 // raíz de la suscripción (fuera de httpdocs)
if (!is_writable($base)) $base = __DIR__;    // por si el hosting no deja escribir ahí
$estadoRuta = $base . '/pilatesbio-estado.json';
$log = $base . '/pilatesbio-actualizar.log';
$destino = dirname(__DIR__) . '/' . CARPETA;

function responder(array $r, int $code = 200): void { http_response_code($code); echo json_encode($r, JSON_UNESCAPED_UNICODE); exit; }
function anotar(string $log, string $m): void { @file_put_contents($log, date('c') . ' ' . $m . "\n", FILE_APPEND); }
function pedir(string $url, ?string $archivo = null): array {
  $ch = curl_init($url);
  $fp = $archivo ? fopen($archivo, 'wb') : null;
  curl_setopt_array($ch, [CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 120, CURLOPT_USERAGENT => 'pilatesbio-actualizador',
    ] + ($fp ? [CURLOPT_FILE => $fp] : [CURLOPT_RETURNTRANSFER => true]));
  $cuerpo = curl_exec($ch);
  $http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch); if ($fp) fclose($fp);
  return [$http, $fp ? '' : (string)$cuerpo];
}
function borrar(string $ruta): void {
  if (!file_exists($ruta) && !is_link($ruta)) return;
  if (is_file($ruta) || is_link($ruta)) { @unlink($ruta); return; }
  foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($ruta, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f)
    $f->isDir() ? @rmdir($f->getPathname()) : @unlink($f->getPathname());
  @rmdir($ruta);
}

// Un solo proceso a la vez
$lock = fopen($base . '/pilatesbio-actualizar.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) responder(['ok' => true, 'actualizada' => false, 'msg' => 'en curso']);

$estado = is_file($estadoRuta) ? (json_decode((string)file_get_contents($estadoRuta), true) ?: []) : [];
$ahora = time();
if (($ahora - (int)($estado['comprobado'] ?? 0)) < ESPERA && !isset($_GET['ya']))
  responder(['ok' => true, 'actualizada' => false, 'version' => $estado['sha'] ?? null, 'msg' => 'comprobado hace poco']);

// 1) ¿Hay versión nueva?
// Se lee la lista de ramas del protocolo git (no gasta el límite de la API de GitHub)
[$http, $refs] = pedir('https://github.com/' . REPO . '.git/info/refs?service=git-upload-pack');
$estado['comprobado'] = $ahora;
@file_put_contents($estadoRuta, json_encode($estado));
$sha = preg_match('~([0-9a-f]{40}) refs/heads/' . preg_quote(RAMA, '~') . '\b~', $refs, $m) ? $m[1] : null;
if ($http !== 200 || !$sha) { anotar($log, "GitHub $http"); responder(['ok' => false, 'error' => "GitHub respondió $http"], 502); }
if (($estado['sha'] ?? '') === $sha && is_file($destino . '/index.html'))
  responder(['ok' => true, 'actualizada' => false, 'version' => substr($sha, 0, 7), 'msg' => 'sin cambios']);

// 2) Descargar y descomprimir
$tmp = $base . '/pilatesbio-tmp'; borrar($tmp); @mkdir($tmp, 0750, true);
[$http] = pedir('https://codeload.github.com/' . REPO . '/zip/' . $sha, $tmp . '/deploy.zip');
if ($http !== 200) { anotar($log, "zip $http"); responder(['ok' => false, 'error' => "Descarga $http"], 502); }
$zip = new ZipArchive();
if ($zip->open($tmp . '/deploy.zip') !== true) responder(['ok' => false, 'error' => 'Zip no válido'], 500);
$zip->extractTo($tmp . '/x'); $zip->close();
$raiz = glob($tmp . '/x/*', GLOB_ONLYDIR)[0] ?? null;
if (!$raiz || !is_file($raiz . '/index.html')) responder(['ok' => false, 'error' => 'El zip no contiene index.html'], 500);

// 3) Sustituir de forma atómica; la versión anterior queda en app-pilates.anterior
$nuevo = $destino . '.nuevo'; borrar($nuevo);
if (!@rename($raiz, $nuevo)) { borrar($nuevo); @mkdir($nuevo, 0755); foreach (glob($raiz . '/*') as $f) copy($f, $nuevo . '/' . basename($f)); }
$anterior = $destino . '.anterior'; borrar($anterior);
if (is_dir($destino)) rename($destino, $anterior);
rename($nuevo, $destino);
borrar($tmp);

$estado['sha'] = $sha;
@file_put_contents($estadoRuta, json_encode($estado));
anotar($log, 'actualizada a ' . substr($sha, 0, 7));
responder(['ok' => true, 'actualizada' => true, 'version' => substr($sha, 0, 7), 'msg' => 'App actualizada']);
