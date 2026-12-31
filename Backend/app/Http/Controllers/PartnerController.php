<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Support\UploadSafety;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PartnerController extends Controller
{
    /**
     * Display a listing of active partners.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Partner::query();

        if ($request->has('category') && $request->category !== 'All') {
            $query->where('badge', 'like', '%' . $request->category . '%');
        }

        if ($request->filled('q')) {
            $search = $request->q;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('tagline', 'like', "%{$search}%")
                  ->orWhere('country', 'like', "%{$search}%");
            });
        }

        $partners = $query->orderBy('sort_order', 'asc')
                          ->orderBy('created_at', 'desc')
                          ->get();

        return response()->json([
            'status' => 'success',
            'data' => $partners,
        ]);
    }

    /**
     * Store a newly created partner with optional logo upload.
     */
    public function store(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'tagline' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:100',
            'badge' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:100',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|mimetypes:image/png,image/jpeg,image/webp,image/svg+xml,text/plain|max:5120', // max 5MB
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            UploadSafety::assertSafeSvgIfApplicable($file, 'logo');
            $ext = UploadSafety::safeExtension($file, ['png', 'jpg', 'webp', 'svg'], 'png');
            $filename = (Str::slug($validated['name']) ?: 'partner') . '-' . time() . '.' . $ext;
            $logoPath = $file->storeAs('partners/logos', $filename, 'public');
        }

        $partner = Partner::create([
            'name' => $validated['name'],
            'tagline' => $validated['tagline'] ?? 'Authorized Infrastructure Partner',
            'country' => $validated['country'] ?? 'Cambodia',
            'badge' => $validated['badge'] ?? 'Authorized Channel Partner',
            'category' => $validated['category'] ?? 'Enterprise Network',
            'website' => $validated['website'] ?? null,
            'description' => $validated['description'] ?? null,
            'logo' => $logoPath ? Storage::url($logoPath) : null,
            'is_active' => true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Partner created successfully.',
            'data' => $partner,
        ], 201);
    }

    /**
     * Display the specified partner.
     */
    public function show(int $id): JsonResponse
    {
        $partner = Partner::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $partner,
        ]);
    }

    /**
     * Update the specified partner details.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $partner = Partner::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'tagline' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:100',
            'badge' => 'nullable|string|max:100',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|mimetypes:image/png,image/jpeg,image/webp,image/svg+xml,text/plain|max:5120',
            'remove_logo' => 'nullable|boolean',
        ]);

        // Handle logo removal
        if ($request->boolean('remove_logo')) {
            UploadSafety::deleteConfinedPublicFile($partner->logo, 'partners/logos');
            $partner->logo = null;
        }

        // Handle new logo upload
        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            UploadSafety::assertSafeSvgIfApplicable($file, 'logo');
            UploadSafety::deleteConfinedPublicFile($partner->logo, 'partners/logos');

            $ext = UploadSafety::safeExtension($file, ['png', 'jpg', 'webp', 'svg'], 'png');
            $filename = (Str::slug($validated['name']) ?: 'partner') . '-' . time() . '.' . $ext;
            $path = $file->storeAs('partners/logos', $filename, 'public');
            $partner->logo = Storage::url($path);
        }

        $partner->update([
            'name' => $validated['name'],
            'tagline' => $validated['tagline'] ?? $partner->tagline,
            'country' => $validated['country'] ?? $partner->country,
            'badge' => $validated['badge'] ?? $partner->badge,
            'website' => $validated['website'] ?? $partner->website,
            'description' => $validated['description'] ?? $partner->description,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Partner updated successfully.',
            'data' => $partner,
        ]);
    }

    /**
     * Dedicated endpoint to upload or replace a partner logo.
     */
    public function uploadLogo(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $partner = Partner::findOrFail($id);

        $request->validate([
            'logo' => 'required|file|mimes:png,jpg,jpeg,webp,svg|mimetypes:image/png,image/jpeg,image/webp,image/svg+xml,text/plain|max:5120', // max 5MB
        ]);

        $file = $request->file('logo');
        UploadSafety::assertSafeSvgIfApplicable($file, 'logo');
        UploadSafety::deleteConfinedPublicFile($partner->logo, 'partners/logos');

        $ext = UploadSafety::safeExtension($file, ['png', 'jpg', 'webp', 'svg'], 'png');
        $filename = (Str::slug($partner->name) ?: 'partner') . '-' . time() . '.' . $ext;
        $path = $file->storeAs('partners/logos', $filename, 'public');

        $partner->logo = Storage::url($path);
        $partner->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Partner logo uploaded successfully.',
            'logo_url' => $partner->logo,
            'data' => $partner,
        ]);
    }

    /**
     * Remove the specified partner.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $partner = Partner::findOrFail($id);
        UploadSafety::deleteConfinedPublicFile($partner->logo, 'partners/logos');

        $partner->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Partner deleted successfully.',
        ]);
    }

    private function authorizeStaff(Request $request): void
    {
        if (!in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Staff authorization required.');
        }
    }
}
