<?php

namespace Tests\Feature;

use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_db_seed_does_not_reset_existing_password(): void
    {
        $admin = User::create([
            'username' => 'admin',
            'name' => 'Engineering Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('password-yang-sudah-diganti'),
            'is_active' => true,
        ]);
        $admin->roles()->attach(Role::firstOrCreate(['name' => 'Admin'])->id);

        $this->seed();

        $admin->refresh();
        $this->assertTrue(Hash::check('password-yang-sudah-diganti', $admin->password));
        $this->assertFalse(Hash::check('admin123', $admin->password));
    }

    public function test_db_seed_does_not_restore_role_of_existing_account(): void
    {
        $user = User::create([
            'username' => 'admin',
            'name' => 'Old Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret-password'),
            'is_active' => true,
        ]);
        $user->roles()->attach(Role::firstOrCreate(['name' => 'User'])->id);

        $this->seed();

        $this->assertSame(['User'], $user->fresh()->roles->pluck('name')->all());
    }

    public function test_seed_creates_accounts_without_static_password(): void
    {
        $this->seed();

        $admin = User::where('username', 'admin')->firstOrFail();
        $user = User::where('username', 'user')->firstOrFail();

        $this->assertFalse(Hash::check('admin123', $admin->password));
        $this->assertFalse(Hash::check('user123', $user->password));
        $this->assertTrue($admin->hasRole('Admin'));
        $this->assertTrue($user->hasRole('User'));
    }

    public function test_reseeding_does_not_overwrite_edited_machine_data(): void
    {
        $this->seed();
        $machine = Machine::where('code', 'G1')->firstOrFail();
        $machine->update(['name' => 'Nama Setelah Diedit Admin']);
        $before = Machine::count();

        $this->seed();

        $this->assertSame($before, Machine::count());
        $this->assertSame('Nama Setelah Diedit Admin', $machine->fresh()->name);
    }
}
