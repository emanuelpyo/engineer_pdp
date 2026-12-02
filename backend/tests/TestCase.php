<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * Sanctum menyimpan user yang sudah terautentikasi di guard.
     * Server asli memakai proses baru tiap request, sedangkan test berbagi app,
     * jadi guard harus dilupakan setelah request agar request berikutnya
     * memakai token (atau actingAs) yang baru.
     */
    public function call($method, $uri, $parameters = [], $cookies = [], $files = [], $server = [], $content = null)
    {
        try {
            return parent::call($method, $uri, $parameters, $cookies, $files, $server, $content);
        } finally {
            $this->app['auth']->forgetGuards();
        }
    }
}
