<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'status' => 'success',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'address' => $user->address,
                'company' => $user->company ?: 'End User',
                'company_name' => $user->company ?: 'End User',
                'telegram_username' => $user->telegram_username,
                'telegram_phone' => $user->telegram_phone,
                'profile_image' => $user->profile_image ?: '/assets/avatar-default.svg',
                'role' => $user->role,
                'position' => $user->position,
                'is_reseller' => (bool) $user->is_reseller,
                'email_verified_at' => $user->email_verified_at,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'company_name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:60',
            'address' => 'nullable|string|max:500',
            'telegram_username' => ['nullable', 'string', 'max:64', 'regex:/^@?[a-zA-Z0-9_]{5,32}$/'],
            'telegram_phone' => 'nullable|string|max:40',
            'profile_image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'remove_profile_image' => 'nullable|boolean',
        ]);

        if ($request->boolean('remove_profile_image') && $user->profile_image) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $user->profile_image));
            $user->profile_image = null;
        }

        if ($request->hasFile('profile_image')) {
            if ($user->profile_image) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $user->profile_image));
            }
            $file = $request->file('profile_image');
            $filename = 'avatar-' . $user->id . '-' . Str::random(8) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('avatars', $filename, 'public');
            $user->profile_image = Storage::url($path);
        }

        $user->name = $validated['name'];
        $companyInput = $validated['company'] ?? $validated['company_name'] ?? null;
        if ($companyInput !== null) {
            $user->company = trim($companyInput) ?: ($user->is_reseller ? '' : 'End User');
        }
        if (array_key_exists('phone', $validated)) {
            $user->phone = $validated['phone'] ?? '';
        }
        if (array_key_exists('address', $validated)) {
            $user->address = $validated['address'] ?? '';
        }
        $tgUser = trim($validated['telegram_username'] ?? '');
        $user->telegram_username = $tgUser ? (str_starts_with($tgUser, '@') ? $tgUser : '@' . $tgUser) : null;
        $user->telegram_phone = $validated['telegram_phone'] ?? $user->telegram_phone;
        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Your profile has been updated successfully.',
            'user' => $user->fresh(),
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $passwordField = $request->filled('password') ? 'password' : 'new_password';
        $validated = $request->validate([
            'current_password' => 'required|string',
            $passwordField => 'required|string|min:6|confirmed',
        ]);

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json(['message' => 'Current password does not match our records.'], 422);
        }

        $user->password = Hash::make($validated[$passwordField]);
        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Your password has been changed successfully.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['status' => 'success', 'message' => 'Logged out cleanly.']);
    }
}
