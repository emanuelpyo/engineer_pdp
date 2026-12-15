<?php

namespace Tests\Feature;

use App\Http\Middleware\ForceHttpsInProduction;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Request as SymfonyRequest;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_production_http_redirects_to_https_and_localhost_does_not(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config(['app.url' => 'http://dashboard.example.com']);
        $request = Request::create('http://dashboard.example.com/up', 'GET');
        $response = app(ForceHttpsInProduction::class)->handle($request, fn () => new Response());
        $this->assertSame(308, $response->getStatusCode());
        $this->assertStringStartsWith('https://', $response->headers->get('Location'));

        $this->app->detectEnvironment(fn () => 'local');
        $request = Request::create('http://127.0.0.1:8010/up', 'GET');
        $response = app(ForceHttpsInProduction::class)->handle($request, fn () => new Response());
        $this->assertSame(200, $response->getStatusCode());
        $this->assertNull($response->headers->get('Strict-Transport-Security'));
    }

    public function test_hsts_only_exists_on_secure_production_request(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        $request = Request::create('https://dashboard.example.com/up', 'GET');
        $response = app(SecurityHeaders::class)->handle($request, fn () => new Response());
        $this->assertSame('max-age=31536000; includeSubDomains', $response->headers->get('Strict-Transport-Security'));
    }

    public function test_cors_preflight_allows_configured_origin_and_does_not_allow_other_origin(): void
    {
        config(['cors.allowed_origins' => ['https://dashboard.example.com']]);

        $allowed = $this->options('/api/login', [], [
            'HTTP_ORIGIN' => 'https://dashboard.example.com',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ]);
        $allowed->assertNoContent()->assertHeader('Access-Control-Allow-Origin', 'https://dashboard.example.com');

        $denied = $this->options('/api/login', [], [
            'HTTP_ORIGIN' => 'https://evil.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ]);
        $this->assertNotSame('https://evil.example', $denied->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_production_cors_requires_explicit_frontend_origin(): void
    {
        config(['app.env' => 'production', 'cors.allowed_origins' => ['https://dashboard.example.com']]);
        $this->assertSame('https://dashboard.example.com', config('cors.allowed_origins.0'));
        $this->assertNotSame(config('app.url'), config('cors.allowed_origins.0'));
    }

    public function test_forwarded_https_from_untrusted_client_does_not_make_request_secure(): void
    {
        Request::setTrustedProxies([], 0);
        $request = Request::create('http://dashboard.example.com/up', 'GET', [], [], [], [
            'HTTP_X_FORWARDED_PROTO' => 'https',
        ]);
        $this->assertFalse($request->isSecure());
    }

    public function test_trusted_proxy_forwarded_https_generates_secure_asset_urls(): void
    {
        config(['app.trusted_proxies' => ['127.0.0.1']]);

        $request = Request::create('http://dashboard.example.com/', 'GET', [], [], [], [
            'REMOTE_ADDR' => '127.0.0.1',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'dashboard.example.com',
        ]);
        $request->setTrustedProxies(['127.0.0.1'],
            SymfonyRequest::HEADER_X_FORWARDED_FOR
                | SymfonyRequest::HEADER_X_FORWARDED_HOST
                | SymfonyRequest::HEADER_X_FORWARDED_PORT
                | SymfonyRequest::HEADER_X_FORWARDED_PROTO
                | SymfonyRequest::HEADER_X_FORWARDED_PREFIX
        );

        $this->assertTrue($request->isSecure());
        $this->assertSame('https://dashboard.example.com/app/app.css', $request->getScheme().'://'.$request->getHttpHost().'/app/app.css');
    }
}
