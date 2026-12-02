<?php

namespace App\Services;

use App\Models\BreakdownLog;
use App\Models\Machine;
use Illuminate\Database\Eloquent\Builder;

class LogService
{
    /**
     * List logs with optional filters.
     * Filters: machine_code, period (Q1‑Q4, ALL), status, search.
     */
    public function list(array $filters = [], int $perPage = 25)
    {
        $query = BreakdownLog::with('machine');

        if (!empty($filters['area'])) {
            $query->whereHas('machine', function (Builder $q) use ($filters) {
                $q->where('user_area', $filters['area']);
            });
        }

        if (!empty($filters['category'])) {
            $query->whereHas('machine', function (Builder $q) use ($filters) {
                $q->where('category', $filters['category']);
            });
        }

        if (!empty($filters['machine_code'])) {
            $machine = Machine::where('code', $filters['machine_code'])->first();
            if ($machine) {
                $query->where('machine_id', $machine->id);
            }
        }

        if (!empty($filters['period'])) {
            $query->where(function (Builder $q) use ($filters) {
                $q->whereRaw($this->periodSql($filters['period']));
            });
        }

        if (!empty($filters['status'])) {
            $statusMap = [
                'Breakdown' => 'In Progress',
                'Monitoring' => 'Monitoring',
                'Running' => 'Closed',
            ];
            $status = $statusMap[$filters['status']] ?? $filters['status'];
            $query->where('status', $status);
        }

        if (!empty($filters['search'])) {
            $term = '%' . mb_strtolower($filters['search']) . '%';
            $query->where(function (Builder $q) use ($term) {
                $q->whereRaw('lower(id) like ?', [$term])
                  ->orWhereRaw('lower(issue) like ?', [$term])
                  ->orWhereRaw('lower(action) like ?', [$term])
                  ->orWhereRaw('lower(technician) like ?', [$term])
                  ->orWhereHas('machine', function (Builder $mq) use ($term) {
                      $mq->whereRaw('lower(code) like ?', [$term])
                         ->orWhereRaw('lower(name) like ?', [$term]);
                  });
            });
        }

        $perPage = (int) ($filters['per_page'] ?? $perPage);
        $perPage = max(1, min($perPage, 500));

        return $query->orderBy('date', 'desc')->paginate($perPage);
    }

    protected function periodSql(string $period): string
    {
        // Returns SQL condition for month range based on quarter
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

    public function create(array $data): BreakdownLog
    {
        return BreakdownLog::create($data);
    }

    public function update(BreakdownLog $log, array $data): BreakdownLog
    {
        $log->update($data);
        return $log;
    }

    public function delete(BreakdownLog $log): void
    {
        $log->delete();
    }

    public function bulkDelete(array $ids): int
    {
        return BreakdownLog::whereIn('id', $ids)->delete();
    }
}
