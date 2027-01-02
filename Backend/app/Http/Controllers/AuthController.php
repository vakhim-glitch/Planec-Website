<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'phone' => ['nullable', 'string', 'max:60'],
            'telegram_phone' => ['nullable', 'string', 'max:60'],
            'company' => ['nullable', 'string', 'max:180'],
            'address' => ['nullable', 'string', 'max:500'],
            'telegram_username' => ['nullable', 'string', 'max:100'],
            'is_reseller' => ['sometimes', 'boolean'],
        ]);

        $phone = $validated['phone'] ?? ($validated['telegram_phone'] ?? '');
        $requestedReseller = (bool) ($validated['is_reseller'] ?? false);
        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'phone' => $phone,
            'telegram_phone' => $validated['telegram_phone'] ?? $phone,
            'company' => $validated['company'] ?? '',
            'address' => $validated['address'] ?? '',
            'telegram_username' => $validated['telegram_username'] ?? null,
            'role' => 'customer',
            // Reseller registrations wait for Admin or Staff approval before reseller pricing activates
            'is_reseller' => false,
            'reseller_status' => $requestedReseller ? 'pending' : 'none',
            'reseller_requested_at' => $requestedReseller ? now() : null,
        ]);

        $token = $user->createToken('planec-web')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
            'pending_approval' => $requestedReseller,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower($validated['email']))->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        $token = $user->createToken('planec-web')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
        ]);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['success' => true]);
    }
}
