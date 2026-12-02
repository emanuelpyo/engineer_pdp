<?php

namespace Tests\Feature;

use App\Models\Machine;
use App\Models\MaintenanceHistory;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MaintenanceHistoryTest extends TestCase
{
    use RefreshDatabase;

    private function userWithRole(string $username, string $role, string $name = 'Test User'): User
    {
        $user = User::factory()->create([
            'username' => $username,
            'name' => $name,
            'email' => $username . '@example.com',
        ]);
        $user->roles()->attach(Role::firstOrCreate(['name' => $role]));

        return $user;
    }

    private function headersFor(User $user): array
    {
        return ['Authorization' => 'Bearer ' . $user->createToken('api')->plainTextToken];
    }

    private function machine(): Machine
    {
        return Machine::create([
            'code' => 'MH-' . strtoupper(substr(uniqid(), -5)),
            'name' => 'Mesin Uji',
            'category' => 'Mekanikal',
            'user_area' => 'AREA',
            'units' => 1,
        ]);
    }

    private function payload(Machine $machine, array $overrides = []): array
    {
        return array_merge([
            'machine_code' => $machine->code,
            'technician' => 'Budi',
            'performed_at' => '2026-11-20 09:30',
            'activity_type' => 'Preventive',
            'description' => 'Ganti oli gearbox',
            'status_before' => 'Running',
            'status_after' => 'Running',
            'work_status' => 'Completed',
            'notes' => 'Selesai sesuai jadwal',
        ], $overrides);
    }

    public function test_user_can_list_but_cannot_create_or_update(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');
        $created = $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($admin))
            ->assertCreated()
            ->json('data');

        $user = $this->userWithRole('user', 'User');

        $this->getJson('/api/maintenance', $this->headersFor($user))
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($user))->assertForbidden();

        $this->putJson('/api/maintenance/' . $created['id'], $this->payload($machine), $this->headersFor($user))
            ->assertForbidden();
    }

    public function test_admin_create_records_creator_and_machine_snapshot(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin', 'Admin Satu');

        $response = $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.machine_code', $machine->code)
            ->assertJsonPath('data.machine_name', $machine->name)
            ->assertJsonPath('data.created_by_name', 'Admin Satu')
            ->assertJsonPath('data.work_status', 'Completed')
            ->assertJsonPath('data.code', 'MH-0001');

        $this->assertDatabaseHas('maintenance_histories', [
            'id' => $response->json('data.id'),
            'machine_code' => $machine->code,
            'created_by' => $admin->id,
            'created_by_name' => 'Admin Satu',
        ]);
    }

    public function test_admin_update_records_updater_and_keeps_creator(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin', 'Admin Satu');
        $editor = $this->userWithRole('admin2', 'Admin', 'Admin Dua');

        $created = $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($admin))
            ->assertCreated()
            ->json('data');

        $this->putJson('/api/maintenance/' . $created['id'], $this->payload($machine, [
            'work_status' => 'In Progress',
            'status_after' => 'Warning',
        ]), $this->headersFor($editor))
            ->assertOk()
            ->assertJsonPath('data.work_status', 'In Progress')
            ->assertJsonPath('data.created_by_name', 'Admin Satu')
            ->assertJsonPath('data.updated_by_name', 'Admin Dua');

        $history = MaintenanceHistory::find($created['id']);
        $this->assertSame('Admin Satu', $history->created_by_name);
        $this->assertSame('Admin Dua', $history->updated_by_name);
    }

    public function test_history_survives_machine_master_changes(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin', 'Admin Satu');

        $created = $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($admin))
            ->assertCreated()
            ->json('data');

        $machine->update(['name' => 'Nama Baru', 'user_area' => 'AREA-LAIN']);

        // Snapshot nama saat pencatatan dipertahankan; histori tidak ikut
        // berubah ketika master mesin diedit.
        $this->getJson('/api/maintenance/' . $created['id'], $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('data.machine_name', 'Mesin Uji')
            ->assertJsonPath('data.technician', 'Budi');
    }

    public function test_validation_rejects_unknown_machine_future_date_and_bad_status(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');

        $this->postJson('/api/maintenance', $this->payload($machine, ['machine_code' => 'TIDAK-ADA']), $this->headersFor($admin))
            ->assertStatus(422)
            ->assertJsonValidationErrors('machine_code');

        $this->postJson('/api/maintenance', $this->payload($machine, ['performed_at' => '2099-01-01 10:00']), $this->headersFor($admin))
            ->assertStatus(422)
            ->assertJsonValidationErrors('performed_at');

        $this->postJson('/api/maintenance', $this->payload($machine, ['work_status' => 'Selesai']), $this->headersFor($admin))
            ->assertStatus(422)
            ->assertJsonValidationErrors('work_status');

        $this->assertDatabaseCount('maintenance_histories', 0);
    }

    public function test_index_supports_search_and_filters(): void
    {
        $machineA = $this->machine();
        $machineB = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');

        $this->postJson('/api/maintenance', $this->payload($machineA, ['technician' => 'Budi', 'work_status' => 'Completed']), $this->headersFor($admin))->assertCreated();
        $this->postJson('/api/maintenance', $this->payload($machineB, ['technician' => 'Sari', 'work_status' => 'Planned', 'performed_at' => '2026-11-10 08:00']), $this->headersFor($admin))->assertCreated();

        $this->getJson('/api/maintenance?technician=Sari', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.technician', 'Sari');

        $this->getJson('/api/maintenance?work_status=Completed', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.technician', 'Budi');

        $this->getJson('/api/maintenance?machine_code=' . $machineA->code, $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $this->getJson('/api/maintenance?search=MH-0002', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.technician', 'Sari');

        $this->getJson('/api/maintenance?date_from=2026-11-15&date_to=2026-11-30', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.technician', 'Budi');

        $this->getJson('/api/maintenance?per_page=1', $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1);
    }
}
