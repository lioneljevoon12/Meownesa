<?php

/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
| Frontend resmi memanggil API lewat proksi Next.js (/api dan /sesi/api), sehingga peramban tidak pernah memanggil
| Laravel langsung dan CORS tidak terpakai. Meski begitu, API tidak dibiarkan terbuka untuk semua origin (bawaan
| framework adalah "*"): hanya domain frontend yang boleh. Isi CORS_ALLOWED_ORIGINS (pisahkan dengan koma) bila ada
| lebih dari satu domain; kosong berarti memakai FRONTEND_URL. Token dikirim lewat header Authorization (bukan
| cookie), jadi supports_credentials sengaja mati.
*/

$asal = array_values(array_filter(array_map(
    fn (string $a) => rtrim(trim($a), '/'),
    explode(',', (string) (env('CORS_ALLOWED_ORIGINS') ?: env('FRONTEND_URL', 'http://localhost:3000'))),
)));

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    'allowed_origins' => $asal,
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Accept', 'Authorization', 'Content-Type', 'X-Requested-With', 'If-None-Match'],
    'exposed_headers' => ['ETag', 'Retry-After'],
    'max_age' => 600,
    'supports_credentials' => false,
];
