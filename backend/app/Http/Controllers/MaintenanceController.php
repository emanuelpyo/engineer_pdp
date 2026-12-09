<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMaintenanceRequest;
use App\Http\Requests\UpdateMaintenanceRequest;
use App\Http\Resources\MaintenanceResource;
use App\Models\Machine;
use App\Models\MaintenanceHistory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class MaintenanceController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', MaintenanceHistory::class);

        $query = MaintenanceHistory::query()->with('machine:id,code,name,user_area');

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $term = '%' . mb_strtolower($search) . '%';
            $numeric = null;
            if (preg_match('/^MH-?0*(\d+)$/i', $search, $m)) {
                $numeric = (int) $m[1];
            }

            $query->where(function (Builder $q) use ($term, $numeric) {
                $q->whereRaw('lower(machine_code) like ?', [$term])
                    ->orWhereRaw('lower(machine_name) like ?', [$term]);
                if ($numeric !== null) {
                    $q->orWhere('id', $numeric);
                }
            });
        }

        if ($code = trim((string) $request->query('machine_code', ''))) {
            $query->where('machine_code', $code);
        }

        if ($technician = trim((string) $request->query('technician', ''))) {
            $query->where('technician', $technician);
        }

        $filters = $request->validate([
            'work_status' => ['sometimes', 'nullable', Rule::in(MaintenanceHistory::WORK_STATUSES)],
            'date_from' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'date_to' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
        ]);

        $status = $filters['work_status'] ?? null;
        if ($status !== null && $status !== '') {
            $query->where('work_status', $status);
        }

        $from = $filters['date_from'] ?? null;
        $to = $filters['date_to'] ?? null;
        if ($from !== null && $from !== '' && $to !== null && $to !== '' && $from > $to) {
            throw ValidationException::withMessages([
                'date_to' => 'Tanggal akhir harus sama atau setelah tanggal mulai.',
            ]);
        }

        if ($from !== null && $from !== '') {
            $query->whereDate('performed_at', '>=', $from);
        }

        if ($to !== null && $to !== '') {
            $query->whereDate('performed_at', '<=', $to);
        }

        $perPage = (int) $request->query('per_page', 15);
        $perPage = max(1, min($perPage, 100));

        $page = $query
            ->orderByDesc('performed_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return MaintenanceResource::collection($page);
    }

    public function show(MaintenanceHistory $maintenance)
    {
        $this->authorize('view', $maintenance);

        return new MaintenanceResource($maintenance->load('machine:id,code,name,user_area'));
    }

    public function store(StoreMaintenanceRequest $request)
    {
        $this->authorize('create', MaintenanceHistory::class);

        $data = $this->payload($request->validated());
        $data['created_by'] = $request->user()->id;
        $data['created_by_name'] = $request->user()->name;

        $history = MaintenanceHistory::create($data);

        return (new MaintenanceResource($history->load('machine:id,code,name,user_area')))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateMaintenanceRequest $request, MaintenanceHistory $maintenance)
    {
        $this->authorize('update', $maintenance);

        $data = $this->payload($request->validated());
        $data['updated_by'] = $request->user()->id;
        $data['updated_by_name'] = $request->user()->name;

        $maintenance->update($data);

        return new MaintenanceResource($maintenance->load('machine:id,code,name,user_area'));
    }

    public function bulkDelete(Request $request)
    {
        $this->authorize('delete', MaintenanceHistory::class);
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:500'],
            'ids.*' => ['required', 'integer', 'min:1'],
        ]);
        // Satu query DELETE bersifat atomic; histori tidak punya anak tabel,
        // dan foreign key mesin nullOnDelete tidak terpengaruh arah sebaliknya.
        $deleted = MaintenanceHistory::whereIn('id', $validated['ids'])->delete();

        return response()->json(['deleted' => $deleted]);
    }

    /**
     * Simpan snapshot kode/nama mesin bersama foreign key supaya histori tetap
     * terbaca walau master mesin berubah atau dihapus.
     */
    private function payload(array $validated): array
    {
        $machine = Machine::where('code', $validated['machine_code'])
            ->firstOrFail(['id', 'code', 'name']);

        unset($validated['machine_code']);

        $validated['machine_id'] = $machine->id;
        $validated['machine_code'] = $machine->code;
        $validated['machine_name'] = $machine->name;

        return $validated;
    }
}
