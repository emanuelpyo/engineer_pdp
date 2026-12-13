<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLogRequest;
use App\Http\Requests\UpdateLogRequest;
use App\Http\Resources\LogResource;
use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Services\LogService;
use App\Services\LogSequence;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class LogController extends Controller
{
    public function __construct(private LogService $service, private LogSequence $sequence)
    {
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', BreakdownLog::class);
        $filters = $request->query();
        return LogResource::collection($this->service->list($filters));
    }

    public function store(StoreLogRequest $request)
    {
        $this->authorize('create', BreakdownLog::class);
        $validated = $request->validated();
        $validated['machine_id'] = Machine::where('code', $validated['machine_code'])->value('id');
        unset($validated['machine_code']);

        $log = $this->createWithGeneratedId($validated);

        return (new LogResource($log->load('machine')))->response()->setStatusCode(201);
    }

    public function show(BreakdownLog $log)
    {
        $this->authorize('view', $log);
        return new LogResource($log);
    }

    public function update(UpdateLogRequest $request, BreakdownLog $log)
    {
        $this->authorize('update', $log);
        $validated = $request->validated();
        $validated['machine_id'] = Machine::where('code', $validated['machine_code'])->value('id');
        unset($validated['machine_code']);
        $log = $this->service->update($log, $validated);
        return new LogResource($log->load('machine'));
    }

    public function destroy(BreakdownLog $log)
    {
        $this->authorize('delete', $log);
        $this->service->delete($log);
        return response()->json(['message' => __('messages.log_deleted')]);
    }

    public function bulkDelete(Request $request)
    {
        $this->authorize('delete', BreakdownLog::class);
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:500'],
            'ids.*' => ['required', 'string', 'max:255'],
        ]);
        $deleted = $this->service->bulkDelete($validated['ids']);
        return response()->json(['deleted' => $deleted]);
    }

    /**
     * ID dibuat berurutan lewat tabel counter atomic. Bila tetap ada benturan
     * (mis. data lama di luar counter), percobaan diulang dengan nomor baru.
     */
    private function createWithGeneratedId(array $validated): BreakdownLog
    {
        for ($attempt = 1; ; $attempt++) {
            try {
                return DB::transaction(function () use ($validated) {
                    $payload = $validated;
                    $payload['id'] = $this->sequence->next();

                    return $this->service->create($payload);
                });
            } catch (QueryException $e) {
                $isDuplicate = in_array($e->getCode(), ['23505', '23000'], true);
                if (! $isDuplicate || $attempt >= 3) {
                    throw $e;
                }
            }
        }
    }
}
