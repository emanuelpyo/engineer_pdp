<?php

namespace Tests\Feature;

use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MachineApiTest extends TestCase
{
    use RefreshDatabase;

    private function userWithRole(string $email, string $role): User
    {
        $user = User::factory()->create(['email' => $email]);
        $role = Role::firstOrCreate(['name' => $role]);
        $user->roles()->attach($role);
        return $user;
    }

    private function headersFor(User $user): array
    {
        return ['Authorization' => 'Bearer ' . $user->createToken('api')->plainTextToken];
    }

    private function machine(array $attributes = []): Machine
    {
        return Machine::create(array_merge([
            'code' => uniqid('M_'),
            'name' => 'Test Machine',
            'category' => 'Category',
            'user_area' => 'Area',
            'units' => 1,
        ], $attributes));
    }

    public function test_user_can_list_machines_but_cannot_create(): void
    {
        $this->machine();
        $user = $this->userWithRole('user@example.com', 'User');
        $this->getJson('/api/machines', $this->headersFor($user))->assertOk();
        $this->postJson('/api/machines', [], $this->headersFor($user))->assertForbidden();
    }

    public function test_admin_can_create_and_update_machine(): void
    {
        $admin = $this->userWithRole('admin2@example.com', 'Admin');
        $response = $this->postJson('/api/machines', [
            'code' => 'NEW1',
            'name' => 'New Machine',
            'category' => 'Cat',
            'user_area' => 'Area',
            'units' => 2,
        ], $this->headersFor($admin));
        $response->assertCreated()->assertJsonPath('data.code', 'NEW1');
        $machine = Machine::where('code', 'NEW1')->firstOrFail();
        $this->putJson("/api/machines/{$machine->id}", ['code' => 'NEW1', 'name' => 'Updated', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 3, 'lock_version' => 0], $this->headersFor($admin))->assertOk();
        $this->assertDatabaseHas('machines', ['code' => 'NEW1', 'name' => 'Updated', 'units' => 3]);
    }

    public function test_stale_machine_update_is_rejected_instead_of_overwriting(): void
    {
        $admin = $this->userWithRole('admin3@example.com', 'Admin');
        $machine = $this->machine(['code' => 'LCK1']);
        $base = ['code' => 'LCK1', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 1];

        $this->putJson("/api/machines/{$machine->id}", array_merge($base, [
            'name' => 'Edit Admin A',
            'lock_version' => 0,
        ]), $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('data.lock_version', 1);

        // Admin B masih memegang versi 0: harus ditolak, bukan menimpa diam-diam.
        $this->putJson("/api/machines/{$machine->id}", array_merge($base, [
            'name' => 'Edit Admin B',
            'lock_version' => 0,
        ]), $this->headersFor($admin))
            ->assertStatus(409);

        $fresh = $machine->fresh();
        $this->assertSame('Edit Admin A', $fresh->name);
        $this->assertSame(1, $fresh->lock_version);

        // Setelah memuat versi terbaru, Admin B bisa menyimpan.
        $this->putJson("/api/machines/{$machine->id}", array_merge($base, [
            'name' => 'Edit Admin B',
            'lock_version' => 1,
        ]), $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('data.lock_version', 2);

        $this->assertSame('Edit Admin B', $machine->fresh()->name);
    }

    public function test_update_without_lock_version_is_rejected(): void
    {
        $admin = $this->userWithRole('admin4@example.com', 'Admin');
        $machine = $this->machine(['code' => 'LCK2']);
        $payload = ['code' => 'LCK2', 'name' => 'Tanpa Versi', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 1];

        $this->putJson("/api/machines/{$machine->id}", $payload, $this->headersFor($admin))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('lock_version');

        // PATCH memakai handler yang sama dan tidak boleh melewati validasi.
        $this->patchJson("/api/machines/{$machine->id}", $payload, $this->headersFor($admin))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('lock_version');

        // Nilai versi negatif ditolak, bukan dianggap versi 0.
        $this->putJson("/api/machines/{$machine->id}", array_merge($payload, ['lock_version' => -1]), $this->headersFor($admin))
            ->assertUnprocessable();

        $this->assertSame('Test Machine', $machine->fresh()->name);
        $this->assertSame(0, $machine->fresh()->lock_version);
    }

    public function test_admin_can_delete_machine(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin2@example.com', 'Admin');
        $this->deleteJson("/api/machines/{$machine->id}", [], $this->headersFor($admin))->assertOk();
        $this->assertDatabaseMissing('machines', ['id' => $machine->id]);
    }

    public function test_user_cannot_update_or_delete_machine(): void
    {
        $machine = $this->machine();
        $user = $this->userWithRole('user@example.com', 'User');
        $this->putJson("/api/machines/{$machine->id}", ['code' => $machine->code, 'name' => 'Hax', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 1], $this->headersFor($user))->assertForbidden();
        $this->deleteJson("/api/machines/{$machine->id}", [], $this->headersFor($user))->assertForbidden();
    }

    public function test_machine_list_search_and_pagination(): void
    {
        foreach (['ALPHA', 'BETA', 'GAMMA'] as $code) $this->machine(['code' => $code]);
        $admin = $this->userWithRole('admin@example.com', 'Admin');
        $response = $this->getJson('/api/machines?search=beta&page=1', $this->headersFor($admin))->assertOk();
        $this->assertSame(1, $response->json('meta.total'));
        $this->assertSame('BETA', $response->json('data.0.code'));
    }

    public function test_update_without_is_pm_keeps_existing_flag(): void
    {
        $admin = $this->userWithRole('admin4@example.com', 'Admin');
        $machine = $this->machine(['is_pm' => true]);

        $this->putJson("/api/machines/{$machine->id}", [
            'code' => $machine->code,
            'name' => 'Renamed',
            'category' => 'Category',
            'user_area' => 'Area',
            'units' => 2,
            'lock_version' => 0,
        ], $this->headersFor($admin))->assertOk();

        $this->assertTrue($machine->fresh()->is_pm);
    }

    public function test_machine_code_is_normalized(): void
    {
        $admin = $this->userWithRole('admin5@example.com', 'Admin');

        $this->postJson('/api/machines', [
            'code' => '  mix 9 ',
            'name' => '  Mesin Mixing  ',
            'category' => 'Mixing',
            'user_area' => 'MIXING',
            'units' => '3',
        ], $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.code', 'MIX 9')
            ->assertJsonPath('data.name', 'Mesin Mixing')
            ->assertJsonPath('data.units', 3);
    }

    public function test_deleting_machine_removes_its_breakdown_logs(): void
    {
        $machine = $this->machine();
        BreakdownLog::create([
            'id' => 'BD-CASCADE-1',
            'machine_id' => $machine->id,
            'date' => '2026-02-01',
            'category' => 'Mekanikal',
            'issue' => 'Issue',
            'action' => 'Action',
            'downtime' => 2,
            'technician' => 'Tech',
            'status' => 'Closed',
        ]);
        $admin = $this->userWithRole('admin6@example.com', 'Admin');

        $this->deleteJson("/api/machines/{$machine->id}", [], $this->headersFor($admin))->assertOk();

        $this->assertDatabaseMissing('breakdown_logs', ['id' => 'BD-CASCADE-1']);
    }
}
