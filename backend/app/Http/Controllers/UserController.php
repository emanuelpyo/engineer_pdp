<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('admin', $request->user());

        return UserResource::collection(User::with('roles')->orderBy('username')->get());
    }

    public function store(StoreUserRequest $request)
    {
        $validated = $request->validated();

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'username' => $validated['username'],
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'is_active' => true,
            ]);
            $user->roles()->attach(Role::firstOrCreate(['name' => $validated['role']])->id);

            return $user;
        });

        return (new UserResource($user->load('roles')))->response()->setStatusCode(201);
    }

    public function update(UpdateUserRequest $request, string $user)
    {
        $user = User::findOrFail($user);

        $this->authorize('update', $user);

        $validated = $request->validated();
        $passwordChanged = array_key_exists('password', $validated);

        DB::transaction(function () use ($user, $validated, $passwordChanged) {
            $fields = array_intersect_key($validated, array_flip(['username', 'name', 'email']));

            if ($fields) {
                $user->fill($fields);
            }

            if ($passwordChanged) {
                $user->password = Hash::make($validated['password']);
            }

            if (array_key_exists('is_active', $validated)) {
                $user->is_active = $validated['is_active'];
            }

            if (array_key_exists('role', $validated)) {
                $user->roles()->sync([Role::firstOrCreate(['name' => $validated['role']])->id]);
            }

            $user->save();

            // Token dicabut saat password direset atau akun dinonaktifkan, supaya
            // sesi lama tidak tetap hidup dengan kredensial yang sudah diganti.
            // Riwayat data tidak disentuh.
            if ($passwordChanged || $user->is_active === false) {
                $user->tokens()->delete();
            }
        });

        return new UserResource($user->fresh()->load('roles'));
    }

    public function destroy(Request $request, string $user)
    {
        $target = User::findOrFail($user);
        $admin = $request->user();

        $this->authorize('delete', $target);

        if ($target->id === $admin->id) {
            return response()->json(['message' => __('messages.cannot_delete_self')], 422);
        }

        if ($this->wouldLeaveNoActiveAdmin($target)) {
            return response()->json(['message' => __('messages.cannot_delete_last_admin')], 422);
        }

        DB::transaction(function () use ($target) {
            $target->tokens()->delete();
            $target->roles()->detach();
            $target->delete();
        });

        return response()->json(['message' => __('messages.account_deleted')]);
    }

    private function wouldLeaveNoActiveAdmin(User $target): bool
    {
        if (! $target->is_active || ! $target->hasRole('Admin')) {
            return false;
        }

        return User::where('id', '!=', $target->id)
            ->get()
            ->filter(fn (User $u) => $u->is_active && $u->hasRole('Admin'))
            ->isEmpty();
    }
}
