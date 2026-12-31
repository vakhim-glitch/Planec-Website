<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $userRole = strtolower((string) ($user?->role ?? ''));
        $allowed = array_map(static fn (string $role) => strtolower(trim($role)), $roles);

        if (! $user || ! in_array($userRole, $allowed, true)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Insufficient role permissions for this operation.',
            ], 403);
        }

        return $next($request);
    }
}
