<?php

namespace App\Services;

use App\Models\Machine;
use App\Models\BreakdownLog;
use App\Models\PreventiveMaintenance;
use Illuminate\Support\Collection;

class KpiService
{
    /**
     * Calculate KPI based on optional filters.
     * Filters: area, category, period (Q1‑Q4, ALL), status (Closed, Monitoring, In Progress)
     */
    public function calculate(array $filters = []): array
    {
        // Machines filtering
        $machineQuery = Machine::query();
        if (!empty($filters['area'])) {
            $machineQuery->where('user_area', $filters['area']);
        }
        if (!empty($filters['category'])) {
            $machineQuery->where('category', $filters['category']);
        }
        $machines = $machineQuery->get();

        // Logs filtering
        $logQuery = BreakdownLog::whereIn('machine_id', $machines->pluck('id'));
        if (!empty($filters['period'])) {
            $logQuery->whereRaw($this->periodSql($filters['period']));
        }
        if (!empty($filters['status'])) {
            $statusMap = [
                'Breakdown' => 'In Progress',
                'Monitoring' => 'Monitoring',
                'Running' => 'Closed',
            ];
            $logQuery->where('status', $statusMap[$filters['status']] ?? $filters['status']);
        }
        $logs = $logQuery->get();

        // Scheduled hours per unit mapping
        $period = $filters['period'] ?? 'ALL';
        $hoursPerUnit = $this->hoursPerPeriod($period);

        $totalUnits = $machines->sum('units');
        $totalScheduledHours = max($totalUnits * $hoursPerUnit, 1);

        $totalDowntime = $logs->sum('downtime');
        $incidentCount = $logs->count();
        $openIssuesCount = $logs->where('status', 'In Progress')->count();

        $availability = max(0, (($totalScheduledHours - $totalDowntime) / $totalScheduledHours) * 100);
        $operatingHours = max(0, $totalScheduledHours - $totalDowntime);
        $mtbf = $incidentCount > 0 ? ($operatingHours / $incidentCount) : $operatingHours;
        $mttr = $incidentCount > 0 ? ($totalDowntime / $incidentCount) : 0;

        // PM machines – those with a pending preventive maintenance record
        $pmMachineIds = PreventiveMaintenance::whereNull('completed_date')->pluck('machine_id')->toArray();
        $runUnits = 0; $pmUnits = 0; $bdUnits = 0;
        $activeBdMachineCodes = $logs->where('status', 'In Progress')->pluck('machine_id')->unique();
        foreach ($machines as $machine) {
            $units = $machine->units;
            if (in_array($machine->id, $activeBdMachineCodes->toArray())) {
                $bdUnits += $units;
            } elseif (in_array($machine->id, $pmMachineIds)) {
                $pmUnits += $units;
            } else {
                $runUnits += $units;
            }
        }
        $readiness = $totalUnits > 0 ? ($runUnits / $totalUnits) : 0;

        return [
            'availability' => round($availability, 2),
            'mtbf' => round($mtbf, 1),
            'mttr' => round($mttr, 2),
            'total_downtime' => round($totalDowntime, 1),
            'incident_count' => $incidentCount,
            'open_issues' => $openIssuesCount,
            'readiness' => [
                'run_units' => $runUnits,
                'total_units' => $totalUnits,
            ],
            'units_breakdown' => [
                'run' => $runUnits,
                'pm' => $pmUnits,
                'breakdown' => $bdUnits,
            ],
        ];
    }

    protected function hoursPerPeriod(string $period): int
    {
        $p = strtoupper($period);
        if (in_array($p, ['Q1', 'Q2', 'Q3'])) {
            return 1440;
        }
        if ($p === 'Q4') {
            return 960;
        }
        return 5280; // ALL
    }

    protected function periodSql(string $period): string
    {
        $driver = strtolower((string) config('database.default'));
        $monthExpr = str_starts_with($driver, 'pgsql')
            ? 'EXTRACT(MONTH FROM date)'
            : "CAST(STRFTIME('%m', date) AS INTEGER)";

        switch (strtoupper($period)) {
            case 'Q1':
                return "{$monthExpr} BETWEEN 1 AND 3";
            case 'Q2':
                return "{$monthExpr} BETWEEN 4 AND 6";
            case 'Q3':
                return "{$monthExpr} BETWEEN 7 AND 9";
            case 'Q4':
                return "{$monthExpr} BETWEEN 10 AND 12";
            case 'ALL':
            default:
                return "1=1";
        }
    }
}
