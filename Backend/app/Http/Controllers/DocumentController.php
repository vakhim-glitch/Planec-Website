<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Document;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Document::with(['brand', 'product', 'uploader']);

        if ($request->filled('brand_id')) {
            $query->where('brand_id', $request->integer('brand_id'));
        }
        if ($request->filled('brand')) {
            $brandName = trim((string) $request->query('brand'));
            $query->whereHas('brand', function ($bq) use ($brandName) {
                $bq->where('name', 'like', $brandName);
            });
        }
        if ($request->filled('product_id')) {
            $query->where('product_id', $request->integer('product_id'));
        }
        if ($request->filled('document_type')) {
            $query->where('document_type', (string) $request->query('document_type'));
        }
        if ($request->filled('q')) {
            $search = trim((string) $request->query('q'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('original_filename', 'like', "%{$search}%")
                  ->orWhereHas('product', fn ($pq) => $pq->where('part_number', 'like', "%{$search}%"))
                  ->orWhereHas('brand', fn ($bq) => $bq->where('name', 'like', "%{$search}%"));
            });
        }

        $sortDir = $request->get('sort') === 'oldest' ? 'asc' : 'desc';
        $documents = $query->orderBy('created_at', $sortDir)->get();

        return response()->json([
            'status' => 'success',
            'data' => $documents->map(fn (Document $doc) => $this->serializeDocument($doc)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'brand_id' => 'nullable|integer|exists:brands,id',
            'brand' => 'nullable|string|max:120',
            'product_id' => 'nullable|integer|exists:products,id',
            'part_number' => 'nullable|string|max:120',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'document_type' => 'nullable|string|max:100',
            'version' => 'nullable|string|max:60',
            'publication_date' => 'nullable|date',
            'source_url' => 'nullable|string|max:500|required_without:file',
            'file' => 'nullable|file|mimes:pdf|mimetypes:application/pdf|max:15360|required_without:source_url',
        ]);

        $sourceUrl = isset($validated['source_url']) ? trim((string) $validated['source_url']) : null;
        if ($sourceUrl !== null && $sourceUrl !== '' && !$this->isSafeSourceUrl($sourceUrl)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Direct PDF link must be a valid https://, http://, or /assets/ URL.',
            ], 422);
        }

        $brandId = $this->resolveBrandId($validated['brand_id'] ?? null, $validated['brand'] ?? null);
        $product = $this->resolveProduct($validated['product_id'] ?? null, $validated['part_number'] ?? null);
        $partNumber = trim((string) ($validated['part_number'] ?? $product?->part_number ?? ''));
        $docType = $this->normalizeDocumentType($validated['document_type'] ?? 'Datasheet');
        $title = trim((string) ($validated['title'] ?? ''));
        if ($title === '') {
            $title = $partNumber !== '' ? "{$partNumber} {$docType}" : "Product {$docType}";
        }

        $path = null;
        $originalName = null;
        $fileSize = null;

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $originalName = $file->getClientOriginalName();
            $slugBase = Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) ?: 'document';
            $safeName = $slugBase . '-' . time() . '-' . Str::random(6) . '.pdf';
            $path = $file->storeAs('documents/' . $brandId, $safeName, 'local');
            $fileSize = $file->getSize();
        }

        $document = Document::create([
            'brand_id' => $brandId,
            'product_id' => $product?->id,
            'title' => $title,
            'description' => $validated['description'] ?? ($partNumber !== '' ? "Part Number: {$partNumber}" : null),
            'document_type' => $docType,
            'file_path' => $path,
            'original_filename' => $originalName ?: ($partNumber !== '' ? "{$partNumber}.pdf" : null),
            'file_size' => $fileSize,
            'mime_type' => 'application/pdf',
            'version' => $validated['version'] ?? null,
            'publication_date' => $validated['publication_date'] ?? null,
            'source_url' => $sourceUrl ?: null,
            'downloaded_at' => now(),
            'uploaded_by' => $request->user()?->id,
            'status' => 'verified',
        ]);

        $document->load(['brand', 'product']);

        return response()->json([
            'status' => 'success',
            'data' => $this->serializeDocument($document, $partNumber),
        ], 201);
    }

    public function bulkStore(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $created = [];
        $errors = [];

        // Mode 1: Bulk multi-file PDF upload
        if ($request->hasFile('files')) {
            $request->validate([
                'files' => 'required|array|max:50',
                'files.*' => 'file|mimes:pdf|mimetypes:application/pdf|max:15360',
                'brand' => 'nullable|string|max:120',
                'brand_id' => 'nullable|integer|exists:brands,id',
                'document_type' => 'nullable|string|max:100',
            ]);

            $brandId = $this->resolveBrandId($request->input('brand_id'), $request->input('brand'));
            $docType = $this->normalizeDocumentType($request->input('document_type', 'Datasheet'));

            foreach ($request->file('files') as $file) {
                $originalName = $file->getClientOriginalName();
                $rawBase = pathinfo($originalName, PATHINFO_FILENAME);
                $inferredPart = strtoupper(trim((string) preg_replace('/[_\-\s]+(datasheet|manual|spec[_\-\s]*sheet|spec|ds)$/i', '', $rawBase)));
                $product = $this->resolveProduct(null, $inferredPart);

                $slugBase = Str::slug($rawBase) ?: 'document';
                $safeName = $slugBase . '-' . time() . '-' . Str::random(6) . '.pdf';
                $path = $file->storeAs('documents/' . $brandId, $safeName, 'local');

                $doc = Document::create([
                    'brand_id' => $brandId,
                    'product_id' => $product?->id,
                    'title' => ($inferredPart !== '' ? $inferredPart : $rawBase) . " {$docType}",
                    'description' => $inferredPart !== '' ? "Part Number: {$inferredPart}" : null,
                    'document_type' => $docType,
                    'file_path' => $path,
                    'original_filename' => $originalName,
                    'file_size' => $file->getSize(),
                    'mime_type' => 'application/pdf',
                    'downloaded_at' => now(),
                    'uploaded_by' => $request->user()?->id,
                    'status' => 'verified',
                ]);
                $doc->load(['brand', 'product']);
                $created[] = $this->serializeDocument($doc, $inferredPart);
            }
        }

        // Mode 2: Bulk direct PDF link records (JSON items array)
        if ($request->filled('items') && is_array($request->input('items'))) {
            $request->validate([
                'items' => 'required|array|max:200',
                'items.*.part_number' => 'required|string|max:120',
                'items.*.brand' => 'nullable|string|max:120',
                'items.*.document_type' => 'nullable|string|max:100',
                'items.*.source_url' => 'required|string|max:500',
            ]);

            foreach ($request->input('items') as $idx => $item) {
                $url = trim((string) ($item['source_url'] ?? ''));
                $partNumber = trim((string) ($item['part_number'] ?? ''));

                if (!$this->isSafeSourceUrl($url)) {
                    $errors[] = "Item #" . ($idx + 1) . " ({$partNumber}): Unsafe or invalid PDF URL.";
                    continue;
                }

                $brandId = $this->resolveBrandId(null, $item['brand'] ?? null);
                $product = $this->resolveProduct(null, $partNumber);
                $docType = $this->normalizeDocumentType($item['document_type'] ?? 'Datasheet');

                $doc = Document::create([
                    'brand_id' => $brandId,
                    'product_id' => $product?->id,
                    'title' => "{$partNumber} {$docType}",
                    'description' => "Part Number: {$partNumber}",
                    'document_type' => $docType,
                    'original_filename' => "{$partNumber}.pdf",
                    'mime_type' => 'application/pdf',
                    'source_url' => $url,
                    'downloaded_at' => now(),
                    'uploaded_by' => $request->user()?->id,
                    'status' => 'verified',
                ]);
                $doc->load(['brand', 'product']);
                $created[] = $this->serializeDocument($doc, $partNumber);
            }
        }

        if (count($created) === 0 && count($errors) === 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Provide PDF files[] or items[] to perform a bulk import.',
            ], 422);
        }

        return response()->json([
            'status' => 'success',
            'imported_count' => count($created),
            'errors' => $errors,
            'data' => $created,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $document = Document::findOrFail($id);
        $validated = $request->validate([
            'brand_id' => 'sometimes|nullable|integer|exists:brands,id',
            'brand' => 'sometimes|nullable|string|max:120',
            'product_id' => 'sometimes|nullable|integer|exists:products,id',
            'part_number' => 'sometimes|nullable|string|max:120',
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string|max:1000',
            'document_type' => 'sometimes|string|max:100',
            'version' => 'nullable|string|max:60',
            'publication_date' => 'nullable|date',
            'source_url' => 'nullable|string|max:500',
            'file' => 'nullable|file|mimes:pdf|mimetypes:application/pdf|max:15360',
        ]);

        if (array_key_exists('source_url', $validated)) {
            $sourceUrl = trim((string) ($validated['source_url'] ?? ''));
            if ($sourceUrl !== '' && !$this->isSafeSourceUrl($sourceUrl)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Direct PDF link must be a valid https://, http://, or /assets/ URL.',
                ], 422);
            }
            $document->source_url = $sourceUrl !== '' ? $sourceUrl : null;
        }

        if (!empty($validated['brand_id']) || !empty($validated['brand'])) {
            $document->brand_id = $this->resolveBrandId($validated['brand_id'] ?? null, $validated['brand'] ?? null);
        }

        if (array_key_exists('product_id', $validated) || array_key_exists('part_number', $validated)) {
            $product = $this->resolveProduct($validated['product_id'] ?? null, $validated['part_number'] ?? null);
            $document->product_id = $product?->id;
            if (!empty($validated['part_number'])) {
                $document->description = 'Part Number: ' . trim((string) $validated['part_number']);
            }
        }

        if (isset($validated['title'])) {
            $document->title = trim((string) $validated['title']);
        }
        if (isset($validated['document_type'])) {
            $document->document_type = $this->normalizeDocumentType($validated['document_type']);
        }
        if (array_key_exists('version', $validated)) {
            $document->version = $validated['version'];
        }
        if (array_key_exists('publication_date', $validated)) {
            $document->publication_date = $validated['publication_date'];
        }

        if ($request->hasFile('file')) {
            $this->deleteConfinedDocumentFile($document->file_path);
            $file = $request->file('file');
            $slugBase = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'document';
            $safeName = $slugBase . '-' . time() . '-' . Str::random(6) . '.pdf';
            $document->file_path = $file->storeAs('documents/' . $document->brand_id, $safeName, 'local');
            $document->original_filename = $file->getClientOriginalName();
            $document->file_size = $file->getSize();
            $document->downloaded_at = now();
        }

        $document->save();
        $document->load(['brand', 'product']);

        return response()->json([
            'status' => 'success',
            'data' => $this->serializeDocument($document, $validated['part_number'] ?? null),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->authorizeStaff($request);

        $document = Document::findOrFail($id);
        $this->deleteConfinedDocumentFile($document->file_path);
        $document->delete();

        return response()->json(['status' => 'success', 'message' => 'Document deleted.']);
    }

    public function streamFile(Request $request, int $id)
    {
        $document = Document::findOrFail($id);
        $forceDownload = $request->boolean('download');
        $downloadName = preg_replace('/[^A-Za-z0-9._-]+/', '-', $document->original_filename ?: 'document.pdf');
        if (!str_ends_with(strtolower($downloadName), '.pdf')) {
            $downloadName .= '.pdf';
        }

        if (
            $document->file_path &&
            $this->isConfinedDocumentPath($document->file_path) &&
            Storage::disk('local')->exists($document->file_path)
        ) {
            if ($forceDownload) {
                return Storage::disk('local')->download($document->file_path, $downloadName, [
                    'Content-Type' => 'application/pdf',
                    'X-Content-Type-Options' => 'nosniff',
                ]);
            }

            return Storage::disk('local')->response($document->file_path, $downloadName, [
                'Content-Type' => 'application/pdf',
                'X-Content-Type-Options' => 'nosniff',
            ]);
        }

        if ($document->source_url && $this->isSafeSourceUrl($document->source_url)) {
            return redirect()->away($document->source_url);
        }

        abort(404, 'Document PDF file not found.');
    }

    private function serializeDocument(Document $document, ?string $fallbackPartNumber = null): array
    {
        $partNumber = $document->product?->part_number ?: $fallbackPartNumber;
        if (!$partNumber && $document->description && preg_match('/Part Number:\s*([^\n\r]+)/i', $document->description, $m)) {
            $partNumber = trim($m[1]);
        }

        return [
            'id' => $document->id,
            'brand_id' => $document->brand_id,
            'brand' => $document->brand?->name ?: 'PLANEC',
            'product_id' => $document->product_id,
            'part_number' => $partNumber ?: $document->title,
            'title' => $document->title,
            'description' => $document->description,
            'document_type' => $document->document_type,
            'file_path' => $document->file_path,
            'original_filename' => $document->original_filename,
            'file_size' => $document->file_size,
            'source_url' => $document->source_url,
            'updated_at' => $document->updated_at?->toDateString(),
            'status' => $document->status,
        ];
    }

    private function resolveBrandId(?int $brandId, ?string $brandName): int
    {
        if ($brandId) {
            return $brandId;
        }
        $cleanName = trim((string) $brandName) ?: 'PLANEC';
        $brand = Brand::firstOrCreate(
            ['name' => $cleanName],
            ['slug' => Str::slug($cleanName) ?: 'planec']
        );
        return $brand->id;
    }

    private function resolveProduct(?int $productId, ?string $partNumber): ?Product
    {
        if ($productId) {
            return Product::find($productId);
        }
        $cleanPart = trim((string) $partNumber);
        if ($cleanPart === '') {
            return null;
        }
        return Product::where('part_number', $cleanPart)->first();
    }

    private function normalizeDocumentType(?string $type): string
    {
        $val = strtolower(trim((string) $type));
        if (str_contains($val, 'manual') || str_contains($val, 'guide')) {
            return 'Manual';
        }
        if (str_contains($val, 'spec')) {
            return 'Spec Sheet';
        }
        return 'Datasheet';
    }

    private function isSafeSourceUrl(string $url): bool
    {
        $trimmed = trim($url);
        if ($trimmed === '' || strlen($trimmed) > 500 || str_starts_with($trimmed, '//')) {
            return false;
        }
        if (str_starts_with($trimmed, '/assets/')) {
            return !str_contains($trimmed, '..');
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        $host = parse_url($trimmed, PHP_URL_HOST);
        return in_array($scheme, ['http', 'https'], true) && !empty($host);
    }

    private function isConfinedDocumentPath(?string $path): bool
    {
        if (!$path) {
            return false;
        }
        $normalized = str_replace('\\', '/', $path);
        return str_starts_with($normalized, 'documents/') && !str_contains($normalized, '..');
    }

    private function deleteConfinedDocumentFile(?string $path): void
    {
        if ($this->isConfinedDocumentPath($path) && Storage::disk('local')->exists($path)) {
            Storage::disk('local')->delete($path);
        }
    }

    private function authorizeStaff(Request $request): void
    {
        if (!in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Staff authorization required.');
        }
    }
}
