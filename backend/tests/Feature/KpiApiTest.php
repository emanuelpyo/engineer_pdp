<?php

namespace Tests\Feature;

use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Illuminate\Support\Facades\Hash;

class KpiApiTest extends TestCase
{
    use RefreshDatabase;

    private function adminHeaders(): array
    {
        $user = User::firstOrCreate(['email' => 'kpi@example.com'], [
            'username' => 'kpi',
            'name' => 'KPI User',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);
        $role = Role::firstOrCreate(['name' => 'Admin']);
        $user->roles()->attach($role);
        return ['Authorization' => 'Bearer ' . $user->createToken('api')->plainTextToken];
    }

    private function machine(string $code, string $area, string $category, int $units = 1): Machine
    {
        return Machine::create(['code' => $code, 'name' => 'M ' . $code, 'category' => $category, 'user_area' => $area, 'units' => $units]);
    }

    private function log(string $id, Machine $machine, string $date, string $category, float $downtime, string $status): BreakdownLog
    {
        return BreakdownLog::create([
            'id' => $id,
            'machine_id' => $machine->id,
            'date' => $date,
            'category' => $category,
            'issue' => 'I',
            'action' => 'A',
            'downtime' => $downtime,
            'technician' => 'T',
            'status' => $status,
        ]);
    }

    public function test_all_period_kpi_values(): void
    {
        $m1 = $this->machine('A1', 'Area1', 'Cat1', 2);
        $m2 = $this->machine('A2', 'Area2', 'Cat2', 1);
        $this->log('BD-1', $m1, '2026-01-10', 'Elektrikal', 4, 'Closed');
        $this->log('BD-2', $m2, '2026-05-10', 'Mekanikal', 6, 'In Progress');

        $response = $this->getJson('/api/kpi?period=ALL', $this->adminHeaders())->assertOk();
        $json = $response->json();
        $this->assertSame(3, $json['readiness']['total_units']);
        $this->assertSame(2, $json['incident_count']);
        $this->assertSame(1.0, (float) $json['open_issues']);
        $this->assertSame(10.0, (float) $json['total_downtime']);
        $expectedHours = max(3 * 5280, 1);
        $expectedAvail = ($expectedHours - 10) / $expectedHours * 100;
        $this->assertSame(round($expectedAvail, 2), (float) $json['availability']);
        $this->assertSame(round(($expectedHours - 10) / 2, 1), (float) $json['mtbf']);
        $this->assertSame(round(10 / 2, 2), (float) $json['mttr']);
    }

    public function test_quarter_and_area_filters(): void
    {
        $m1 = $this->machine('A1', 'Area1', 'Cat1', 1);
        $m2 = $this->machine('A2', 'Area2', 'Cat2', 1);
        $this->log('BD-1', $m1, '2026-01-10', 'Elektrikal', 4, 'Closed');
        $this->log('BD-2', $m2, '2026-05-10', 'Mekanikal', 6, 'Closed');

        $q1 = $this->getJson('/api/kpi?period=Q1', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $q1['incident_count']);
        $this->assertSame(4.0, (float) $q1['total_downtime']);

        $q2 = $this->getJson('/api/kpi?period=Q2', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $q2['incident_count']);
        $this->assertSame(6.0, (float) $q2['total_downtime']);

        $area1 = $this->getJson('/api/kpi?area=Area1', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $area1['incident_count']);
        $this->assertSame(1, $area1['readiness']['total_units']);

        $area2 = $this->getJson('/api/kpi?area=Area2', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $area2['incident_count']);
        $this->assertSame(1, $area2['readiness']['total_units']);
    }

    public function test_empty_and_zero_downtime_edge_cases(): void
    {
        $this->machine('A1', 'Area1', 'Cat1', 1);
        $empty = $this->getJson('/api/kpi?period=ALL', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(0, $empty['incident_count']);
        $this->assertSame(100.0, (float) $empty['availability']);
        $this->assertSame(5280.0, (float) $empty['mtbf']);
        $this->assertSame(0.0, (float) $empty['mttr']);
        $this->assertSame(1, $empty['readiness']['run_units']);

        $m = $this->machine('A2', 'Area2', 'Cat2', 1);
        $this->log('BD-0', $m, '2026-01-10', 'Elektrikal', 0, 'Closed');
        $zero = $this->getJson('/api/kpi?period=ALL', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $zero['incident_count']);
        $this->assertSame(0.0, (float) $zero['total_downtime']);
        $this->assertSame(100.0, (float) $zero['availability']);
        $this->assertSame(0.0, (float) $zero['mttr']);
    }

    public function test_status_filter_changes_incident_count(): void
    {
        $m = $this->machine('A1', 'Area1', 'Cat1', 1);
        $this->log('BD-1', $m, '2026-01-10', 'Elektrikal', 4, 'Closed');
        $this->log('BD-2', $m, '2026-01-11', 'Mekanikal', 2, 'Monitoring');
        $this->log('BD-3', $m, '2026-01-12', 'Utility/Cooling', 1, 'In Progress');

        $closed = $this->getJson('/api/kpi?status=Closed', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $closed['incident_count']);
        $this->assertSame(4.0, (float) $closed['total_downtime']);

        $monitoring = $this->getJson('/api/kpi?status=Monitoring', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $monitoring['incident_count']);
        $this->assertSame(2.0, (float) $monitoring['total_downtime']);

        $inprogress = $this->getJson('/api/kpi?status=In Progress', $this->adminHeaders())->assertOk()->json();
        $this->assertSame(1, $inprogress['incident_count']);
        $this->assertSame(1.0, (float) $inprogress['total_downtime']);
        $this->assertSame(1, $inprogress['open_issues']);
    }
}
