<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ImportPreviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:5120', 'mimes:xlsx,xls,csv', 'extensions:xlsx,xls,csv'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Pilih file yang akan diimport.',
            'file.max' => 'Ukuran file maksimal 5 MB.',
            'file.extensions' => 'Format file harus .xlsx, .xls, atau .csv.',
        ];
    }
}
