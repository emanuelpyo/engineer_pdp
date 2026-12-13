<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MachineController;
use App\Http\Controllers\LogController;
use App\Http\Controllers\KpiController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\ResetController;
use App\Http\Controllers\ImportLogController;
use App\Http\Controllers\MaintenanceController;

Route::post('/login', [AuthController::class, 'login'])->middleware(['locale', 'throttle:login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware(['auth:sanctum', 'ensure-active']);

Route::middleware(['locale', 'auth:sanctum', 'ensure-active', 'throttle:api'])->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::patch('/user/locale', [AuthController::class, 'updateLocale']);

    // Import harus didaftarkan sebelum apiResource('logs') agar tidak tertangkap
    // oleh route /logs/{log}.
    Route::middleware('can:admin')->group(function () {
        Route::post('logs/import/preview', [ImportLogController::class, 'preview']);
        Route::post('logs/import', [ImportLogController::class, 'store']);
        Route::get('logs/import/template/{format?}', [ImportLogController::class, 'template']);
    });

    Route::apiResource('machines', MachineController::class);
    Route::apiResource('logs', LogController::class);
    Route::delete('logs', [LogController::class, 'bulkDelete']);
    Route::delete('maintenance', [MaintenanceController::class, 'bulkDelete']);
    Route::apiResource('maintenance', MaintenanceController::class)->only(['index', 'show', 'store', 'update']);
    Route::get('/kpi', [KpiController::class, 'index']);
    Route::get('/export/csv', [ExportController::class, 'csv']);
    Route::get('/export/xlsx', [ExportController::class, 'xlsx']);
    Route::post('/reset', [ResetController::class, 'reset'])->middleware(['can:admin', 'throttle:sensitive']);

    // Manajemen akun: Admin saja (ditegakkan oleh UserPolicy + FormRequest).
    Route::middleware('can:admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });
});
