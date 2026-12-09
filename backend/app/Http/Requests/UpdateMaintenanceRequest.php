<?php

namespace App\Http\Requests;

use App\Models\MaintenanceHistory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMaintenanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    public function rules(): array
    {
        return [
            'machine_code' => ['required', 'string', 'exists:machines,code'],
            'technician' => ['required', 'string', 'max:100'],
            'performed_at' => ['required', 'date', 'before_or_equal:now'],
            'activity_type' => ['required', Rule::in(MaintenanceHistory::ACTIVITY_TYPES)],
            'description' => ['required', 'string', 'max:5000'],
            'result' => ['nullable', 'string', 'max:5000'],
            'status_before' => ['required', Rule::in(MaintenanceHistory::MACHINE_STATUSES)],
            'status_after' => ['required', Rule::in(MaintenanceHistory::MACHINE_STATUSES)],
            'work_status' => ['required', Rule::in(MaintenanceHistory::WORK_STATUSES)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'machine_code.exists' => 'Kode mesin tidak ditemukan di master mesin.',
            'performed_at.before_or_equal' => 'Waktu maintenance tidak boleh di masa depan.',
        ];
    }
}
