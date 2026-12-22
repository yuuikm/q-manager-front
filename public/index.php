<?php

declare(strict_types=1);

$seoApi = rtrim(getenv('SEO_API_URL') ?: 'https://back.q-manager.kz/api/seo', '/');
$cacheDir = __DIR__ . '/seo-cache';
$pageTtl = 600;
$sitemapTtl = 3600;

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

function seo_fetch(string $url, string $cacheFile, int $ttl): ?string
{
    if (is_file($cacheFile) && filemtime($cacheFile) > time() - $ttl) {
        return file_get_contents($cacheFile) ?: null;
    }

    $body = null;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 2,
            CURLOPT_TIMEOUT => 3,
            CURLOPT_HTTPHEADER => ['Accept: application/json, application/xml'],
        ]);
        $result = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        $body = $result !== false && $code === 200 ? $result : null;
    } else {
        $context = stream_context_create(['http' => ['timeout' => 3, 'ignore_errors' => false]]);
        $result = @file_get_contents($url, false, $context);
        $body = $result !== false ? $result : null;
    }

    if ($body !== null) {
        if (!is_dir(dirname($cacheFile))) {
            @mkdir(dirname($cacheFile), 0755, true);
        }
        @file_put_contents($cacheFile, $body, LOCK_EX);
        return $body;
    }

    return is_file($cacheFile) ? (file_get_contents($cacheFile) ?: null) : null;
}

if ($path === '/sitemap.xml') {
    $xml = seo_fetch($seoApi . '/sitemap.xml', $cacheDir . '/sitemap.xml', $sitemapTtl);
    if ($xml === null) {
        http_response_code(503);
        exit;
    }
    header('Content-Type: application/xml; charset=UTF-8');
    header('Cache-Control: public, max-age=3600');
    echo $xml;
    exit;
}

$html = file_get_contents(__DIR__ . '/index.html');
$raw = seo_fetch(
    $seoApi . '/page?path=' . rawurlencode($path),
    $cacheDir . '/page-' . md5($path) . '.json',
    $pageTtl
);
$seo = $raw ? json_decode($raw, true) : null;

if (is_array($seo) && isset($seo['head'], $seo['html'])) {
    $html = preg_replace('#\s*<title>.*?</title>#s', '', $html, 1);
    $html = preg_replace('#\s*<meta data-seo[^>]*>#', '', $html);
    $html = str_replace('</head>', '    ' . $seo['head'] . "\n  </head>", $html);
    $html = str_replace('<div id="root"></div>', '<div id="root">' . $seo['html'] . '</div>', $html);
    http_response_code((int) ($seo['status'] ?? 200));
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache, must-revalidate');
echo $html;
