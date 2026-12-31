<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Product;
use App\Models\SolutionProject;
use App\Models\SolutionProjectDiagram;
use App\Models\SolutionProjectDocument;
use App\Models\SolutionProjectImage;
use App\Models\SolutionProjectLink;
use App\Models\SolutionProjectVideo;
use App\Models\SolutionShowcaseCategory;
use App\Models\User;
use App\Support\UploadSafety;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SolutionProjectController extends Controller
{
    /**
     * Resolve authenticated Sanctum user even on public routes (for Admin ?preview=1).
     */
    private function resolveAuthenticatedUser(Request $request): ?User
    {
        $user = $request->user() ?? auth('sanctum')->user();

        return $user instanceof User ? $user : null;
    }

    private function isAdminUser(?User $user): bool
    {
        if (! $user) {
            return false;
        }

        return in_array(strtolower((string) $user->role), ['admin', 'staff', 'super_admin'], true);
    }

    private function authorizeAdmin(Request $request): ?JsonResponse
    {
        $user = $this->resolveAuthenticatedUser($request);
        if (! $this->isAdminUser($user)) {
            return response()->json([
                'message' => 'Administrator or authorized staff access required.',
            ], 403);
        }

        return null;
    }

    private function isSafeHttpUrl(?string $url): bool
    {
        if (! $url) {
            return false;
        }
        $trimmed = trim($url);
        if (str_starts_with($trimmed, '/storage/') || str_starts_with($trimmed, '/assets/')) {
            return ! str_contains($trimmed, '..') && ! str_contains($trimmed, "\0");
        }
        if (! filter_var($trimmed, FILTER_VALIDATE_URL)) {
            return false;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));

        return in_array($scheme, ['http', 'https'], true);
    }

    private function extractYouTubeVideoId(?string $url): ?string
    {
        if (! $url) {
            return null;
        }
        $patterns = [
            '/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/',
        ];
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $url, $matches)) {
                return $matches[1];
            }
        }

        return null;
    }

    private function serializeCategory(SolutionShowcaseCategory $cat, bool $includeDraftCount = false): array
    {
        $projectsQuery = $cat->projects();
        if (! $includeDraftCount) {
            $projectsQuery->whereIn('status', ['published', 'demo']);
        }

        return [
            'id' => $cat->id,
            'slug' => $cat->slug,
            'name' => $cat->name,
            'shortDescription' => $cat->short_description,
            'description' => $cat->description,
            'icon' => $cat->icon,
            'coverImage' => $cat->cover_image,
            'displayOrder' => $cat->display_order,
            'isPublished' => (bool) $cat->is_published,
            'projectsCount' => $projectsQuery->count(),
        ];
    }

    private function serializeProject(SolutionProject $project, bool $withDetails = false): array
    {
        $payload = [
            'id' => $project->id,
            'categoryId' => $project->category_id,
            'categorySlug' => $project->category?->slug,
            'categoryName' => $project->category?->name,
            'slug' => $project->slug,
            'title' => $project->title,
            'shortDescription' => $project->short_description,
            'coverImage' => $project->cover_image,
            'status' => $project->status,
            'isFeatured' => (bool) $project->is_featured,
            'brandName' => $project->brand_name,
            'technologyTags' => $project->technology_tags ?? [],
            'displayOrder' => $project->display_order,
            'publishedAt' => $project->published_at?->toIso8601String(),
            'createdAt' => $project->created_at?->toIso8601String(),
            'updatedAt' => $project->updated_at?->toIso8601String(),
            'videosCount' => $project->relationLoaded('videos') ? $project->videos->count() : $project->videos()->count(),
            'documentsCount' => $project->relationLoaded('documents') ? $project->documents->count() : $project->documents()->count(),
            'imagesCount' => $project->relationLoaded('images') ? $project->images->count() : $project->images()->count(),
            'linksCount' => $project->relationLoaded('links') ? $project->links->count() : $project->links()->count(),
            'diagramsCount' => $project->relationLoaded('diagrams') ? $project->diagrams->count() : $project->diagrams()->count(),
        ];

        if ($withDetails) {
            $payload['fullDescription'] = $project->full_description;
            $payload['problemStatement'] = $project->problem_statement;
            $payload['howItWorks'] = $project->how_it_works;
            $payload['applicationsText'] = $project->applications_text;
            $payload['seoTitle'] = $project->seo_title;
            $payload['seoDescription'] = $project->seo_description;

            $payload['images'] = $project->images->map(fn (SolutionProjectImage $img) => [
                'id' => $img->id,
                'imageUrl' => $img->image_url,
                'caption' => $img->caption,
                'altText' => $img->alt_text,
                'displayOrder' => $img->display_order,
            ])->values()->all();

            $payload['videos'] = $project->videos->map(fn (SolutionProjectVideo $v) => [
                'id' => $v->id,
                'title' => $v->title,
                'description' => $v->description,
                'platform' => $v->platform,
                'videoUrl' => $v->video_url,
                'youtubeVideoId' => $v->youtube_video_id,
                'thumbnailUrl' => $v->thumbnail_url,
                'displayOrder' => $v->display_order,
            ])->values()->all();

            $payload['documents'] = $project->documents->map(fn (SolutionProjectDocument $d) => [
                'id' => $d->id,
                'title' => $d->title,
                'description' => $d->description,
                'documentType' => $d->document_type,
                'fileUrl' => $d->file_url,
                'fileName' => $d->file_name,
                'fileSizeBytes' => $d->file_size_bytes,
                'mimeType' => $d->mime_type,
                'displayOrder' => $d->display_order,
            ])->values()->all();

            $payload['links'] = $project->links->map(fn (SolutionProjectLink $l) => [
                'id' => $l->id,
                'title' => $l->title,
                'description' => $l->description,
                'url' => $l->url,
                'platformType' => $l->platform_type,
                'icon' => $l->icon,
                'thumbnailUrl' => $l->thumbnail_url,
                'displayOrder' => $l->display_order,
            ])->values()->all();

            $payload['diagrams'] = $project->diagrams->map(fn (SolutionProjectDiagram $dg) => [
                'id' => $dg->id,
                'title' => $dg->title,
                'description' => $dg->description,
                'diagramType' => $dg->diagram_type,
                'fileUrl' => $dg->file_url,
                'flowNodes' => $dg->flow_nodes ?? [],
                'isIllustration' => (bool) $dg->is_illustration,
                'displayOrder' => $dg->display_order,
            ])->values()->all();

            $payload['products'] = $project->products->map(fn (Product $p) => [
                'id' => $p->id,
                'partNumber' => $p->part_number,
                'name' => $p->name,
                'brand' => $p->brand?->name ?? null,
                'category' => $p->category?->name ?? null,
                'image' => $p->image_url,
                'listPrice' => (float) ($p->list_price ?? 0),
                'resellerPrice' => (float) ($p->reseller_price ?? 0),
                'roleLabel' => $p->pivot?->role_label,
                'displayOrder' => (int) ($p->pivot?->display_order ?? 0),
            ])->values()->all();

            $payload['brands'] = $project->brands->map(fn (Brand $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'slug' => $b->slug ?? Str::slug($b->name),
            ])->values()->all();
        }

        return $payload;
    }

    // -------------------------------------------------------------------------
    // PUBLIC ENDPOINTS
    // -------------------------------------------------------------------------

    public function categories(Request $request): JsonResponse
    {
        $isAdmin = $this->isAdminUser($this->resolveAuthenticatedUser($request));
        $includeUnpublished = $isAdmin && $request->boolean('include_unpublished');

        $query = SolutionShowcaseCategory::query()
            ->orderBy('display_order')
            ->orderBy('id');

        if (! $includeUnpublished) {
            $query->where('is_published', true);
        }

        $categories = $query->get()->map(
            fn (SolutionShowcaseCategory $cat) => $this->serializeCategory($cat, $includeUnpublished)
        );

        return response()->json(['data' => $categories]);
    }

    public function index(Request $request): JsonResponse
    {
        $isAdmin = $this->isAdminUser($this->resolveAuthenticatedUser($request));
        $includeDrafts = $isAdmin && $request->boolean('include_drafts');

        $query = SolutionProject::query()
            ->with(['category', 'videos', 'documents', 'images', 'links', 'diagrams']);

        if (! $includeDrafts) {
            $query->whereIn('status', ['published', 'demo'])
                ->whereHas('category', fn ($q) => $q->where('is_published', true));
        } elseif ($request->filled('status') && in_array($request->string('status')->toString(), ['draft', 'demo', 'published'], true)) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('category') && $request->string('category')->toString() !== 'all') {
            $catFilter = $request->string('category')->toString();
            $query->whereHas('category', fn ($q) => $q->where('slug', $catFilter));
        }

        if ($request->filled('brand')) {
            $brand = $request->string('brand')->toString();
            $query->where(function ($q) use ($brand) {
                $q->where('brand_name', 'like', "%{$brand}%")
                    ->orWhereHas('brands', fn ($bq) => $bq->where('name', 'like', "%{$brand}%"));
            });
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->boolean('video_available')) {
            $query->has('videos');
        }

        if ($request->boolean('docs_available')) {
            $query->has('documents');
        }

        if ($request->filled('search')) {
            $term = trim($request->string('search')->toString());
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', "%{$term}%")
                    ->orWhere('short_description', 'like', "%{$term}%")
                    ->orWhere('full_description', 'like', "%{$term}%")
                    ->orWhere('brand_name', 'like', "%{$term}%")
                    ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', "%{$term}%"))
                    ->orWhereHas('products', fn ($pq) => $pq->where('name', 'like', "%{$term}%")->orWhere('part_number', 'like', "%{$term}%"));
            });
        }

        $sort = $request->string('sort', 'order')->toString();
        if ($sort === 'latest') {
            $query->orderByDesc('published_at')->orderByDesc('id');
        } elseif ($sort === 'featured') {
            $query->orderByDesc('is_featured')->orderBy('display_order')->orderByDesc('id');
        } else {
            $query->orderBy('display_order')->orderByDesc('id');
        }

        $perPage = max(1, min(60, $request->integer('per_page', 12)));
        $paginator = $query->paginate($perPage);

        return response()->json([
            'data' => collect($paginator->items())->map(fn (SolutionProject $p) => $this->serializeProject($p, false))->values(),
            'meta' => [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    private function findAccessibleProject(Request $request, string $slug): ?SolutionProject
    {
        $project = SolutionProject::query()
            ->with(['category', 'images', 'videos', 'documents', 'links', 'diagrams', 'products.brand', 'products.category', 'brands'])
            ->where('slug', $slug)
            ->first();

        if (! $project) {
            return null;
        }

        if (! $project->isPubliclyVisible()) {
            $isAdmin = $this->isAdminUser($this->resolveAuthenticatedUser($request));
            $wantsPreview = $request->boolean('preview');
            if (! ($isAdmin && $wantsPreview)) {
                return null;
            }
        }

        return $project;
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $project = $this->findAccessibleProject($request, $slug);
        if (! $project) {
            return response()->json(['message' => 'Solution project not found.'], 404);
        }

        $isPreview = ! $project->isPubliclyVisible();

        return response()->json([
            'data' => $this->serializeProject($project, true),
            'previewMode' => $isPreview,
        ]);
    }

    public function videos(Request $request, string $slug): JsonResponse
    {
        $project = $this->findAccessibleProject($request, $slug);
        if (! $project) {
            return response()->json(['message' => 'Solution project not found.'], 404);
        }

        return response()->json([
            'data' => $this->serializeProject($project, true)['videos'],
        ]);
    }

    public function documents(Request $request, string $slug): JsonResponse
    {
        $project = $this->findAccessibleProject($request, $slug);
        if (! $project) {
            return response()->json(['message' => 'Solution project not found.'], 404);
        }

        return response()->json([
            'data' => $this->serializeProject($project, true)['documents'],
        ]);
    }

    public function products(Request $request, string $slug): JsonResponse
    {
        $project = $this->findAccessibleProject($request, $slug);
        if (! $project) {
            return response()->json(['message' => 'Solution project not found.'], 404);
        }

        return response()->json([
            'data' => $this->serializeProject($project, true)['products'],
        ]);
    }

    // -------------------------------------------------------------------------
    // ADMIN CATEGORY MANAGEMENT
    // -------------------------------------------------------------------------

    public function storeCategory(Request $request): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:120', 'unique:solution_showcase_categories,slug'],
            'short_description' => ['nullable', 'string', 'max:280'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string', 'max:60'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $coverUrl = $validated['cover_image'] ?? null;
        if ($request->hasFile('cover_image_file')) {
            $path = $request->file('cover_image_file')->store('solutions/categories', 'public');
            $coverUrl = Storage::url($path);
        } elseif ($coverUrl && ! $this->isSafeHttpUrl($coverUrl)) {
            return response()->json(['message' => 'Cover image URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        $slug = ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['name']);

        $category = SolutionShowcaseCategory::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'short_description' => $validated['short_description'] ?? null,
            'description' => $validated['description'] ?? null,
            'icon' => $validated['icon'] ?? 'Shield',
            'cover_image' => $coverUrl,
            'display_order' => $validated['display_order'] ?? 0,
            'is_published' => $validated['is_published'] ?? true,
        ]);

        return response()->json(['data' => $this->serializeCategory($category, true)], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $category = SolutionShowcaseCategory::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:160'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:120', Rule::unique('solution_showcase_categories', 'slug')->ignore($category->id)],
            'short_description' => ['nullable', 'string', 'max:280'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string', 'max:60'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if ($request->hasFile('cover_image_file')) {
            $path = $request->file('cover_image_file')->store('solutions/categories', 'public');
            $validated['cover_image'] = Storage::url($path);
        } elseif (! empty($validated['cover_image']) && ! $this->isSafeHttpUrl($validated['cover_image'])) {
            return response()->json(['message' => 'Cover image URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $category->update($validated);

        return response()->json(['data' => $this->serializeCategory($category->fresh(), true)]);
    }

    public function destroyCategory(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $category = SolutionShowcaseCategory::findOrFail($id);
        $category->delete();

        return response()->json(['message' => 'Solution category deleted.']);
    }

    // -------------------------------------------------------------------------
    // ADMIN PROJECT MANAGEMENT
    // -------------------------------------------------------------------------

    public function storeProject(Request $request): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:solution_showcase_categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:150', 'unique:solution_projects,slug'],
            'short_description' => ['required', 'string', 'max:400'],
            'full_description' => ['nullable', 'string'],
            'problem_statement' => ['nullable', 'string'],
            'how_it_works' => ['nullable', 'string'],
            'applications_text' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'status' => ['nullable', Rule::in(['draft', 'demo', 'published'])],
            'is_featured' => ['nullable', 'boolean'],
            'brand_name' => ['nullable', 'string', 'max:120'],
            'technology_tags' => ['nullable', 'array'],
            'technology_tags.*' => ['string', 'max:60'],
            'seo_title' => ['nullable', 'string', 'max:200'],
            'seo_description' => ['nullable', 'string', 'max:400'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'product_ids' => ['nullable', 'array'],
            'product_ids.*' => ['integer', 'exists:products,id'],
            'brand_ids' => ['nullable', 'array'],
            'brand_ids.*' => ['integer', 'exists:brands,id'],
        ]);

        $coverUrl = $validated['cover_image'] ?? null;
        if ($request->hasFile('cover_image_file')) {
            $path = $request->file('cover_image_file')->store('solutions/projects', 'public');
            $coverUrl = Storage::url($path);
        } elseif ($coverUrl && ! $this->isSafeHttpUrl($coverUrl)) {
            return response()->json(['message' => 'Cover image URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        $slug = ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title']);

        $status = $validated['status'] ?? 'draft';

        $project = SolutionProject::create([
            'category_id' => $validated['category_id'],
            'slug' => $slug,
            'title' => $validated['title'],
            'short_description' => $validated['short_description'],
            'full_description' => $validated['full_description'] ?? null,
            'problem_statement' => $validated['problem_statement'] ?? null,
            'how_it_works' => $validated['how_it_works'] ?? null,
            'applications_text' => $validated['applications_text'] ?? null,
            'cover_image' => $coverUrl,
            'status' => $status,
            'is_featured' => $validated['is_featured'] ?? false,
            'brand_name' => $validated['brand_name'] ?? null,
            'technology_tags' => $validated['technology_tags'] ?? [],
            'seo_title' => $validated['seo_title'] ?? null,
            'seo_description' => $validated['seo_description'] ?? null,
            'display_order' => $validated['display_order'] ?? 0,
            'published_at' => in_array($status, ['published', 'demo'], true) ? now() : null,
        ]);

        if (isset($validated['product_ids'])) {
            $syncData = [];
            foreach ($validated['product_ids'] as $idx => $productId) {
                $syncData[$productId] = ['display_order' => $idx];
            }
            $project->products()->sync($syncData);
        }

        if (isset($validated['brand_ids'])) {
            $syncData = [];
            foreach ($validated['brand_ids'] as $idx => $brandId) {
                $syncData[$brandId] = ['display_order' => $idx];
            }
            $project->brands()->sync($syncData);
        }

        $project->load(['category', 'images', 'videos', 'documents', 'links', 'diagrams', 'products.brand', 'products.category', 'brands']);

        return response()->json(['data' => $this->serializeProject($project, true)], 201);
    }

    public function updateProject(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['sometimes', 'integer', 'exists:solution_showcase_categories,id'],
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:150', Rule::unique('solution_projects', 'slug')->ignore($project->id)],
            'short_description' => ['sometimes', 'required', 'string', 'max:400'],
            'full_description' => ['nullable', 'string'],
            'problem_statement' => ['nullable', 'string'],
            'how_it_works' => ['nullable', 'string'],
            'applications_text' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'status' => ['sometimes', Rule::in(['draft', 'demo', 'published'])],
            'is_featured' => ['sometimes', 'boolean'],
            'brand_name' => ['nullable', 'string', 'max:120'],
            'technology_tags' => ['nullable', 'array'],
            'technology_tags.*' => ['string', 'max:60'],
            'seo_title' => ['nullable', 'string', 'max:200'],
            'seo_description' => ['nullable', 'string', 'max:400'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'product_ids' => ['nullable', 'array'],
            'product_ids.*' => ['integer', 'exists:products,id'],
            'brand_ids' => ['nullable', 'array'],
            'brand_ids.*' => ['integer', 'exists:brands,id'],
        ]);

        if ($request->hasFile('cover_image_file')) {
            $path = $request->file('cover_image_file')->store('solutions/projects', 'public');
            $validated['cover_image'] = Storage::url($path);
        } elseif (! empty($validated['cover_image']) && ! $this->isSafeHttpUrl($validated['cover_image'])) {
            return response()->json(['message' => 'Cover image URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        if (isset($validated['status']) && in_array($validated['status'], ['published', 'demo'], true) && ! $project->published_at) {
            $validated['published_at'] = now();
        }

        $productIds = $validated['product_ids'] ?? null;
        $brandIds = $validated['brand_ids'] ?? null;
        unset($validated['product_ids'], $validated['brand_ids'], $validated['cover_image_file']);

        $project->update($validated);

        if (is_array($productIds)) {
            $syncData = [];
            foreach ($productIds as $idx => $productId) {
                $syncData[$productId] = ['display_order' => $idx];
            }
            $project->products()->sync($syncData);
        }

        if (is_array($brandIds)) {
            $syncData = [];
            foreach ($brandIds as $idx => $brandId) {
                $syncData[$brandId] = ['display_order' => $idx];
            }
            $project->brands()->sync($syncData);
        }

        $project->load(['category', 'images', 'videos', 'documents', 'links', 'diagrams', 'products.brand', 'products.category', 'brands']);

        return response()->json(['data' => $this->serializeProject($project, true)]);
    }

    public function destroyProject(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);
        $project->delete();

        return response()->json(['message' => 'Solution project deleted.']);
    }

    // -------------------------------------------------------------------------
    // ADMIN MEDIA: GALLERY IMAGES, VIDEOS, DOCUMENTS, LINKS, DIAGRAMS
    // -------------------------------------------------------------------------

    public function storeImage(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'caption' => ['nullable', 'string', 'max:260'],
            'alt_text' => ['nullable', 'string', 'max:200'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $url = $validated['image_url'] ?? null;
        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('solutions/gallery', 'public');
            $url = Storage::url($path);
        }

        if (! $this->isSafeHttpUrl($url)) {
            return response()->json(['message' => 'A valid image file or HTTP/HTTPS image URL is required.'], 422);
        }

        $image = $project->images()->create([
            'image_url' => $url,
            'caption' => $validated['caption'] ?? null,
            'alt_text' => $validated['alt_text'] ?? $project->title,
            'display_order' => $validated['display_order'] ?? $project->images()->count(),
        ]);

        return response()->json(['data' => $image], 201);
    }

    public function destroyImage(Request $request, int $id, int $imageId): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $image = SolutionProjectImage::where('project_id', $id)->findOrFail($imageId);
        $image->delete();

        return response()->json(['message' => 'Gallery image deleted.']);
    }

    public function storeVideo(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'platform' => ['required', Rule::in(['youtube', 'facebook', 'mp4', 'external'])],
            'video_url' => ['nullable', 'string', 'max:1000'],
            'video_file' => ['nullable', 'file', 'mimes:mp4', 'max:51200'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $videoUrl = $validated['video_url'] ?? null;
        if ($request->hasFile('video_file')) {
            $path = $request->file('video_file')->store('solutions/videos', 'public');
            $videoUrl = Storage::url($path);
            $validated['platform'] = 'mp4';
        }

        if (! $this->isSafeHttpUrl($videoUrl)) {
            return response()->json(['message' => 'Video URL must use a valid http:// or https:// URL or uploaded MP4 file.'], 422);
        }

        if (! empty($validated['thumbnail_url']) && ! $this->isSafeHttpUrl($validated['thumbnail_url'])) {
            return response()->json(['message' => 'Thumbnail URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        $youtubeId = $validated['platform'] === 'youtube' ? $this->extractYouTubeVideoId($videoUrl) : null;

        $video = $project->videos()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'platform' => $validated['platform'],
            'video_url' => $videoUrl,
            'youtube_video_id' => $youtubeId,
            'thumbnail_url' => $validated['thumbnail_url'] ?? ($youtubeId ? "https://img.youtube.com/vi/{$youtubeId}/hqdefault.jpg" : null),
            'display_order' => $validated['display_order'] ?? $project->videos()->count(),
        ]);

        return response()->json(['data' => $video], 201);
    }

    public function destroyVideo(Request $request, int $id, int $videoId): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $video = SolutionProjectVideo::where('project_id', $id)->findOrFail($videoId);
        $video->delete();

        return response()->json(['message' => 'Project video deleted.']);
    }

    public function storeDocument(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'document_type' => ['required', 'string', 'max:80'],
            'file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:20480'],
            'file_url' => ['nullable', 'string', 'max:1000'],
            'file_name' => ['nullable', 'string', 'max:260'],
            'file_size_bytes' => ['nullable', 'integer', 'min:0'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $fileUrl = $validated['file_url'] ?? null;
        $fileName = $validated['file_name'] ?? null;
        $fileSize = $validated['file_size_bytes'] ?? null;
        $mimeType = 'application/pdf';

        if ($request->hasFile('file')) {
            $uploaded = $request->file('file');
            $path = $uploaded->store('solutions/documents', 'public');
            $fileUrl = Storage::url($path);
            $fileName = $uploaded->getClientOriginalName();
            $fileSize = $uploaded->getSize();
            $mimeType = $uploaded->getClientMimeType();
        }

        if (! $this->isSafeHttpUrl($fileUrl)) {
            return response()->json(['message' => 'A valid PDF/image file or HTTP/HTTPS document URL is required.'], 422);
        }

        $doc = $project->documents()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'document_type' => $validated['document_type'],
            'file_url' => $fileUrl,
            'file_name' => $fileName ?: basename((string) parse_url($fileUrl, PHP_URL_PATH)),
            'file_size_bytes' => $fileSize,
            'mime_type' => $mimeType,
            'display_order' => $validated['display_order'] ?? $project->documents()->count(),
        ]);

        return response()->json(['data' => $doc], 201);
    }

    public function destroyDocument(Request $request, int $id, int $documentId): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $doc = SolutionProjectDocument::where('project_id', $id)->findOrFail($documentId);
        $doc->delete();

        return response()->json(['message' => 'Project document deleted.']);
    }

    public function storeLink(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'url' => ['required', 'string', 'max:1000'],
            'platform_type' => ['required', 'string', 'max:60'],
            'icon' => ['nullable', 'string', 'max:60'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);

        if (! filter_var($validated['url'], FILTER_VALIDATE_URL)
            || ! in_array(strtolower((string) parse_url($validated['url'], PHP_URL_SCHEME)), ['http', 'https'], true)
        ) {
            return response()->json(['message' => 'External links must start with http:// or https://.'], 422);
        }

        $link = $project->links()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'url' => $validated['url'],
            'platform_type' => $validated['platform_type'],
            'icon' => $validated['icon'] ?? 'ExternalLink',
            'thumbnail_url' => $validated['thumbnail_url'] ?? null,
            'display_order' => $validated['display_order'] ?? $project->links()->count(),
        ]);

        return response()->json(['data' => $link], 201);
    }

    public function destroyLink(Request $request, int $id, int $linkId): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $link = SolutionProjectLink::where('project_id', $id)->findOrFail($linkId);
        $link->delete();

        return response()->json(['message' => 'External link deleted.']);
    }

    public function storeDiagram(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $project = SolutionProject::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'diagram_type' => ['required', Rule::in(['image', 'flow'])],
            'file' => ['nullable', 'file', 'mimes:png,jpg,jpeg,svg,pdf,webp', 'mimetypes:image/png,image/jpeg,image/webp,image/svg+xml,application/pdf,text/plain', 'max:10240'],
            'file_url' => ['nullable', 'string', 'max:1000'],
            'flow_nodes' => ['nullable', 'array'],
            'is_illustration' => ['nullable', 'boolean'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $fileUrl = $validated['file_url'] ?? null;
        if ($request->hasFile('file')) {
            $uploaded = $request->file('file');
            UploadSafety::assertSafeSvgIfApplicable($uploaded, 'file');
            $path = $uploaded->store('solutions/diagrams', 'public');
            $fileUrl = Storage::url($path);
        } elseif ($fileUrl && ! $this->isSafeHttpUrl($fileUrl)) {
            return response()->json(['message' => 'Diagram file URL must be a valid HTTP/HTTPS or local asset URL.'], 422);
        }

        $diagram = $project->diagrams()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'diagram_type' => $validated['diagram_type'],
            'file_url' => $fileUrl,
            'flow_nodes' => $validated['flow_nodes'] ?? [],
            'is_illustration' => $validated['is_illustration'] ?? true,
            'display_order' => $validated['display_order'] ?? $project->diagrams()->count(),
        ]);

        return response()->json(['data' => $diagram], 201);
    }

    public function destroyDiagram(Request $request, int $id, int $diagramId): JsonResponse
    {
        if ($denied = $this->authorizeAdmin($request)) {
            return $denied;
        }

        $diagram = SolutionProjectDiagram::where('project_id', $id)->findOrFail($diagramId);
        $diagram->delete();

        return response()->json(['message' => 'System diagram deleted.']);
    }
}
