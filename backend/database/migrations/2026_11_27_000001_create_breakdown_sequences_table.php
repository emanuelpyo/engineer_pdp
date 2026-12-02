<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('breakdown_sequences', function (Blueprint $table) {
            $table->unsignedInteger('year')->primary();
            $table->unsignedInteger('next_number')->default(1);
        });

        // Ambil ID lama dan hitung nomor terbesar per tahun. Diproses di PHP
        // agar migrasi tetap jalan di PostgreSQL dan SQLite untuk test.
        $rows = DB::table('breakdown_logs')->where('id', 'like', 'BD-%')->pluck('id');

        $maxByYear = [];
        foreach ($rows as $id) {
            if (preg_match('/^BD-(\d{4})-(\d+)$/', (string) $id, $m)) {
                $year = (int) $m[1];
                $number = (int) $m[2];
                $maxByYear[$year] = max($maxByYear[$year] ?? 0, $number);
            }
        }

        foreach ($maxByYear as $year => $max) {
            DB::table('breakdown_sequences')->insert([
                'year' => $year,
                'next_number' => $max + 1,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('breakdown_sequences');
    }
};
