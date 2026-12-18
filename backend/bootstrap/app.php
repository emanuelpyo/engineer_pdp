<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Symfony\Component\HttpFoundation\Request as SymfonyRequest;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(
            array_values(array_filter(array_map(
                'trim',
                explode(',', env('TRUSTED_PROXIES', '127.0.0.1,::1'))
            ))),
            SymfonyRequest::HEADER_X_FORWARDED_FOR
                | SymfonyRequest::HEADER_X_FORWARDED_HOST
                | SymfonyRequest::HEADER_X_FORWARDED_PORT
                | SymfonyRequest::HEADER_X_FORWARDED_PROTO
                | SymfonyRequest::HEADER_X_FORWARDED_PREFIX
        );
        $middleware->alias([
            'ensure-active' => \App\Http\Middleware\EnsureUserActive::class,
            'locale' => \App\Http\Middleware\SetLocale::class,
        ]);
        $middleware->append(\App\Http\Middleware\ForceHttpsInProduction::class);
        $middleware->append(\App\Http\Middleware\SecurityHeaders::class);

        // Request API tanpa token harus 401 JSON, bukan redirect ke route web
        // "login" yang tidak ada.
        $middleware->redirectGuestsTo(fn ($request) => $request->is('api/*') ? null : '/');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn ($request, $exception) => $request->is('api/*') || $request->expectsJson());
    })->create();
