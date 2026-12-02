<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserActive
{
    /**
     * Akun yang dinonaktifkan tidak boleh memakai token lama.
     * Token juga dicabut saat dinonaktifkan, ini lapisan kedua.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->is_active) {
            $user->tokens()->delete();

            return response()->json(['message' => 'Akun dinonaktifkan.'], 401);
        }

        return $next($request);
    }
}
