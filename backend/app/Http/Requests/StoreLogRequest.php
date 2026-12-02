<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        return $user && $user->hasRole('Admin');
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('machine_code') && is_string($this->machine_code)) {
            $this->merge(['machine_code' => trim($this->machine_code)]);
        }
    }

    public function rules(): array
    {
        return [
            'machine_code' => ['required', 'string', 'exists:machines,code'],
            'date' => ['required', 'date', 'before_or_equal:today'],
            'category' => ['required', 'string', 'max:100'],
            'issue' => ['required', 'string'],
            'action' => ['required', 'string'],
            'downtime' => ['required', 'numeric', 'min:0.1', 'max:500'],
            'technician' => ['required', 'string', 'max:100'],
            'status' => ['required', Rule::in(['Closed', 'Monitoring', 'In Progress'])],
        ];
    }
}
