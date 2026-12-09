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

    public function test_result_is_separate_from_description_and_notes(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');

        $created = $this->postJson('/api/maintenance', $this->payload($machine, [
            'description' => 'Bongkar housing bearing',
            'result' => 'Bearing diganti, getaran turun ke 1.2 mm/s',
            'notes' => 'Spare part dari gudang A',
        ]), $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.description', 'Bongkar housing bearing')
            ->assertJsonPath('data.result', 'Bearing diganti, getaran turun ke 1.2 mm/s')
            ->assertJsonPath('data.notes', 'Spare part dari gudang A')
            ->json('data');

        $this->assertDatabaseHas('maintenance_histories', [
            'id' => $created['id'],
            'description' => 'Bongkar housing bearing',
            'result' => 'Bearing diganti, getaran turun ke 1.2 mm/s',
            'notes' => 'Spare part dari gudang A',
        ]);

        $this->putJson('/api/maintenance/' . $created['id'], $this->payload($machine, [
            'description' => 'Bongkar housing bearing',
            'result' => 'Bearing diganti dan alignment ulang',
            'notes' => 'Spare part dari gudang A',
        ]), $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('data.result', 'Bearing diganti dan alignment ulang')
            ->assertJsonPath('data.description', 'Bongkar housing bearing')
            ->assertJsonPath('data.notes', 'Spare part dari gudang A');
    }

    public function test_result_is_nullable_for_legacy_payloads(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');

        $this->postJson('/api/maintenance', $this->payload($machine), $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.result', null);
    }

    public function test_legacy_activity_and_all_work_statuses_stay_accepted(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');

        foreach (['Preventive', 'Corrective', 'Inspection', 'Predictive', 'Overhaul'] as $type) {
            $this->postJson('/api/maintenance', $this->payload($machine, ['activity_type' => $type]), $this->headersFor($admin))
                ->assertCreated()
                ->assertJsonPath('data.activity_type', $type);
        }

        foreach (MaintenanceHistory::WORK_STATUSES as $status) {
            $this->postJson('/api/maintenance', $this->payload($machine, ['work_status' => $status]), $this->headersFor($admin))
                ->assertCreated()
                ->assertJsonPath('data.work_status', $status);
        }
    }

    private function createHistory(User $admin, Machine $machine, array $overrides = []): int
    {
        return $this->postJson('/api/maintenance', $this->payload($machine, $overrides), $this->headersFor($admin))
            ->assertCreated()
            ->json('data.id');
    }

    public function test_admin_can_bulk_delete_single_history_without_touching_machine(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');
        $id = $this->createHistory($admin, $machine);
        $log = \App\Models\BreakdownLog::create([
            'id' => 'BD-BULK-' . uniqid(),
            'machine_id' => $machine->id,
            'date' => '2026-11-20',
            'category' => 'Mekanikal',
            'issue' => 'Issue',
            'action' => 'Action',
            'downtime' => 1.0,
            'technician' => 'Teknisi',
            'status' => 'Closed',
        ]);

        $this->deleteJson('/api/maintenance', ['ids' => [$id]], $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('deleted', 1);

        $this->assertDatabaseMissing('maintenance_histories', ['id' => $id]);
        $this->assertDatabaseHas('machines', ['id' => $machine->id]);
        $this->assertDatabaseHas('breakdown_logs', ['id' => $log->id]);
        $this->getJson('/api/maintenance/' . $id, $this->headersFor($admin))->assertNotFound();
    }

    public function test_admin_can_bulk_delete_multiple_histories_and_keep_unselected(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');
        $first = $this->createHistory($admin, $machine);
        $second = $this->createHistory($admin, $machine, ['technician' => 'Sari']);
        $kept = $this->createHistory($admin, $machine, ['technician' => 'Andi']);

        $this->deleteJson('/api/maintenance', [
            'ids' => [$first, $second, $second, 999999],
        ], $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('deleted', 2);

        $this->assertDatabaseMissing('maintenance_histories', ['id' => $first]);
        $this->assertDatabaseMissing('maintenance_histories', ['id' => $second]);
        $this->assertDatabaseHas('maintenance_histories', ['id' => $kept]);
    }

    public function test_user_cannot_bulk_delete_histories(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');
        $user = $this->userWithRole('user', 'User');
        $id = $this->createHistory($admin, $machine);

        $this->deleteJson('/api/maintenance', ['ids' => [$id]], $this->headersFor($user))
            ->assertForbidden();

        $this->assertDatabaseHas('maintenance_histories', ['id' => $id]);
        $this->getJson('/api/maintenance/' . $id, $this->headersFor($user))->assertOk();
    }

    public function test_maintenance_filters_validate_dates_and_status(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin', 'Admin');
        $this->createHistory($admin, $machine, ['performed_at' => '2026-11-20 09:30', 'work_status' => 'Completed']);
        $headers = $this->headersFor($admin);

        $this->getJson('/api/maintenance?date_from=2026-11-01&date_to=2026-11-30', $headers)
            ->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson('/api/maintenance?work_status=Completed', $headers)
            ->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson('/api/maintenance?date_from=not-a-date', $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('date_from');
        $this->getJson('/api/maintenance?date_to=2026-11-31', $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('date_to');
        $this->getJson('/api/maintenance?date_from=2026-12-01&date_to=2026-11-01', $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('date_to');
        $this->getJson('/api/maintenance?work_status=Unknown', $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('work_status');
    }

    public function test_invalid_maintenance_filters_do_not_disclose_exception_details(): void
    {
        $admin = $this->userWithRole('admin', 'Admin');
        $response = $this->getJson('/api/maintenance?date_from=not-a-date', $this->headersFor($admin));

        $response->assertUnprocessable();
        $this->assertStringNotContainsString('SQLSTATE', $response->getContent());
        $this->assertStringNotContainsString('QueryException', $response->getContent());
        $this->assertStringNotContainsString('vendor/laravel', $response->getContent());
        $this->assertStringNotContainsString('127.0.0.1', $response->getContent());
        $this->assertStringNotContainsString('eng_dashboard', $response->getContent());
    }

    public function test_empty_maintenance_filter_values_are_allowed(): void
    {
        $admin = $this->userWithRole('admin', 'Admin');

        $this->getJson('/api/maintenance?date_from=&date_to=&work_status=', $this->headersFor($admin))
            ->assertOk();
    }

    public function test_bulk_delete_rejects_invalid_id_payloads(): void
    {
        $admin = $this->userWithRole('admin', 'Admin');
        $headers = $this->headersFor($admin);

        $this->deleteJson('/api/maintenance', [], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/maintenance', ['ids' => []], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/maintenance', ['ids' => '1'], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/maintenance', ['ids' => ['abc']], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids.0');
        $this->deleteJson('/api/maintenance', ['ids' => [0]], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids.0');
        $this->deleteJson('/api/maintenance', ['ids' => array_fill(0, 501, 1)], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
    }
}
