<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\FaqCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    private function authorizeStaff(Request $request): void
    {
        if (!in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Only PLANEC admin or sales staff can manage FAQ entries.');
        }
    }

    public function index(Request $request): JsonResponse
    {
        $categorySlug = trim((string) $request->query('category', ''));
        $search = trim((string) $request->query('q', ''));

        $query = Faq::query()
            ->with('category')
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($categorySlug !== '' && $categorySlug !== 'all') {
            $query->whereHas('category', function ($q) use ($categorySlug) {
                $q->where('slug', $categorySlug);
            });
        }

        if ($search !== '') {
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $search) . '%';
            $query->where(function ($q) use ($like) {
                $q->where('question', 'like', $like)
                    ->orWhere('answer', 'like', $like);
            });
        }

        $faqs = $query->get();

        return response()->json([
            'status' => 'success',
            'data' => $faqs,
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = FaqCategory::query()
            ->where('is_active', true)
            ->withCount(['faqs' => function ($q) {
                $q->where('is_published', true);
            }])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $categories,
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $categories = FaqCategory::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $faqs = Faq::query()
            ->with('category')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => [
                'categories' => $categories,
                'faqs' => $faqs,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'faq_category_id' => ['required', 'integer', 'exists:faq_categories,id'],
            'question' => ['required', 'string', 'max:255'],
            'answer' => ['required', 'string', 'max:4000'],
            'related_links_json' => ['nullable', 'array'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $faq = Faq::create($validated);
        $faq->load('category');

        return response()->json([
            'status' => 'success',
            'data' => $faq,
        ], 201);
    }

    public function update(Request $request, Faq $faq): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'faq_category_id' => ['sometimes', 'integer', 'exists:faq_categories,id'],
            'question' => ['sometimes', 'string', 'max:255'],
            'answer' => ['sometimes', 'string', 'max:4000'],
            'related_links_json' => ['nullable', 'array'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $faq->update($validated);
        $faq->load('category');

        return response()->json([
            'status' => 'success',
            'data' => $faq,
        ]);
    }

    public function destroy(Request $request, Faq $faq): JsonResponse
    {
        $this->authorizeStaff($request);
        $faq->delete();

        return response()->json([
            'status' => 'success',
        ]);
    }
}
