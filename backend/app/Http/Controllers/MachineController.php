<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMachineRequest;
use App\Http\Requests\UpdateMachineRequest;
use App\Http\Resources\MachineResource;
use App\Models\Machine;
use App\Services\MachineService;
use Illuminate\Http\Request;

class MachineController extends Controller
{
    public function __construct(private MachineService $service)
    {
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Machine::class);
        $filters = $request->query();
        return MachineResource::collection($this->service->list($filters));
    }

    public function store(StoreMachineRequest $request)
    {
        $this->authorize('create', Machine::class);
        $machine = $this->service->create($request->validated());
        return (new MachineResource($machine))->response()->setStatusCode(201);
    }

    public function show(Machine $machine)
    {
        $this->authorize('view', $machine);
        return new MachineResource($machine);
    }

    public function update(UpdateMachineRequest $request, Machine $machine)
    {
        $this->authorize('update', $machine);

        $validated = $request->validated();
        $expectedVersion = $validated['lock_version'];
        unset($validated['lock_version']);

        $machine = $this->service->update($machine, $validated, $expectedVersion);
        return new MachineResource($machine);
    }

    public function destroy(Machine $machine)
    {
        $this->authorize('delete', $machine);
        $this->service->delete($machine);
        return response()->json(['message' => __('messages.machine_deleted')]);
    }
}
