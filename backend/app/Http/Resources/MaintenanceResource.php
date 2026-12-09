<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MaintenanceResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'machine_code' => $this->machine_code,
            'machine_name' => $this->machine_name,
            'machine_area' => $this->machine->user_area ?? null,
            'technician' => $this->technician,
            'performed_at' => $this->performed_at?->format('Y-m-d H:i'),
            'activity_type' => $this->activity_type,
            'description' => $this->description,
            'result' => $this->result,
            'status_before' => $this->status_before,
            'status_after' => $this->status_after,
            'work_status' => $this->work_status,
            'notes' => $this->notes,
            'created_by_name' => $this->created_by_name,
            'updated_by_name' => $this->updated_by_name,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
