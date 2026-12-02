<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Models\Role;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class AdminReset extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'admin:reset';

    /**
     * The console command description.
     */
    protected $description = 'Create or reset the Admin user with a new password';

    public function handle()
    {
        $email = $this->ask('Enter admin email');
        $user = User::where('email', $email)->first();
        if (! $user) {
            $this->info("Admin user not found. Creating new admin account.");
            $name = $this->ask('Enter admin name', 'Admin User');
            $password = $this->askPassword();
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make($password),
            ]);
        } else {
            $this->info("Admin user found. Resetting password.");
            $password = $this->askPassword();
            $user->password = Hash::make($password);
            $user->save();
        }
        // ensure admin role attached
        $adminRole = Role::firstOrCreate(['name' => 'Admin']);
        $user->roles()->syncWithoutDetaching([$adminRole->id]);
        $this->info('Admin account ready.');
        return 0;
    }

    private function askPassword(): string
    {
        while (true) {
            $pwd = $this->secret('Enter new password');
            $confirm = $this->secret('Confirm password');
            if ($pwd !== $confirm) {
                $this->error('Passwords do not match.');
                continue;
            }
            if (! $this->validateStrength($pwd)) {
                $this->error('Password must be at least 8 characters, include letters and numbers.');
                continue;
            }
            return $pwd;
        }
    }

    private function validateStrength(string $pwd): bool
    {
        return strlen($pwd) >= 8 && preg_match('/[a-zA-Z]/', $pwd) && preg_match('/[0-9]/', $pwd);
    }
}
