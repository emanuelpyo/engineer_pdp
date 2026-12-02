<?php

namespace Tests\Feature;

use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DowntimeExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_csv_and_xlsx_export_keep_downtime_in_hours(): void
    {
        $machine = Machine::create(['code' => 'M-EXP', 'name' => 'Export Machine', 'category' => 'Cat', 'user_area' => 'Area', 'units' => 1]);
        $admin = User::factory()->create();
        $role = Role::firstOrCreate(['name' => 'Admin']);
        $admin->roles()->attach($role);
        $token = $admin->createToken('test')->plainTextToken;
        BreakdownLog::create([
            'id' => 'BD-EXP-001', 'machine_id' => $machine->id, 'date' => '2026-01-15',
            'category' => 'Mekanikal', 'issue' => 'Issue', 'action' => 'Action',
            'downtime' => 0.6, 'technician' => 'Tech', 'status' => 'Closed',
        ]);

        $csv = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->get('/api/export/csv?type=logs');
        $csv->assertOk()->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString('Downtime', $csv->streamedContent());
        $this->assertStringContainsString('0.6', $csv->streamedContent());

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->get('/api/export/xlsx?type=logs')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }
}
