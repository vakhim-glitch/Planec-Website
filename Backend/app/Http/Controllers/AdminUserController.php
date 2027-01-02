<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminUserController extends Controller
{
    public function index(Request $request)
    {
        $this->ensureStaff($request);

        $query = User::orderByDesc('created_at');
        if ($request->user()?->role !== 'admin') {
            $query->where('role', 'customer');
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function store(Request $request)
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'phone' => ['nullable', 'string', 'max:60'],
            'telegram_phone' => ['nullable', 'string', 'max:60'],
            'company' => ['nullable', 'string', 'max:180'],
            'position' => ['nullable', 'string', 'max:120'],
            'role' => ['required', 'in:admin,sales,accountant,customer'],
            'is_reseller' => ['sometimes', 'boolean'],
        ]);

        $phone = $validated['phone'] ?? ($validated['telegram_phone'] ?? '');
        $isReseller = (bool) ($validated['is_reseller'] ?? false);
        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'phone' => $phone,
            'telegram_phone' => $validated['telegram_phone'] ?? $phone,
            'company' => $validated['company'] ?? '',
            'position' => $validated['position'] ?? null,
            'role' => $validated['role'],
            'is_reseller' => $isReseller,
            'reseller_status' => $isReseller ? 'approved' : 'none',
            'reseller_reviewed_at' => $isReseller ? now() : null,
            'reseller_reviewed_by' => $isReseller ? ($request->user()?->name ?? 'Administrator') : null,
        ]);

        return response()->json(['data' => $user], 201);
    }

    public function update(Request $request, int $id)
    {
        $this->ensureStaff($request);

        $user = User::findOrFail($id);
        $actorIsAdmin = $request->user()?->role === 'admin';

        if (! $actorIsAdmin) {
            if ($user->role !== 'customer') {
                abort(403, 'Staff can only review customer Re-seller requests.');
            }
            $validated = $request->validate([
                'reseller_status' => ['required', 'in:approved,rejected'],
                'reseller_note' => ['nullable', 'string', 'max:500'],
            ]);
            $isApproved = $validated['reseller_status'] === 'approved';
            $user->update([
                'is_reseller' => $isApproved,
                'reseller_status' => $validated['reseller_status'],
                'reseller_reviewed_at' => now(),
                'reseller_reviewed_by' => $request->user()?->name ?? 'PLANEC Staff',
                'reseller_note' => $validated['reseller_note'] ?? '',
            ]);

            return response()->json(['data' => $user->fresh()]);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'email' => ['sometimes', 'email', 'max:190', 'unique:users,email,'.$user->id],
            'phone' => ['nullable', 'string', 'max:60'],
            'telegram_phone' => ['nullable', 'string', 'max:60'],
            'company' => ['nullable', 'string', 'max:180'],
            'position' => ['nullable', 'string', 'max:120'],
            'role' => ['sometimes', 'in:admin,sales,accountant,customer'],
            'is_reseller' => ['sometimes', 'boolean'],
            'reseller_status' => ['sometimes', 'in:none,pending,approved,rejected'],
            'reseller_note' => ['nullable', 'string', 'max:500'],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        $updates = collect($validated)->except(['password'])->all();
        if (isset($updates['email'])) {
            $updates['email'] = strtolower($updates['email']);
        }
        if (array_key_exists('phone', $updates) && ! array_key_exists('telegram_phone', $updates)) {
            $updates['telegram_phone'] = $updates['phone'];
        }
        if (isset($updates['reseller_status'])) {
            $updates['is_reseller'] = $updates['reseller_status'] === 'approved';
            if (in_array($updates['reseller_status'], ['approved', 'rejected'], true)) {
                $updates['reseller_reviewed_at'] = now();
                $updates['reseller_reviewed_by'] = $request->user()?->name ?? 'Administrator';
            }
        } elseif (array_key_exists('is_reseller', $updates)) {
            $updates['reseller_status'] = $updates['is_reseller'] ? 'approved' : 'none';
        }
        if (! empty($validated['password'])) {
            $updates['password'] = Hash::make($validated['password']);
        }

        $user->update($updates);

        return response()->json(['data' => $user->fresh()]);
    }

    public function destroy(Request $request, int $id)
    {
        $this->ensureAdmin($request);

        if ($request->user()?->id === $id) {
            return response()->json(['message' => 'You cannot delete your own active administrator account.'], 422);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['success' => true]);
    }

    private function ensureAdmin(Request $request): void
    {
        if ($request->user()?->role !== 'admin') {
            abort(403, 'Administrator access required.');
        }
    }

    private function ensureStaff(Request $request): void
    {
        if (! in_array($request->user()?->role, ['admin', 'sales', 'accountant'], true)) {
            abort(403, 'Staff or Administrator access required.');
        }
    }
}
