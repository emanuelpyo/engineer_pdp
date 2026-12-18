<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserApiTest extends TestCase
{
    use RefreshDatabase;

    private function userWithRole(string $username, string $role, array $extra = []): User
    {
        $user = User::factory()->create(array_merge(['username' => $username], $extra));
        $user->roles()->attach(Role::firstOrCreate(['name' => $role])->id);
        return $user;
    }

    private function headersFor(User $user): array
    {
        return ['Authorization' => 'Bearer ' . $user->createToken('api')->plainTextToken];
    }

    public function test_admin_can_list_users(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $this->userWithRole('staff1', 'User');

        $this->getJson('/api/users', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.username', 'boss');
    }

    public function test_regular_user_cannot_access_user_management(): void
    {
        $this->userWithRole('boss', 'Admin');
        $user = $this->userWithRole('staff2', 'User');

        $this->getJson('/api/users', $this->headersFor($user))->assertForbidden();
        $this->postJson('/api/users', [
            'username' => 'hacker', 'name' => 'H', 'email' => 'h@example.com',
            'password' => 'password123', 'role' => 'Admin',
        ], $this->headersFor($user))->assertForbidden();
    }

    public function test_admin_can_create_user_account(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');

        $response = $this->postJson('/api/users', [
            'username' => 'newuser',
            'name' => 'New User',
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'role' => 'User',
        ], $this->headersFor($admin));

        $response->assertCreated()->assertJsonPath('data.username', 'newuser');
        $created = User::where('username', 'newuser')->firstOrFail();
        $this->assertTrue($created->hasRole('User'));
        $this->assertTrue($created->is_active);
        $this->assertNotEquals($created->password, 'password123');
    }

    public function test_username_must_be_unique(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $this->userWithRole('taken', 'User');

        $this->postJson('/api/users', [
            'username' => 'taken', 'name' => 'Dup', 'email' => 'dup@example.com',
            'password' => 'password123', 'role' => 'User',
        ], $this->headersFor($admin))->assertUnprocessable()->assertJsonValidationErrors('username');
    }

    public function test_username_is_normalized_to_lowercase(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');

        $this->postJson('/api/users', [
            'username' => '  Mixed.Case  ',
            'name' => 'X', 'email' => 'mixed@example.com',
            'password' => 'password123', 'role' => 'User',
        ], $this->headersFor($admin))->assertCreated();

        $this->assertDatabaseHas('users', ['username' => 'mixed.case']);
    }

    public function test_user_cannot_create_admin_account(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $user = $this->userWithRole('staff3', 'User');

        $this->postJson('/api/users', [
            'username' => 'selfpromo', 'name' => 'S', 'email' => 's@example.com',
            'password' => 'password123', 'role' => 'Admin',
        ], $this->headersFor($user))->assertForbidden();

        $this->assertDatabaseMissing('users', ['username' => 'selfpromo']);
    }

    public function test_admin_can_update_username_and_reset_password(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('oldname', 'User', ['email' => 'old@example.com']);

        $this->putJson("/api/users/{$target->id}", [
            'username' => 'newname',
            'name' => 'Renamed',
            'email' => 'new@example.com',
            'password' => 'freshpassword1',
        ], $this->headersFor($admin))->assertOk();

        $fresh = User::where('username', 'newname')->firstOrFail();
        $this->assertDatabaseMissing('users', ['username' => 'oldname']);

        $this->postJson('/api/login', ['username' => 'newname', 'password' => 'freshpassword1'])->assertOk();
        $this->postJson('/api/login', ['username' => 'newname', 'password' => 'password'])->assertUnauthorized();
    }

    public function test_admin_can_update_username_containing_dot(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('olduser', 'User', ['email' => 'dot@example.com']);

        $this->putJson("/api/users/{$target->id}", [
            'username' => 'dotted.user',
            'name' => 'Dotted User',
            'email' => 'dot@example.com',
        ], $this->headersFor($admin))->assertOk();

        $this->assertDatabaseHas('users', ['id' => $target->id, 'username' => 'dotted.user']);
    }

    public function test_partial_update_keeps_other_fields(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('partial', 'User', ['name' => 'Keep Me', 'email' => 'p@example.com']);

        $this->putJson("/api/users/{$target->id}", ['is_active' => false], $this->headersFor($admin))->assertOk();

        $fresh = $target->fresh();
        $this->assertFalse($fresh->is_active);
        $this->assertSame('partial', $fresh->username);
        $this->assertSame('Keep Me', $fresh->name);
        $this->assertSame('p@example.com', $fresh->email);
    }

    public function test_deactivated_account_tokens_are_revoked(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('revoked', 'User');
        $token = $target->createToken('api')->plainTextToken;

        $this->putJson("/api/users/{$target->id}", ['is_active' => false], $this->headersFor($admin))->assertOk();

        $this->getJson('/api/user', ['Authorization' => "Bearer $token"])->assertUnauthorized();
        $this->assertDatabaseMissing(
            'personal_access_tokens',
            ['tokenable_id' => $target->id, 'tokenable_type' => User::class]
        );
    }

    public function test_password_reset_revokes_existing_tokens(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('rotated', 'User');
        $oldToken = $target->createToken('api')->plainTextToken;

        $this->putJson("/api/users/{$target->id}", ['password' => 'newpassword1'], $this->headersFor($admin))
            ->assertOk();

        $this->getJson('/api/user', ['Authorization' => "Bearer $oldToken"])->assertUnauthorized();
        $this->postJson('/api/login', ['username' => 'rotated', 'password' => 'password'])->assertUnauthorized();
        $this->postJson('/api/login', ['username' => 'rotated', 'password' => 'newpassword1'])->assertOk();
    }

    public function test_deactivated_account_cannot_login_after_reactivation_guard(): void
    {
        $admin = $this->userWithRole('boss', 'Admin');
        $target = $this->userWithRole('flap', 'User');

        $this->putJson("/api/users/{$target->id}", ['is_active' => false], $this->headersFor($admin))->assertOk();
        $this->postJson('/api/login', ['username' => 'flap', 'password' => 'password'])->assertUnauthorized();

        $this->putJson("/api/users/{$target->id}", ['is_active' => true], $this->headersFor($admin))->assertOk();
        $this->postJson('/api/login', ['username' => 'flap', 'password' => 'password'])->assertOk();
    }

    public function test_last_admin_cannot_be_deactivated_or_demoted(): void
    {
        $admin = $this->userWithRole('onlyadmin', 'Admin');

        $this->putJson("/api/users/{$admin->id}", ['is_active' => false], $this->headersFor($admin))
            ->assertUnprocessable();
        $this->putJson("/api/users/{$admin->id}", ['role' => 'User'], $this->headersFor($admin))
            ->assertUnprocessable();

        $this->assertTrue($admin->fresh()->is_active);
        $this->assertTrue($admin->fresh()->hasRole('Admin'));
    }

    public function test_admin_can_demote_admin_when_other_admin_exists(): void
    {
        $adminA = $this->userWithRole('admina', 'Admin');
        $adminB = $this->userWithRole('adminb', 'Admin');

        $this->putJson("/api/users/{$adminB->id}", ['role' => 'User'], $this->headersFor($adminA))->assertOk();
        $this->assertFalse($adminB->fresh()->hasRole('Admin'));
    }

    public function test_admin_cannot_update_own_account(): void
    {
        $admin = $this->userWithRole('selfguard', 'Admin');
        $this->putJson("/api/users/{$admin->id}", ['username' => 'hacked'], $this->headersFor($admin))->assertForbidden();
    }

    public function test_admin_cannot_delete_own_account(): void
    {
        $admin = $this->userWithRole('selfdel', 'Admin');
        $this->deleteJson("/api/users/{$admin->id}", [], $this->headersFor($admin))->assertForbidden();
    }

    public function test_admin_cannot_delete_last_admin(): void
    {
        $admin = $this->userWithRole('finaladmin', 'Admin');
        $this->deleteJson("/api/users/{$admin->id}", [], $this->headersFor($admin))->assertForbidden();
    }

    public function test_admin_can_delete_user_account_and_history_is_kept(): void
    {
        $admin = $this->userWithRole('boss2', 'Admin');
        $target = $this->userWithRole('gone', 'User');

        $this->deleteJson("/api/users/{$target->id}", [], $this->headersFor($admin))->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $target->id]);
        // Token ikut dicabut.
        $this->assertDatabaseMissing(
            'personal_access_tokens',
            ['tokenable_id' => $target->id, 'tokenable_type' => User::class]
        );
    }
}
