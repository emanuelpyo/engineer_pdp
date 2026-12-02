<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMachineRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        return $user && $user->hasRole('Admin');
    }

    protected function prepareForValidation(): void
    {
        $data = [
            'code' => mb_strtoupper(trim((string) $this->input('code'))),
            'name' => trim((string) $this->input('name')),
            'category' => trim((string) $this->input('category')),
            'user_area' => trim((string) $this->input('user_area')),
            'units' => (int) $this->input('units'),
        ];

        if ($this->has('is_pm')) {
            $data['is_pm'] = filter_var($this->input('is_pm'), FILTER_VALIDATE_BOOLEAN);
        }

        $this->merge($data);
    }

    public function rules(): array
    {
        $machineId = $this->route('machine'); // route model binding provides Machine instance
        return [
            'code' => ['required', 'string', 'max:50', Rule::unique('machines', 'code')->ignore($machineId)],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'user_area' => ['required', 'string', 'max:100'],
            'units' => ['required', 'integer', 'min:1'],
            'is_pm' => ['sometimes', 'boolean'],
            'lock_version' => ['required', 'integer', 'min:0'],
        ];
    }
}
