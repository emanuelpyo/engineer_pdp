<?php

namespace App\Http\Requests;

use App\Services\LogImportService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportCommitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    public function rules(): array
    {
        return [
            'rows' => ['required', 'array', 'min:1', 'max:' . LogImportService::MAX_ROWS],
            'rows.*.machine_code' => ['required', 'string', 'max:50'],
            'rows.*.machine_name' => ['nullable', 'string', 'max:255'],
            'rows.*.date' => ['required', 'date_format:Y-m-d'],
            'rows.*.category' => ['required', 'string', 'max:100'],
            'rows.*.issue' => ['required', 'string'],
            'rows.*.action' => ['required', 'string'],
            'rows.*.downtime' => ['required', 'numeric', 'min:0.1', 'max:500'],
            'rows.*.technician' => ['required', 'string', 'max:100'],
            'rows.*.status' => ['required', Rule::in(LogImportService::STATUSES)],
            'rows.*.excel_row' => ['nullable', 'integer', 'min:2'],
        ];
    }

    public function messages(): array
    {
        return [
            'rows.required' => 'Tidak ada baris valid untuk disimpan.',
            'rows.max' => 'Maksimal ' . LogImportService::MAX_ROWS . ' baris per import.',
        ];
    }
}
