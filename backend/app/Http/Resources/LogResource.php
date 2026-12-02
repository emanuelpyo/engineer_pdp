<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class LogResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'machine_code' => $this->machine->code ?? null,
            'machine' => [
                'code' => $this->machine->code ?? null,
                'name' => $this->machine->name ?? null,
                'user_area' => $this->machine->user_area ?? null,
            ],
            'date' => $this->date->format('Y-m-d'),
            'category' => $this->category,
            'issue' => $this->issue,
            'action' => $this->action,
            'downtime' => (float) $this->downtime,
            'technician' => $this->technician,
            'status' => $this->status,
        ];
    }
}
