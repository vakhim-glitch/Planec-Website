<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Document;
use App\Models\Product;
use App\Models\Solution;
use App\Models\SolutionApplication;
use App\Models\SolutionCategory;
use App\Models\SolutionComponent;
use App\Models\SolutionDocument;
use App\Support\UploadSafety;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SolutionController extends Controller
{
    /**
     * GET /api/solutions
     * Public listing of published solutions (staff may pass include_unpublished=1).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $isStaff = $user && in_array($user->role, ['admin', 'sales'], true);

        $query = Solution::query()
            ->with([
                'categories',
                'brands',
                'applications',
                'components',
                'documents',
                'relatedSolutions:id,slug,title,subtitle,short_description,cover_image,is_published,display_order',
            ])
            ->withCount(['products', 'categories', 'documents']);

        if (! ($isStaff && $request->boolean('include_unpublished'))) {
            $query->where('is_published', true);
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('overview', 'like', "%{$search}%");
            });
        }

        $solutions = $query->orderBy('display_order')->orderBy('id')->get();

        $processSetting = DB::table('solution_settings')->where('key', 'process_steps')->first();
        $processSteps = $processSetting ? json_decode($processSetting->value, true) : null;

        return response()->json([
            'status' => 'success',
            'data' => $solutions,
            'process_steps' => is_array($processSteps) ? $processSteps : [],
        ]);
    }

    /**
     * GET /api/solutions/{slug}
     * Retrieve a single solution detail record with full relationships.
     */
    public function show(Request $request, string $slug): JsonResponse
    {
        $user = $request->user('sanctum');
        $isStaff = $user && in_array($user->role, ['admin', 'sales'], true);

        $query = Solution::query()
            ->with([
                'categories',
                'brands',
                'applications',
                'components',
                'documents.document',
                'relatedSolutions:id,slug,title,subtitle,short_description,cover_image,is_published,display_order',
            ])
            ->where('slug', $slug);

        if (! $isStaff) {
            $query->where('is_published', true);
        }

        $solution = $query->firstOrFail();

        $products = $solution->products()
            ->where('products.is_active', true)
            ->get()
            ->map(fn (Product $product) => $this->formatProductForUser($product, $user));

        $payload = $solution->toArray();
        $payload['products'] = $products;

        return response()->json([
            'status' => 'success',
            'data' => $payload,
        ]);
    }

    /**
     * GET /api/solutions/{slug}/products
     * Filterable & paginated products assigned to a solution.
     */
    public function products(Request $request, string $slug): JsonResponse
    {
        $user = $request->user('sanctum');
        $solution = Solution::where('slug', $slug)->firstOrFail();

        $query = $solution->products()->where('products.is_active', true);

        if ($request->filled('category_id')) {
            $query->wherePivot('solution_category_id', (int) $request->input('category_id'));
        }

        if ($request->filled('subcategory')) {
            $subSlug = (string) $request->input('subcategory');
            $subCat = $solution->categories()->where('slug', $subSlug)->first();
            if ($subCat) {
                $query->wherePivot('solution_category_id', $subCat->id);
            }
        }

        if ($request->filled('brand')) {
            $query->where('products.brand_name', $request->input('brand'));
        }

        if ($request->filled('q')) {
            $search = trim((string) $request->input('q'));
            $query->where(function ($q) use ($search) {
                $q->where('products.part_number', 'like', "%{$search}%")
                    ->orWhere('products.description', 'like', "%{$search}%")
                    ->orWhere('products.brand_name', 'like', "%{$search}%");
            });
        }

        $perPage = max(1, min(100, (int) $request->input('per_page', 24)));
        $paginated = $query->paginate($perPage);
        $paginated->getCollection()->transform(fn (Product $p) => $this->formatProductForUser($p, $user));

        return response()->json([
            'status' => 'success',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * GET /api/solutions/{slug}/documents
     * Retrieve technical resources & PDF documentation linked to a solution.
     */
    public function documents(Request $request, string $slug): JsonResponse
    {
        $solution = Solution::where('slug', $slug)->firstOrFail();

        $query = $solution->documents()->with('document');

        if ($request->filled('document_type')) {
            $query->where('document_type', $request->input('document_type'));
        }

        if ($request->filled('brand')) {
            $query->where('brand_name', $request->input('brand'));
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->orderBy('display_order')->get(),
        ]);
    }

    /**
     * POST /api/admin/solutions
     * Create a new main solution (Admin / Sales Staff only).
     */
    public function store(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'title_kh' => 'nullable|string|max:255',
            'slug' => 'nullable|string|max:160|alpha_dash|unique:solutions,slug',
            'subtitle' => 'nullable|string|max:255',
            'short_description' => 'nullable|string|max:1500',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:2000',
            'hero_image' => 'nullable|string|max:500',
            'cover_image' => 'nullable|string|max:500',
            'overview' => 'nullable|string',
            'benefits' => 'nullable|array',
            'challenges' => 'nullable|array',
            'key_technologies' => 'nullable|array',
            'diagrams' => 'nullable|array',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'seo_image' => 'nullable|string|max:500',
            'is_published' => 'nullable|boolean',
            'display_order' => 'nullable|integer|min:0',
            'related_solution_ids' => 'nullable|array',
            'related_solution_ids.*' => 'integer|exists:solutions,id',
        ]);

        $slug = ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title']);

        if (Solution::where('slug', $slug)->exists()) {
            $slug .= '-'.time();
        }

        $solution = Solution::create([
            'slug' => $slug,
            'title' => $validated['title'],
            'title_kh' => $validated['title_kh'] ?? null,
            'subtitle' => $validated['subtitle'] ?? null,
            'short_description' => $validated['short_description'] ?? null,
            'hero_title' => $validated['hero_title'] ?? $validated['title'],
            'hero_description' => $validated['hero_description'] ?? ($validated['short_description'] ?? null),
            'hero_image' => $validated['hero_image'] ?? null,
            'cover_image' => $validated['cover_image'] ?? null,
            'overview' => $validated['overview'] ?? null,
            'benefits' => $validated['benefits'] ?? [],
            'challenges' => $validated['challenges'] ?? [],
            'key_technologies' => $validated['key_technologies'] ?? [],
            'diagrams' => $validated['diagrams'] ?? [],
            'seo_title' => $validated['seo_title'] ?? ($validated['title'].' | PLANEC Co., Ltd'),
            'seo_description' => $validated['seo_description'] ?? ($validated['short_description'] ?? null),
            'seo_image' => $validated['seo_image'] ?? ($validated['cover_image'] ?? null),
            'is_published' => $validated['is_published'] ?? true,
            'display_order' => $validated['display_order'] ?? ((int) Solution::max('display_order') + 1),
        ]);

        if (isset($validated['related_solution_ids'])) {
            $ids = array_values(array_unique(array_filter(
                $validated['related_solution_ids'],
                fn ($relId) => (int) $relId !== $solution->id
            )));
            $solution->relatedSolutions()->sync($ids);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Solution created successfully.',
            'data' => $solution->load(['categories', 'brands', 'applications', 'components', 'documents', 'relatedSolutions']),
        ], 201);
    }

    /**
     * PUT /api/admin/solutions/{id}
     * Update a solution, its content blocks, components, applications, SEO & relations.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'title_kh' => 'nullable|string|max:255',
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:160',
                'alpha_dash',
                Rule::unique('solutions', 'slug')->ignore($solution->id),
            ],
            'subtitle' => 'nullable|string|max:255',
            'short_description' => 'nullable|string|max:1500',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:2000',
            'hero_image' => 'nullable|string|max:500',
            'cover_image' => 'nullable|string|max:500',
            'overview' => 'nullable|string',
            'benefits' => 'nullable|array',
            'challenges' => 'nullable|array',
            'key_technologies' => 'nullable|array',
            'diagrams' => 'nullable|array',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'seo_image' => 'nullable|string|max:500',
            'is_published' => 'nullable|boolean',
            'display_order' => 'nullable|integer|min:0',
            'components' => 'nullable|array',
            'applications' => 'nullable|array',
            'related_solution_ids' => 'nullable|array',
            'related_solution_ids.*' => 'integer|exists:solutions,id',
        ]);

        DB::transaction(function () use ($solution, $validated) {
            $updateFields = collect($validated)->except(['components', 'applications', 'related_solution_ids'])->all();
            if (isset($updateFields['slug'])) {
                $updateFields['slug'] = Str::slug($updateFields['slug']);
            }
            $solution->update($updateFields);

            if (array_key_exists('components', $validated) && is_array($validated['components'])) {
                $solution->components()->delete();
                foreach ($validated['components'] as $idx => $comp) {
                    if (empty($comp['name'])) {
                        continue;
                    }
                    SolutionComponent::create([
                        'solution_id' => $solution->id,
                        'solution_category_id' => $comp['solution_category_id'] ?? null,
                        'name' => trim((string) $comp['name']),
                        'role' => $comp['role'] ?? null,
                        'description' => $comp['description'] ?? null,
                        'icon' => $comp['icon'] ?? 'Cpu',
                        'display_order' => $idx + 1,
                    ]);
                }
            }

            if (array_key_exists('applications', $validated) && is_array($validated['applications'])) {
                $solution->applications()->delete();
                foreach ($validated['applications'] as $idx => $app) {
                    if (empty($app['title'])) {
                        continue;
                    }
                    SolutionApplication::create([
                        'solution_id' => $solution->id,
                        'title' => trim((string) $app['title']),
                        'industry' => $app['industry'] ?? null,
                        'description' => $app['description'] ?? null,
                        'icon' => $app['icon'] ?? 'Building2',
                        'display_order' => $idx + 1,
                    ]);
                }
            }

            if (array_key_exists('related_solution_ids', $validated) && is_array($validated['related_solution_ids'])) {
                $ids = array_values(array_unique(array_filter(
                    $validated['related_solution_ids'],
                    fn ($relId) => (int) $relId !== $solution->id
                )));
                $solution->relatedSolutions()->sync($ids);
            }
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Solution updated successfully.',
            'data' => $solution->fresh(['categories', 'brands', 'applications', 'components', 'documents', 'relatedSolutions']),
        ]);
    }

    /**
     * DELETE /api/admin/solutions/{id}
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);
        $solution->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Solution deleted successfully.',
        ]);
    }

    /**
     * POST /api/admin/solutions/{id}/image
     * Upload hero_image, cover_image, or seo_image securely.
     */
    public function uploadImage(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'field' => 'nullable|in:hero_image,cover_image,seo_image',
            'image' => 'required|file|mimes:png,jpg,jpeg,webp|mimetypes:image/png,image/jpeg,image/webp|max:5120',
        ]);

        $field = $validated['field'] ?? 'cover_image';
        $file = $request->file('image');
        $ext = UploadSafety::safeExtension($file, ['png', 'jpg', 'webp'], 'png');
        $filename = (Str::slug($solution->slug.'-'.$field) ?: 'solution').'-'.time().'.'.$ext;
        $path = $file->storeAs('solutions/images', $filename, 'public');
        $url = Storage::url($path);

        $solution->{$field} = $url;
        $solution->save();

        return response()->json([
            'status' => 'success',
            'field' => $field,
            'image_url' => $url,
            'data' => $solution,
        ]);
    }

    /**
     * POST /api/admin/solutions/{id}/categories
     * Create or update a solution subcategory (with optional image upload).
     */
    public function storeCategory(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'nullable|integer|exists:solution_categories,id',
            'name' => 'required|string|max:255',
            'name_kh' => 'nullable|string|max:255',
            'slug' => 'nullable|string|max:160|alpha_dash',
            'description' => 'nullable|string|max:2000',
            'icon' => 'nullable|string|max:60',
            'display_order' => 'nullable|integer|min:0',
            'image' => 'nullable|file|mimes:png,jpg,jpeg,webp|mimetypes:image/png,image/jpeg,image/webp|max:5120',
            'image_url' => 'nullable|string|max:500',
        ]);

        $imageUrl = $validated['image_url'] ?? null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $ext = UploadSafety::safeExtension($file, ['png', 'jpg', 'webp'], 'png');
            $filename = (Str::slug($solution->slug.'-'.$validated['name']) ?: 'category').'-'.time().'.'.$ext;
            $path = $file->storeAs('solutions/categories', $filename, 'public');
            $imageUrl = Storage::url($path);
        }

        $slug = ! empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['name']);

        if (! empty($validated['category_id'])) {
            $category = SolutionCategory::where('solution_id', $solution->id)
                ->findOrFail((int) $validated['category_id']);
            $category->update([
                'name' => $validated['name'],
                'name_kh' => $validated['name_kh'] ?? $category->name_kh,
                'slug' => $slug,
                'description' => $validated['description'] ?? $category->description,
                'icon' => $validated['icon'] ?? $category->icon,
                'image_url' => $imageUrl ?? $category->image_url,
                'display_order' => $validated['display_order'] ?? $category->display_order,
            ]);
        } else {
            $category = SolutionCategory::updateOrCreate(
                ['solution_id' => $solution->id, 'slug' => $slug],
                [
                    'name' => $validated['name'],
                    'name_kh' => $validated['name_kh'] ?? null,
                    'description' => $validated['description'] ?? null,
                    'icon' => $validated['icon'] ?? 'Layers',
                    'image_url' => $imageUrl,
                    'display_order' => $validated['display_order'] ?? ($solution->categories()->count() + 1),
                ]
            );
        }

        return response()->json([
            'status' => 'success',
            'data' => $category,
            'categories' => $solution->categories()->get(),
        ], 201);
    }

    /**
     * DELETE /api/admin/solutions/{id}/categories/{categoryId}
     */
    public function destroyCategory(Request $request, int $id, int $categoryId): JsonResponse
    {
        $this->authorizeStaff($request);

        $category = SolutionCategory::where('solution_id', $id)->findOrFail($categoryId);
        $category->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Subcategory deleted.',
        ]);
    }

    /**
     * POST /api/admin/solutions/{id}/products
     * Sync existing products assigned to a solution without duplicating product records.
     */
    public function syncProducts(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'products' => 'required|array',
            'products.*.product_id' => 'required|integer|exists:products,id',
            'products.*.solution_category_id' => 'nullable|integer|exists:solution_categories,id',
            'products.*.display_order' => 'nullable|integer|min:0',
        ]);

        $syncData = [];
        foreach ($validated['products'] as $idx => $item) {
            $pid = (int) $item['product_id'];
            $syncData[$pid] = [
                'solution_category_id' => $item['solution_category_id'] ?? null,
                'display_order' => $item['display_order'] ?? ($idx + 1),
            ];
        }

        $solution->products()->sync($syncData);

        return response()->json([
            'status' => 'success',
            'message' => 'Solution products updated.',
            'count' => count($syncData),
        ]);
    }

    /**
     * POST /api/admin/solutions/{id}/brands
     * Sync existing verified brands assigned to a solution without duplicating brand records.
     */
    public function syncBrands(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'brand_ids' => 'required|array',
            'brand_ids.*' => 'integer|exists:brands,id',
        ]);

        $syncData = [];
        foreach (array_values(array_unique($validated['brand_ids'])) as $idx => $brandId) {
            $syncData[(int) $brandId] = ['display_order' => $idx + 1];
        }

        $solution->brands()->sync($syncData);

        return response()->json([
            'status' => 'success',
            'message' => 'Solution brands updated.',
            'data' => $solution->brands()->get(),
        ]);
    }

    /**
     * POST /api/admin/solutions/{id}/documents
     * Attach an existing Document record, upload a PDF file, or save a verified PDF URL.
     */
    public function storeDocument(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $solution = Solution::findOrFail($id);

        $validated = $request->validate([
            'document_id' => 'nullable|integer|exists:documents,id',
            'solution_category_id' => 'nullable|integer|exists:solution_categories,id',
            'title' => 'required|string|max:255',
            'document_type' => 'nullable|string|max:100',
            'brand_name' => 'nullable|string|max:120',
            'source_url' => 'nullable|url:http,https|max:500',
            'description' => 'nullable|string|max:1500',
            'file' => 'nullable|file|mimes:pdf|mimetypes:application/pdf|max:20480',
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $filename = (Str::slug($validated['title']) ?: 'document').'-'.time().'.pdf';
            $stored = $file->storeAs('solutions/documents', $filename, 'public');
            $filePath = Storage::url($stored);
        }

        $doc = SolutionDocument::create([
            'solution_id' => $solution->id,
            'solution_category_id' => $validated['solution_category_id'] ?? null,
            'document_id' => $validated['document_id'] ?? null,
            'title' => $validated['title'],
            'document_type' => $validated['document_type'] ?? 'Datasheet',
            'brand_name' => $validated['brand_name'] ?? 'PLANEC',
            'file_path' => $filePath,
            'source_url' => $validated['source_url'] ?? null,
            'description' => $validated['description'] ?? null,
            'display_order' => $solution->documents()->count() + 1,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $doc,
        ], 201);
    }

    /**
     * DELETE /api/admin/solutions/{id}/documents/{documentId}
     */
    public function destroyDocument(Request $request, int $id, int $documentId): JsonResponse
    {
        $this->authorizeStaff($request);

        $doc = SolutionDocument::where('solution_id', $id)->findOrFail($documentId);
        UploadSafety::deleteConfinedPublicFile($doc->file_path, 'solutions/documents');
        $doc->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Solution document deleted.',
        ]);
    }

    /**
     * PUT /api/admin/solutions/settings/process
     * Update editable Solution Process steps shown on the Solutions landing page.
     */
    public function updateProcessSteps(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'steps' => 'required|array|min:1|max:10',
            'steps.*.title' => 'required|string|max:180',
            'steps.*.description' => 'nullable|string|max:600',
        ]);

        DB::table('solution_settings')->updateOrInsert(
            ['key' => 'process_steps'],
            [
                'value' => json_encode(array_values($validated['steps'])),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        return response()->json([
            'status' => 'success',
            'process_steps' => array_values($validated['steps']),
        ]);
    }

    private function formatProductForUser(Product $product, $user): array
    {
        $canSeeReseller = $user && in_array($user->role, ['reseller', 'admin', 'sales'], true);
        $data = $product->toArray();
        if (! $canSeeReseller) {
            $data['reseller_price'] = null;
        }

        return $data;
    }

    private function authorizeStaff(Request $request): void
    {
        if (! in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Staff authorization required.');
        }
    }
}
