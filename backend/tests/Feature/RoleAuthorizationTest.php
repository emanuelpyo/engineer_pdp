<?php

namespace Tests\Feature;

use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RoleAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $username, string $role): array
    {
        $user = User::create([
            'username' => $username,
            'email' => $username.'@testing.local',
            'name' => $username,
            'password' => Hash::make('testing-password'),
            'is_active' => true,
        ]);
        $user->roles()->attach(Role::firstOrCreate(['name' => $role]));
        return [$user, ['Authorization' => 'Bearer '.$user->createToken($username)->plainTextToken]];
    }

    public function test_user_can_read_and_export_but_cannot_mutate(): void
    {
        [$user, $headers] = $this->user('temporary-user', 'User');
        $machine = Machine::create(['code' => 'AUTH1', 'name' => 'Auth machine', 'category' => 'Test', 'user_area' => 'QA', 'units' => 1]);

        $this->getJson('/api/machines', $headers)->assertOk();
        $this->getJson('/api/logs', $headers)->assertOk();
        $this->get('/api/export/csv', $headers)->assertOk();
        $this->postJson('/api/machines', ['code' => 'AUTH2', 'name' => 'Nope', 'category' => 'Test', 'user_area' => 'QA', 'units' => 1], $headers)->assertForbidden();
        $this->putJson('/api/machines/'.$machine->id, ['code' => 'AUTH1', 'name' => 'Nope', 'category' => 'Test', 'user_area' => 'QA', 'units' => 1], $headers)->assertForbidden();
        $this->deleteJson('/api/machines/'.$machine->id, [], $headers)->assertForbidden();
        $this->postJson('/api/reset', [], $headers)->assertForbidden();
        $this->getJson('/api/users', $headers)->assertForbidden();
        $this->postJson('/api/users', [], $headers)->assertForbidden();
    }

    public function test_reset_endpoint_is_rate_limited(): void
    {
        [, $headers] = $this->user('rate-limited-admin', 'Admin');

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/reset', [], $headers);
        }

        $this->postJson('/api/reset', [], $headers)->assertStatus(429);
    }

    public function test_admin_can_access_management_endpoint(): void
    {
        [, $headers] = $this->user('temporary-admin', 'Admin');
        $this->getJson('/api/users', $headers)->assertOk();
    }
}
