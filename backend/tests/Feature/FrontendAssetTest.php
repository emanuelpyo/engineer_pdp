<?php

namespace Tests\Feature;

use Tests\TestCase;

class FrontendAssetTest extends TestCase
{
    public function test_dashboard_page_serves_precompiled_app_and_no_babel_runtime(): void
    {
        $html = $this->get('/')->assertOk()->getContent();

        $this->assertStringContainsString('app/app.js', $html);
        $this->assertStringNotContainsString('vendor/babel.min.js', $html);
        $this->assertStringNotContainsString('type="text/babel"', $html);
        $this->assertStringNotContainsString('app/app.jsx', $html);
    }

    public function test_precompiled_app_is_valid_javascript(): void
    {
        $path = public_path('app/app.js');
        $this->assertFileExists($path);

        exec('node --check ' . escapeshellarg($path) . ' 2>&1', $output, $code);
        $this->assertSame(0, $code, implode("\n", $output));
    }

    public function test_csp_blocks_eval_and_inline_scripts(): void
    {
        $csp = $this->get('/')
            ->assertOk()
            ->headers->get('Content-Security-Policy');

        $this->assertNotFalse($csp);
        $this->assertMatchesRegularExpression(
            "/script-src\s+'self'(?![^;]*'unsafe-(eval|inline)')/i",
            $csp
        );
    }
}
