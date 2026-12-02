<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function update(User $user, User $target): bool
    {
        if (! $user->hasRole('Admin')) {
            return false;
        }

        // Role dan status aktif tidak boleh diubah lewat akun sendiri:
        // mencegah kehilangan hak admin tanpa sengaja (dan promosi diri).
        return $user->id !== $target->id;
    }

    public function delete(User $user, User $target): bool
    {
        return $user->hasRole('Admin') && $user->id !== $target->id;
    }
}
