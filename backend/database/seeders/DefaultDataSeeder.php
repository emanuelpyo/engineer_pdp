<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Machine;
use App\Models\BreakdownLog;

class DefaultDataSeeder extends Seeder
{
    public function run(): void
    {
        // Machines – parsed from original HTML file
        $htmlPath = dirname(__DIR__, 3) . '/engineering_kpi_breakdown_dashboard_pt_primadaya_plastisindo_tbk_solo.html';
        $content = file_get_contents($htmlPath);
        // Extract machines array
        if (preg_match('/const DEFAULT_MASTER_MACHINES = \[(.*?)\];/s', $content, $m)) {
            $machinesJson = preg_replace('/(\w+):/', '"$1":', $m[1]);
            $machines = json_decode('[' . $machinesJson . ']', true);
            foreach ($machines as $data) {
                // firstOrCreate: seeding ulang tidak menimpa perubahan data
                // operasional yang sudah dilakukan Admin.
                Machine::firstOrCreate(
                    ['code' => $data['code']],
                    [
                        'name' => $data['name'],
                        'category' => $data['category'],
                        'user_area' => $data['user'],
                        'units' => $data['units'],
                        'is_pm' => in_array($data['code'], ['CH 4', 'E13'], true),
                    ]
                );
            }
        }

        // Extract breakdown logs array
        if (preg_match('/const DEFAULT_BREAKDOWN_LOGS = \[(.*?)\];/s', $content, $m)) {
            $logsJson = preg_replace('/(\w+):/', '"$1":', $m[1]);
            // Replace JavaScript enum values (e.g., "In Progress") keep as string
            $logs = json_decode('[' . $logsJson . ']', true);
            foreach ($logs as $log) {
                $machine = Machine::where('code', $log['machineCode'])->first();
                if (!$machine) {
                    continue; // skip if machine not found
                }
                BreakdownLog::firstOrCreate(
                    ['id' => $log['id']],
                    [
                        'machine_id' => $machine->id,
                        'date' => $log['date'],
                        'category' => $log['category'],
                        'issue' => $log['issue'],
                        'action' => $log['action'],
                        'downtime' => $log['downtime'],
                        'technician' => $log['technician'],
                        'status' => $log['status'],
                    ]
                );
            }
        }
    }
}
