<?php

use Illuminate\Support\Facades\Route;

/*
 * Dashboard disajikan langsung oleh Laravel. Semua rute non-API menuju
 * satu halaman React, sementara data diambil dari /api/*.
 */
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api|up).*$');
