<?php
/**
 * PilatesBio Studio · actualizador automático
 * GitHub llama a este archivo al publicar en la rama "deploy".
 * Descarga la rama, la descomprime y sustituye /app-pilates/ de forma atómica.
 * La configuración (token y secreto) vive FUERA de httpdocs: ../../pilatesbio-config.php
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

$cfgRuta = dirname(__DIR__, 2) . '/pilatesbio-config.php';
if (!is_file($cfgRuta)) { http_response_code(500); exit(json_encode(['ok' => false, 'error' => 'Falta pilatesbio-config.php'])); }
$cfg = require $cfgRuta;

$destino = dirname(__DIR__) . '/' . ($cfg['carpeta'] ?? 'app-pilates');
$log = dirname(__DIR__, 2) . '/pilatesbio-actualizar.log';
$anotar = function (string $m) use ($log) { @file_put_contents($log, date('c') . ' ' . $m . "\n", FILE_APPEND); };
$salir = function (int $code, array $r) use ($anotar) { $anotar(json_encode($r)); http_response_code($code); exit(json_encode($r)); };

// 1) Autorización: firma de GitHub (webhook) o clave manual (?clave=...)
$cuerpo = file_get_contents('php://input') ?: '';
$firma = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
$manual = isset($_GET['clave']) && hash_equals($cfg['secreto'], (string)$_GET['clave']);
$webhook = $firma !== '' && hash_equals('sha256=' . hash_hmac('sha256', $cuerpo, $cfg['secreto']), $firma);
if (!$manual && !$webhook) $salir(403, ['ok' => false, 'error' => 'No autorizado']);

if ($webhook) {
  $evento = $_SERVER['HTTP_X_GITHUB_EVENT'] ?? '';
  if ($evento === 'ping') $salir(200, ['ok' => true, 'msg' => 'ping recibido']);
  $datos = json_decode($cuerpo, true);
  if ($evento !== 'push' || ($datos['ref'] ?? '') !== 'refs/heads/' . $cfg['rama']) $salir(200, ['ok' => true, 'msg' => 'ignorado (no es la rama ' . $cfg['rama'] . ')']);
}

// 2) Descargar la rama como zip
$tmp = dirname(__DIR__, 2) . '/pilatesbio-tmp';
@mkdir($tmp, 0750, true);
$zipRuta = $tmp . '/deploy.zip';
$ch = curl_init("https://api.github.com/repos/{$cfg['repo']}/zipball/{$cfg['rama']}");
$fp = fopen($zipRuta, 'wb');
curl_setopt_array($ch, [CURLOPT_FILE => $fp, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 120, CURLOPT_USERAGENT => 'pilatesbio-actualizador',
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $cfg['token'], 'Accept: application/vnd.github+json', 'X-GitHub-Api-Version: 2022-11-28']]);
curl_exec($ch);
$http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch); fclose($fp);
if ($http !== 200) $salir(502, ['ok' => false, 'error' => "GitHub respondió $http $err (¿token caducado o sin permiso?)"]);

// 3) Descomprimir en una carpeta nueva
$zip = new ZipArchive();
if ($zip->open($zipRuta) !== true) $salir(500, ['ok' => false, 'error' => 'Zip no válido']);
$nuevo = $destino . '.nuevo';
borrar($nuevo);
$extr = $tmp . '/extraido';
borrar($extr);
$zip->extractTo($extr); $zip->close(); @unlink($zipRuta);
$raiz = glob($extr . '/*', GLOB_ONLYDIR)[0] ?? null; // GitHub mete todo en "propietario-repo-sha/"
if (!$raiz || !is_file($raiz . '/index.html')) $salir(500, ['ok' => false, 'error' => 'El zip no contiene index.html']);
rename($raiz, $nuevo);
borrar($extr);

// 4) Sustituir de forma atómica y conservar la versión anterior
$anterior = $destino . '.anterior';
borrar($anterior);
if (is_dir($destino)) rename($destino, $anterior);
rename($nuevo, $destino);
$salir(200, ['ok' => true, 'msg' => 'App actualizada', 'archivos' => count(glob($destino . '/*'))]);

function borrar(string $ruta): void {
  if (!file_exists($ruta)) return;
  if (is_file($ruta) || is_link($ruta)) { @unlink($ruta); return; }
  foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($ruta, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f)
    $f->isDir() ? @rmdir($f->getPathname()) : @unlink($f->getPathname());
  @rmdir($ruta);
}
