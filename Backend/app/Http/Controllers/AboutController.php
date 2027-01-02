<?php

namespace App\Http\Controllers;

use App\Models\CompanyIndustry;
use App\Models\CompanyMilestone;
use App\Models\CompanyProfile;
use App\Models\CompanyStrength;
use App\Models\CompanyValue;
use App\Models\Partner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AboutController extends Controller
{
    private function authorizeStaff(Request $request): void
    {
        if (! in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Only PLANEC admin or sales staff can manage About Us content.');
        }
    }

    private function sanitizeAssetUrl(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $trimmed = trim($value);
        if ($trimmed === '' || str_starts_with($trimmed, '//') || str_contains($trimmed, '..')) {
            return null;
        }
        if (str_starts_with($trimmed, '/') || preg_match('#^https?://#i', $trimmed)) {
            return $trimmed;
        }

        return null;
    }

    public function index(): JsonResponse
    {
        $profile = CompanyProfile::query()->first();
        $milestones = CompanyMilestone::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
        $values = CompanyValue::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
        $strengths = CompanyStrength::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
        $industries = CompanyIndustry::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
        $brands = Partner::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => [
                'profile' => $profile,
                'milestones' => $milestones,
                'values' => $values,
                'strengths' => $strengths,
                'industries' => $industries,
                'brands' => $brands,
            ],
        ]);
    }

    public function brands(): JsonResponse
    {
        $brands = Partner::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $brands,
        ]);
    }

    public function industries(): JsonResponse
    {
        $industries = CompanyIndustry::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $industries,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'company_name' => ['sometimes', 'string', 'max:180'],
            'founded_year' => ['sometimes', 'string', 'max:20'],
            'hero_title' => ['sometimes', 'string', 'max:200'],
            'hero_description' => ['sometimes', 'string', 'max:2000'],
            'hero_supporting_text' => ['nullable', 'string', 'max:255'],
            'hero_image' => ['nullable', 'string', 'max:255'],
            'overview_title' => ['sometimes', 'string', 'max:180'],
            'overview_intro' => ['sometimes', 'string', 'max:3000'],
            'overview_focus' => ['nullable', 'string', 'max:3000'],
            'overview_expertise' => ['nullable', 'string', 'max:3000'],
            'overview_commitment' => ['nullable', 'string', 'max:3000'],
            'overview_image' => ['nullable', 'string', 'max:255'],
            'vision_title' => ['sometimes', 'string', 'max:120'],
            'vision_text' => ['sometimes', 'string', 'max:2000'],
            'mission_title' => ['sometimes', 'string', 'max:120'],
            'mission_text' => ['sometimes', 'string', 'max:2000'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone_primary' => ['nullable', 'string', 'max:60'],
            'phone_secondary' => ['nullable', 'string', 'max:60'],
            'email_sales' => ['nullable', 'email', 'max:150'],
            'email_info' => ['nullable', 'email', 'max:150'],
            'website' => ['nullable', 'string', 'max:190'],
            'business_hours' => ['nullable', 'string', 'max:180'],
            'google_maps_url' => ['nullable', 'string', 'max:255'],
            'google_maps_embed_url' => ['nullable', 'string', 'max:255'],
            'company_profile_pdf' => ['nullable', 'string', 'max:255'],
            'why_choose_json' => ['nullable', 'array'],
        ]);

        foreach (['hero_image', 'overview_image', 'website', 'google_maps_url', 'google_maps_embed_url', 'company_profile_pdf'] as $urlField) {
            if (array_key_exists($urlField, $validated)) {
                $validated[$urlField] = $this->sanitizeAssetUrl($validated[$urlField]);
            }
        }

        $profile = CompanyProfile::query()->first();
        if (! $profile) {
            $profile = CompanyProfile::create(array_merge([
                'company_name' => 'PLANEC Co., Ltd',
                'hero_title' => 'Connecting Technology. Empowering Businesses.',
                'hero_description' => 'PLANEC delivers technology products and infrastructure solutions that help businesses build reliable, secure, and connected environments.',
                'overview_intro' => 'PLANEC Co., Ltd is a Cambodian ICT, networking, infrastructure, and security distributor and technology solutions provider.',
                'vision_text' => 'To be a trusted and reliable technology partner empowering businesses through modern, secure, and connected infrastructure solutions.',
                'mission_text' => 'To deliver quality ICT, networking, security, and infrastructure products and solutions backed by product knowledge, dependable service, and long-term customer relationships.',
            ], $validated));
        } else {
            $profile->update($validated);
        }

        return response()->json([
            'status' => 'success',
            'data' => $profile->fresh(),
        ]);
    }

    public function storeMilestone(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'label' => ['required', 'string', 'max:60'],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['required', 'string', 'max:2000'],
            'image_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $validated['image_url'] = $this->sanitizeAssetUrl($validated['image_url'] ?? null);
        $milestone = CompanyMilestone::create($validated);

        return response()->json(['status' => 'success', 'data' => $milestone], 201);
    }

    public function updateMilestone(Request $request, CompanyMilestone $milestone): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'label' => ['sometimes', 'string', 'max:60'],
            'title' => ['sometimes', 'string', 'max:180'],
            'description' => ['sometimes', 'string', 'max:2000'],
            'image_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if (array_key_exists('image_url', $validated)) {
            $validated['image_url'] = $this->sanitizeAssetUrl($validated['image_url']);
        }

        $milestone->update($validated);

        return response()->json(['status' => 'success', 'data' => $milestone->fresh()]);
    }

    public function destroyMilestone(Request $request, CompanyMilestone $milestone): JsonResponse
    {
        $this->authorizeStaff($request);
        $milestone->delete();

        return response()->json(['status' => 'success']);
    }

    public function storeValue(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:1000'],
            'icon' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $value = CompanyValue::create($validated);

        return response()->json(['status' => 'success', 'data' => $value], 201);
    }

    public function updateValue(Request $request, CompanyValue $value): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:120'],
            'description' => ['sometimes', 'string', 'max:1000'],
            'icon' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $value->update($validated);

        return response()->json(['status' => 'success', 'data' => $value->fresh()]);
    }

    public function destroyValue(Request $request, CompanyValue $value): JsonResponse
    {
        $this->authorizeStaff($request);
        $value->delete();

        return response()->json(['status' => 'success']);
    }

    public function storeStrength(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:1200'],
            'icon' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $strength = CompanyStrength::create($validated);

        return response()->json(['status' => 'success', 'data' => $strength], 201);
    }

    public function updateStrength(Request $request, CompanyStrength $strength): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:150'],
            'description' => ['sometimes', 'string', 'max:1200'],
            'icon' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $strength->update($validated);

        return response()->json(['status' => 'success', 'data' => $strength->fresh()]);
    }

    public function destroyStrength(Request $request, CompanyStrength $strength): JsonResponse
    {
        $this->authorizeStaff($request);
        $strength->delete();

        return response()->json(['status' => 'success']);
    }

    public function storeIndustry(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'slug' => ['nullable', 'string', 'max:120'],
            'title' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:1500'],
            'image_url' => ['nullable', 'string', 'max:255'],
            'solution_slug' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = Str::slug($validated['slug'] ?? $validated['title']);
        $validated['slug'] = $slug ?: 'industry-'.time();
        $validated['image_url'] = $this->sanitizeAssetUrl($validated['image_url'] ?? null);

        $industry = CompanyIndustry::create($validated);

        return response()->json(['status' => 'success', 'data' => $industry], 201);
    }

    public function updateIndustry(Request $request, CompanyIndustry $industry): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'slug' => ['sometimes', 'string', 'max:120'],
            'title' => ['sometimes', 'string', 'max:160'],
            'description' => ['sometimes', 'string', 'max:1500'],
            'image_url' => ['nullable', 'string', 'max:255'],
            'solution_slug' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if (array_key_exists('image_url', $validated)) {
            $validated['image_url'] = $this->sanitizeAssetUrl($validated['image_url']);
        }

        $industry->update($validated);

        return response()->json(['status' => 'success', 'data' => $industry->fresh()]);
    }

    public function destroyIndustry(Request $request, CompanyIndustry $industry): JsonResponse
    {
        $this->authorizeStaff($request);
        $industry->delete();

        return response()->json(['status' => 'success']);
    }
}
