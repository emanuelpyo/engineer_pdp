<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => ['required', 'string', 'min:3', 'max:50'],
            'password' => ['required', 'string'],
        ]);

        // Username disimpan lowercase; bandingkan juga lowercase.
        $username = mb_strtolower(trim((string) $request->username));

        // Pesan 401 sama untuk username salah, password salah, dan akun nonaktif,
        // supaya tidak ada cara menebak username mana yang terdaftar.
        $failure = response()->json(['message' => __('auth.failed')], 401);

        $user = User::where('username', $username)->first();

        if (! $user || ! $user->is_active || ! Hash::check($request->password, $user->password)) {
            return $failure;
        }

        $token = $user->createToken('api')->plainTextToken;

        $locale = in_array($user->locale, ['id', 'en'], true) ? $user->locale : 'id';
        app()->setLocale($locale);

        return response()->json([
            'user' => new UserResource($user),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json(['message' => __('auth.logged_out')]);
    }

    public function user(Request $request)
    {
        return new UserResource($request->user());
    }

    public function updateLocale(Request $request)
    {
        $validated = $request->validate(['locale' => ['required', 'in:id,en']]);
        $request->user()->update(['locale' => $validated['locale']]);
        app()->setLocale($validated['locale']);

        return new UserResource($request->user()->fresh()->load('roles'));
    }
}
