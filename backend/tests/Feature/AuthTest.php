<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(string $username, string $role, array $extra = []): User
    {
        $user = User::factory()->create(array_merge(['username' => $username], $extra));
        $user->roles()->attach(Role::firstOrCreate(['name' => $role])->id);
        return $user;
    }

    public function test_user_can_login_with_username(): void
    {
        $user = $this->createUser('loginuser', 'User');
        $response = $this->postJson('/api/login', [
            'username' => 'loginuser',
            'password' => 'password',
        ]);
        $response->assertOk()->assertJsonPath('token', fn ($token) => is_string($token));
        $response->assertJsonPath('user.username', 'loginuser');
    }

    public function test_login_is_case_insensitive_on_username(): void
    {
        $this->createUser('caseuser', 'User');
        $this->postJson('/api/login', [
            'username' => 'CASEUSER',
            'password' => 'password',
        ])->assertOk();
    }

    public function test_api_request_without_token_returns_401_not_redirect(): void
    {
        // Request tanpa Accept: application/json pun tidak boleh memicu redirect
        // ke route web "login" (yang tidak ada) dan berakhir 500.
        $response = $this->get('/api/machines');

        $response->assertStatus(401);
    }

    public function test_wrong_password_returns_generic_401(): void
    {
        $this->createUser('baduser', 'User');
        $response = $this->postJson('/api/login', [
            'username' => 'baduser',
            'password' => 'wrong',
        ]);
        $response->assertUnauthorized()->assertJsonPath('message', 'Username atau password salah.');
    }

    public function test_unknown_username_returns_same_generic_401(): void
    {
        $this->createUser('existing', 'User');
        $response = $this->postJson('/api/login', [
            'username' => 'ghost_user',
            'password' => 'password',
        ]);
        $response->assertUnauthorized()->assertJsonPath('message', 'Username atau password salah.');
    }

    public function test_deactivated_account_cannot_login(): void
    {
        $user = $this->createUser('offuser', 'User');
        $user->update(['is_active' => false]);
        $this->postJson('/api/login', [
            'username' => 'offuser',
            'password' => 'password',
        ])->assertUnauthorized();
    }

    public function test_deactivated_account_old_token_is_rejected_and_revoked(): void
    {
        $user = $this->createUser('offuser2', 'User');
        $token = $user->createToken('api')->plainTextToken;

        // Sebelum dinonaktifkan, token masih valid.
        $this->getJson('/api/user', ['Authorization' => "Bearer $token"])->assertOk();

        $user->update(['is_active' => false]);

        // Token lama ditolak, dan dicabut oleh middleware.
        $this->getJson('/api/user', ['Authorization' => "Bearer $token"])->assertUnauthorized();
        $this->assertDatabaseMissing(
            'personal_access_tokens',
            ['tokenable_id' => $user->id, 'tokenable_type' => User::class]
        );
    }

    public function test_authenticated_user_can_get_profile(): void
    {
        $user = $this->createUser('profileuser', 'Admin');
        $token = $user->createToken('api')->plainTextToken;
        $response = $this->getJson('/api/user', ['Authorization' => "Bearer $token"]);
        $response->assertOk()->assertJsonPath('data.username', 'profileuser');
    }

    public function test_logout_revokes_token(): void
    {
        $user = $this->createUser('logoutuser', 'User');
        $token = $user->createToken('api')->plainTextToken;
        $this->postJson('/api/logout', [], ['Authorization' => "Bearer $token"])->assertOk();
        $this->getJson('/api/user', ['Authorization' => "Bearer $token"])->assertUnauthorized();
    }

    public function test_unauthenticated_user_cannot_access_user_endpoint(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_login_is_throttled_by_username(): void
    {
        $this->createUser('throttleuser', 'User');

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'username' => 'throttleuser',
                'password' => 'wrong',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/login', [
            'username' => 'throttleuser',
            'password' => 'wrong',
        ])->assertStatus(429);
    }
}
