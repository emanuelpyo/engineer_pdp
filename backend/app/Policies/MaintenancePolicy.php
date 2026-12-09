<?php

namespace App\Policies;

use App\Models\User;

class MaintenancePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function update(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function delete(User $user): bool
    {
        return $user->hasRole('Admin');
    }
}
