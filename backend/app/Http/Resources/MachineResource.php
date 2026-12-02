<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MachineResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'category' => $this->category,
            'user_area' => $this->user_area,
            'units' => $this->units,
            'is_pm' => (bool) $this->is_pm,
            'lock_version' => (int) $this->lock_version,
        ];
    }
}
