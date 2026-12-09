<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('maintenance_histories', function (Blueprint $table): void {
            $table->text('result')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('maintenance_histories', function (Blueprint $table): void {
            $table->dropColumn('result');
        });
    }
};
