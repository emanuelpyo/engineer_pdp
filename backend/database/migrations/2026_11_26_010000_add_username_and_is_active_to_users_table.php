<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 50)->nullable()->after('name');
            $table->boolean('is_active')->default(true)->after('password');
        });

        // Akun lama dimigrasikan: username diambil dari bagian depan email.
        // Dikerjakan per baris supaya tidak ada tabrakan unik yang tak terduga.
        $users = DB::table('users')->orderBy('id')->get(['id', 'username', 'email']);
        foreach ($users as $u) {
            $username = $u->username ?? strtolower(explode('@', $u->email, 2)[0]);
            if (strlen($username) > 50) {
                $username = substr($username, 0, 50);
            }
            DB::table('users')->where('id', $u->id)->update(['username' => $username]);
        }

        DB::table('users')->whereNull('username')->update(['username' => 'user']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 50)->unique()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'is_active']);
        });
    }
};
