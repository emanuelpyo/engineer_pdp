<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(DefaultDataSeeder::class);

        $adminRole = Role::firstOrCreate(['name' => 'Admin']);
        $userRole = Role::firstOrCreate(['name' => 'User']);

        // Seeder bersifat idempoten: akun yang sudah ada tidak pernah diubah,
        // jadi `db:seed` tidak bisa mengembalikan password ke nilai bawaan.
        $this->createAccountIfMissing('admin', 'admin@example.com', 'Engineering Admin', $adminRole->id, 'SEED_ADMIN_PASSWORD');
        $this->createAccountIfMissing('user', 'user@example.com', 'Engineering User', $userRole->id, 'SEED_USER_PASSWORD');
    }

    private function createAccountIfMissing(string $username, string $email, string $name, int $roleId, string $passwordEnv): void
    {
        $exists = User::where('email', $email)->orWhere('username', $username)->exists();

        if ($exists) {
            return;
        }

        // Password awal acak. Bisa ditentukan lewat env untuk otomasi,
        // tetapi tidak ada nilai statis yang bisa ditebak di source code.
        $password = (string) (env($passwordEnv) ?: Str::password(16));

        $user = User::create([
            'username' => $username,
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'is_active' => true,
        ]);
        $user->roles()->attach($roleId);

        $this->command?->warn("Akun {$username} dibuat dengan password sementara: {$password}");
        $this->command?->warn('Simpan password itu dan ganti setelah login pertama.');
    }
}
