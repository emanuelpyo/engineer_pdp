<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Console\Commands\AdminReset;

Artisan::command('inspire', function () {
    // original inspire command

    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('admin:reset', function () {
    // interactive admin creation / password reset
    $email = $this->ask('Enter admin email');
    $user = \App\Models\User::where('email', $email)->first();
    if (! $user) {
        $this->info('Admin user not found. Creating new admin account.');
        $name = $this->ask('Enter admin name', 'Admin User');
        // password loop
        while (true) {
            $pwd = $this->secret('Enter new password');
            $confirm = $this->secret('Confirm password');
            if ($pwd !== $confirm) {
                $this->error('Passwords do not match.');
                continue;
            }
            if (strlen($pwd) < 8 || !preg_match('/[a-zA-Z]/', $pwd) || !preg_match('/[0-9]/', $pwd)) {
                $this->error('Password must be at least 8 characters, include letters and numbers.');
                continue;
            }
            $password = $pwd;
            break;
        }
        $user = \App\Models\User::create([
            'name' => $name,
            'email' => $email,
            'password' => \Illuminate\Support\Facades\Hash::make($password),
        ]);
    } else {
        $this->info('Admin user found. Resetting password.');
        while (true) {
            $pwd = $this->secret('Enter new password');
            $confirm = $this->secret('Confirm password');
            if ($pwd !== $confirm) {
                $this->error('Passwords do not match.');
                continue;
            }
            if (strlen($pwd) < 8 || !preg_match('/[a-zA-Z]/', $pwd) || !preg_match('/[0-9]/', $pwd)) {
                $this->error('Password must be at least 8 characters, include letters and numbers.');
                continue;
            }
            $password = $pwd;
            break;
        }
        $user->password = \Illuminate\Support\Facades\Hash::make($password);
        $user->save();
    }
    // ensure admin role attached
    $adminRole = \App\Models\Role::firstOrCreate(['name' => 'Admin']);
    $user->roles()->syncWithoutDetaching([$adminRole->id]);
    $this->info('Admin account ready.');
})->purpose('Create or reset the Admin user');
