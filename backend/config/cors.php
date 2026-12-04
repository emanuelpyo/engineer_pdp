<?php

$frontendOrigin = env('FRONTEND_ORIGIN');

if (env('APP_ENV', 'production') === 'production' && ! $frontendOrigin) {
    throw new RuntimeException('FRONTEND_ORIGIN must be configured in production.');
}

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    'allowed_origins' => env('APP_ENV', 'production') === 'local'
        ? ['http://127.0.0.1:8010', 'http://localhost:8010']
        : [$frontendOrigin],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
