<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'username' => $this->username,
            'name' => $this->name,
            'email' => $this->email,
            'roles' => $this->roles->pluck('name'),
            'is_active' => $this->is_active,
            'locale' => in_array($this->locale, ['id', 'en'], true) ? $this->locale : 'id',
        ];
    }
}
