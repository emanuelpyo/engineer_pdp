<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->hasRole('Admin');
    }

    protected function prepareForValidation(): void
    {
        // Normalisasi hanya untuk field yang benar-benar dikirim,
        // supaya update parsial tidak menimpa data dengan string kosong.
        if ($this->has('username')) {
            $this->merge(['username' => mb_strtolower(trim((string) $this->input('username')))]);
        }
        if ($this->has('name')) {
            $this->merge(['name' => trim((string) $this->input('name'))]);
        }
        if ($this->has('email')) {
            $this->merge(['email' => trim((string) $this->input('email'))]);
        }
        if ($this->has('is_active')) {
            $this->merge(['is_active' => filter_var($this->input('is_active'), FILTER_VALIDATE_BOOLEAN)]);
        }
    }

    public function rules(): array
    {
        // Perubahan parsial diizinkan: hanya field yang dikirim yang divalidasi,
        // supaya toggle status tidak perlu mengirim ulang seluruh profil.
        return [
            'username' => [
                'sometimes', 'string', 'min:3', 'max:50', 'regex:/^[a-z0-9._-]+$/',
                Rule::unique('users', 'username')->ignore($this->route('user')),
            ],
            'name' => ['sometimes', 'string', 'max:100'],
            'email' => [
                'sometimes', 'email', 'max:190',
                Rule::unique('users', 'email')->ignore($this->route('user')),
            ],
            'password' => ['sometimes', 'string', 'min:8', 'max:255'],
            'role' => ['sometimes', Rule::in(['User', 'Admin'])],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $target = User::findOrFail($this->route('user'));
            $role = $this->input('role', $target->roles->first()?->name);
            $active = (bool) $this->input('is_active', $target->is_active);

            if ($this->isLastAdminBecomingInactive($target, $role, $active)) {
                $validator->errors()->add('is_active', 'Akun Admin terakhir tidak dapat dinonaktifkan atau diturunkan role-nya.');
            }
        });
    }

    private function isLastAdminBecomingInactive(User $target, ?string $role, bool $active): bool
    {
        $isAdmin = $target->hasRole('Admin');
        if (! $isAdmin) {
            return false;
        }
        $losingAdmin = ! $active || $role !== 'Admin';
        $otherAdmins = User::where('id', '!=', $target->id)->get()
            ->filter(fn (User $u) => $u->is_active && $u->hasRole('Admin'));

        return $losingAdmin && $otherAdmins->isEmpty();
    }
}
