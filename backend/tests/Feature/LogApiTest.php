<?php

namespace Tests\Feature;

use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class LogApiTest extends TestCase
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

    private function machine(): Machine
    {
        return Machine::create(['code' => uniqid('M_'), 'name' => 'Test Machine', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 1]);
    }

    private function log(Machine $machine, array $attributes = []): BreakdownLog
    {
        return BreakdownLog::create(array_merge([
            'id' => 'BD-TEST-' . uniqid(),
            'machine_id' => $machine->id,
            'date' => '2026-01-12',
            'category' => 'Elektrikal',
            'issue' => 'Issue',
            'action' => 'Action',
            'downtime' => 1.5,
            'technician' => 'Tech',
            'status' => 'Closed',
        ], $attributes));
    }

    public function test_user_can_list_but_cannot_create_logs(): void
    {
        $machine = $this->machine();
        $this->log($machine);
        $user = $this->userWithRole('user@example.com', 'User');
        $this->getJson('/api/logs', $this->headersFor($user))->assertOk();
        $this->postJson('/api/logs', [], $this->headersFor($user))->assertForbidden();
    }

    public function test_admin_can_create_update_and_delete_log(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin2@example.com', 'Admin');
        $response = $this->postJson('/api/logs', [
            'machine_code' => $machine->code,
            'date' => '2026-01-15',
            'category' => 'Mekanikal',
            'issue' => 'New issue',
            'action' => 'New action',
            'downtime' => 13 / 60,
            'technician' => 'Tech',
            'status' => 'Monitoring',
        ], $this->headersFor($admin));
        $response->assertCreated()->assertJsonPath('data.machine_code', $machine->code);
        $this->assertEqualsWithDelta(13 / 60, (float) $response->json('data.downtime'), 0.000001);
        $logId = $response->json('data.id');
        $this->assertStringStartsWith('BD-', $logId);

        $this->putJson("/api/logs/{$logId}", [
            'machine_code' => $machine->code,
            'date' => '2026-01-16',
            'category' => 'Mekanikal',
            'issue' => 'Updated',
            'action' => 'Updated action',
            'downtime' => 3.0,
            'technician' => 'Tech',
            'status' => 'In Progress',
        ], $this->headersFor($admin))->assertOk();
        $this->assertDatabaseHas('breakdown_logs', ['id' => $logId, 'status' => 'In Progress']);
        $this->deleteJson("/api/logs/{$logId}", [], $this->headersFor($admin))->assertOk();
        $this->assertDatabaseMissing('breakdown_logs', ['id' => $logId]);
    }

    public function test_user_cannot_update_or_delete_log(): void
    {
        $machine = $this->machine();
        $log = $this->log($machine);
        $user = $this->userWithRole('user@example.com', 'User');
        $this->putJson("/api/logs/{$log->id}", [], $this->headersFor($user))->assertForbidden();
        $this->deleteJson("/api/logs/{$log->id}", [], $this->headersFor($user))->assertForbidden();
    }

    public function test_bulk_delete_requires_admin(): void
    {
        $machine = $this->machine();
        $log = $this->log($machine);
        $user = $this->userWithRole('user@example.com', 'User');
        $admin = $this->userWithRole('admin2@example.com', 'Admin');
        $this->assertFalse(Gate::forUser($user)->check('delete', \App\Models\BreakdownLog::class));
        $this->assertTrue(Gate::forUser($admin)->check('delete', \App\Models\BreakdownLog::class));
        $this->actingAs($admin, 'sanctum')->deleteJson('/api/logs', ['ids' => [$log->id]])->assertOk();
        $this->assertDatabaseMissing('breakdown_logs', ['id' => $log->id]);
    }

    public function test_bulk_delete_rejects_invalid_id_payloads(): void
    {
        $admin = $this->userWithRole('admin-bulk-validation@example.com', 'Admin');
        $headers = $this->headersFor($admin);

        $this->deleteJson('/api/logs', [], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/logs', ['ids' => []], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/logs', ['ids' => 'BD-2026-001'], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
        $this->deleteJson('/api/logs', ['ids' => [['nested']]], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids.0');
        $this->deleteJson('/api/logs', ['ids' => [str_repeat('x', 256)]], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids.0');
        $this->deleteJson('/api/logs', ['ids' => array_fill(0, 501, 'BD-2026-001')], $headers)
            ->assertUnprocessable()->assertJsonValidationErrors('ids');
    }

    public function test_bulk_delete_only_removes_matching_ids(): void
    {
        $machine = $this->machine();
        $first = $this->log($machine);
        $second = $this->log($machine);
        $kept = $this->log($machine);
        $admin = $this->userWithRole('admin-bulk-delete@example.com', 'Admin');

        $this->deleteJson('/api/logs', [
            'ids' => [$first->id, $first->id, $second->id, 'BD-UNKNOWN'],
        ], $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('deleted', 2);

        $this->assertDatabaseMissing('breakdown_logs', ['id' => $first->id]);
        $this->assertDatabaseMissing('breakdown_logs', ['id' => $second->id]);
        $this->assertDatabaseHas('breakdown_logs', ['id' => $kept->id]);
    }

    public function test_downtime_validation_rejects_values_outside_internal_hour_limits(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('downtime-validation@example.com', 'Admin');
        $payload = [
            'machine_code' => $machine->code, 'date' => '2026-01-15', 'category' => 'Mekanikal',
            'issue' => 'Issue', 'action' => 'Action', 'technician' => 'Tech', 'status' => 'Closed',
        ];

        $this->postJson('/api/logs', $payload + ['downtime' => 0.09], $this->headersFor($admin))
            ->assertUnprocessable()->assertJsonValidationErrors('downtime');
        $this->postJson('/api/logs', $payload + ['downtime' => 500.01], $this->headersFor($admin))
            ->assertUnprocessable()->assertJsonValidationErrors('downtime');
    }

    public function test_log_date_cannot_be_in_the_future(): void
    {
        $machine = $this->machine();
        $admin = $this->userWithRole('admin3@example.com', 'Admin');

        $this->postJson('/api/logs', [
            'machine_code' => $machine->code,
            'date' => now()->addDay()->toDateString(),
            'category' => 'Mekanikal',
            'issue' => 'Besok',
            'action' => 'Antisipasi',
            'downtime' => 1,
            'technician' => 'Tech',
            'status' => 'Monitoring',
        ], $this->headersFor($admin))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('date');
    }
}
