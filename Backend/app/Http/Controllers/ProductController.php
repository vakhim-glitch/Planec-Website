<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::query()->with(['category', 'brand', 'images'])->where('is_active', true);

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('part_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('brand_name', 'like', "%{$search}%")
                    ->orWhere('category_name', 'like', "%{$search}%");
            });
        }

        if ($category = trim((string) $request->query('category', ''))) {
            $query->where('category_name', $category);
        }

        if ($brand = trim((string) $request->query('brand', ''))) {
            $query->where('brand_name', $brand);
        }

        if ($stockFilter = trim((string) $request->query('stock_status', ''))) {
            if ($stockFilter === 'out_of_stock') {
                $query->where('stock_qty', '<=', 0);
            } elseif ($stockFilter === 'low_stock') {
                $query->whereBetween('stock_qty', [1, 5]);
            } elseif ($stockFilter === 'in_stock') {
                $query->where('stock_qty', '>', 5);
            }
        }

        $products = $query->orderBy('category_name')->orderBy('part_number')->get();

        return response()->json([
            'data' => $products,
            'total' => $products->count(),
        ]);
    }

    public function show(string $identifier)
    {
        $product = Product::with(['category', 'brand', 'images'])
            ->where('part_number', $identifier)
            ->orWhere('id', is_numeric($identifier) ? (int) $identifier : 0)
            ->firstOrFail();

        return response()->json(['data' => $product]);
    }

    public function categories()
    {
        return response()->json([
            'data' => Category::withCount('products')->orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function brands()
    {
        return response()->json([
            'data' => Brand::withCount('products')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'part_number' => ['required', 'string', 'max:100', 'unique:products,part_number'],
            'description' => ['required', 'string', 'max:500'],
            'category_name' => ['required', 'string', 'max:120'],
            'brand_name' => ['required', 'string', 'max:120'],
            'unit' => ['sometimes', 'string', 'max:40'],
            'list_price' => ['required', 'numeric', 'min:0'],
            'reseller_price' => ['nullable', 'numeric', 'min:0'],
            'moq' => ['sometimes', 'integer', 'min:1'],
            'stock_qty' => ['sometimes', 'integer', 'min:0', 'max:1000000'],
            'availability' => ['sometimes', 'string', 'max:80'],
            'image_url' => ['nullable', 'string', 'max:500', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'image' => ['nullable', 'file', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
            'has_3d' => ['sometimes', 'boolean'],
            'model_3d_type' => ['nullable', 'string', 'max:80'],
            'model_3d_url' => ['nullable', 'string', 'max:500', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'model_3d' => ['nullable', 'file', 'max:25600'],
            'specs' => ['nullable', 'array'],
        ]);

        unset($validated['image'], $validated['model_3d']);

        $category = Category::firstOrCreate(
            ['name' => $validated['category_name']],
            ['slug' => Str::slug($validated['category_name'])]
        );
        $brand = Brand::firstOrCreate(
            ['name' => $validated['brand_name']],
            ['slug' => Str::slug($validated['brand_name'])]
        );

        $stockQty = isset($validated['stock_qty']) ? (int) $validated['stock_qty'] : 10;
        $availability = $validated['availability'] ?? $this->deriveAvailability($stockQty);

        $product = Product::create([
            ...$validated,
            'stock_qty' => $stockQty,
            'availability' => $availability,
            'category_id' => $category->id,
            'brand_id' => $brand->id,
        ]);

        if ($request->hasFile('image')) {
            $imageUrl = $this->storeUploadedImage($request->file('image'), $product->part_number);
            $product->image_url = $imageUrl;
            $product->save();
            $this->syncPrimaryProductImage($product, $imageUrl);
        }

        if ($request->hasFile('model_3d')) {
            $stored3D = $this->storeUploadedModel3D($request->file('model_3d'), $product->part_number);
            $product->model_3d_url = $stored3D['url'];
            $product->model_3d_name = $stored3D['name'];
            $product->model_3d_size = $stored3D['size'];
            $product->has_3d = true;
            $product->save();
        }

        return response()->json(['data' => $product->load(['category', 'brand', 'images'])], 201);
    }

    public function update(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);

        $validated = $request->validate([
            'description' => ['sometimes', 'string', 'max:500'],
            'category_name' => ['sometimes', 'string', 'max:120'],
            'brand_name' => ['sometimes', 'string', 'max:120'],
            'unit' => ['sometimes', 'string', 'max:40'],
            'list_price' => ['sometimes', 'numeric', 'min:0'],
            'reseller_price' => ['nullable', 'numeric', 'min:0'],
            'moq' => ['sometimes', 'integer', 'min:1'],
            'stock_qty' => ['sometimes', 'integer', 'min:0', 'max:1000000'],
            'availability' => ['sometimes', 'string', 'max:80'],
            'image_url' => ['nullable', 'string', 'max:500', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'has_3d' => ['sometimes', 'boolean'],
            'model_3d_type' => ['nullable', 'string', 'max:80'],
            'model_3d_url' => ['nullable', 'string', 'max:500', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'model_3d_name' => ['nullable', 'string', 'max:255'],
            'specs' => ['nullable', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('stock_qty', $validated) && !array_key_exists('availability', $validated)) {
            $validated['availability'] = $this->deriveAvailability((int) $validated['stock_qty'], $product->availability);
        }

        $product->update($validated);

        return response()->json(['data' => $product->fresh(['category', 'brand', 'images'])]);
    }

    /**
     * Dedicated endpoint to upload or replace a product's primary image.
     */
    public function uploadImage(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);

        $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
        ]);

        $this->deleteLocalProductImage($product->image_url);

        $imageUrl = $this->storeUploadedImage($request->file('image'), $product->part_number);
        $product->image_url = $imageUrl;
        $product->save();

        $this->syncPrimaryProductImage($product, $imageUrl);

        return response()->json([
            'status' => 'success',
            'message' => 'Product image uploaded successfully.',
            'image_url' => $imageUrl,
            'data' => $product->fresh(['category', 'brand', 'images']),
        ]);
    }

    /**
     * Dedicated endpoint for Admin & Staff to upload or replace a product's 3D model (.glb / .gltf).
     */
    public function uploadModel3D(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);

        $validated = $request->validate([
            'model_3d' => ['required', 'file', 'max:25600'],
            'model_3d_type' => ['nullable', 'string', 'max:80'],
        ]);

        $file = $request->file('model_3d');
        $stored = $this->storeUploadedModel3D($file, $product->part_number);

        $this->deleteLocalProductModel3D($product->model_3d_url);

        $product->model_3d_url = $stored['url'];
        $product->model_3d_name = $stored['name'];
        $product->model_3d_size = $stored['size'];
        $product->has_3d = true;
        if (!empty($validated['model_3d_type'])) {
            $product->model_3d_type = $validated['model_3d_type'];
        }
        $product->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Product 3D model uploaded successfully.',
            'model_3d_url' => $stored['url'],
            'model_3d_name' => $stored['name'],
            'model_3d_size' => $stored['size'],
            'data' => $product->fresh(['category', 'brand', 'images']),
        ]);
    }

    /**
     * Dedicated endpoint for Admin & Staff to remove a custom uploaded 3D model file.
     */
    public function deleteModel3D(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);
        $this->deleteLocalProductModel3D($product->model_3d_url);

        $product->model_3d_url = null;
        $product->model_3d_name = null;
        $product->model_3d_size = 0;
        $product->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Custom 3D model removed.',
            'data' => $product->fresh(['category', 'brand', 'images']),
        ]);
    }

    /**
     * Dedicated endpoint to adjust product inventory stock (set, in, out).
     */
    public function updateStock(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);

        $validated = $request->validate([
            'mode' => ['required', 'string', 'in:set,in,out'],
            'quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
            'availability' => ['nullable', 'string', 'max:80'],
            'reason' => ['nullable', 'string', 'max:200'],
        ]);

        $previousQty = max(0, (int) $product->stock_qty);
        $amount = (int) $validated['quantity'];

        $nextQty = match ($validated['mode']) {
            'in' => $previousQty + $amount,
            'out' => max(0, $previousQty - $amount),
            default => $amount,
        };

        $product->stock_qty = $nextQty;
        $product->availability = !empty($validated['availability'])
            ? $validated['availability']
            : $this->deriveAvailability($nextQty, $product->availability);
        $product->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Product stock updated successfully.',
            'previous_qty' => $previousQty,
            'stock_qty' => $nextQty,
            'delta' => $nextQty - $previousQty,
            'data' => $product->fresh(['category', 'brand', 'images']),
        ]);
    }

    public function destroy(Request $request, string $identifier)
    {
        $this->authorizeStaff($request);

        $product = $this->findProductByIdentifier($identifier);
        $this->deleteLocalProductImage($product->image_url);
        $this->deleteLocalProductModel3D($product->model_3d_url);
        $product->delete();

        return response()->json(['success' => true]);
    }

    private function findProductByIdentifier(string $identifier): Product
    {
        return Product::where('part_number', $identifier)
            ->orWhere('id', is_numeric($identifier) ? (int) $identifier : 0)
            ->firstOrFail();
    }

    private function storeUploadedImage($file, string $partNumber): string
    {
        $safeBase = Str::slug($partNumber) ?: 'product';
        $ext = strtolower($file->extension() ?: 'png');
        $filename = $safeBase . '-' . time() . '-' . Str::random(6) . '.' . $ext;
        $path = $file->storeAs('products/images', $filename, 'public');

        return Storage::url($path);
    }

    private function deleteLocalProductImage(?string $imageUrl): void
    {
        if (!$imageUrl || !str_starts_with($imageUrl, '/storage/products/images/')) {
            return;
        }
        $relative = ltrim(str_replace('/storage/', '', $imageUrl), '/');
        if (str_starts_with($relative, 'products/images/') && !str_contains($relative, '..')) {
            Storage::disk('public')->delete($relative);
        }
    }

    private function storeUploadedModel3D($file, string $partNumber): array
    {
        $origName = (string) $file->getClientOriginalName();
        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        if (!in_array($ext, ['glb', 'gltf'], true)) {
            abort(422, 'Invalid 3D model format. Upload .glb or .gltf files only.');
        }

        $rawPath = $file->getRealPath();
        if (!$rawPath || !is_readable($rawPath)) {
            abort(422, 'Unable to read uploaded 3D model file.');
        }

        if ($ext === 'glb') {
            $header = file_get_contents($rawPath, false, null, 0, 12);
            if ($header === false || strlen($header) < 12 || substr($header, 0, 4) !== 'glTF') {
                abort(422, 'Invalid binary GLB header. Please upload a valid glTF 2.0 .glb file.');
            }
        } else {
            $decoded = json_decode((string) file_get_contents($rawPath), true);
            if (!is_array($decoded) || empty($decoded['asset']['version'])) {
                abort(422, 'Invalid .gltf JSON file: missing asset.version.');
            }
        }

        $safeBase = Str::slug($partNumber) ?: 'product-3d';
        $filename = $safeBase . '-' . time() . '-' . Str::random(6) . '.' . $ext;
        $path = $file->storeAs('products/models', $filename, 'public');

        return [
            'url' => Storage::url($path),
            'name' => Str::limit(basename($origName), 240, ''),
            'size' => (int) ($file->getSize() ?: 0),
        ];
    }

    private function deleteLocalProductModel3D(?string $modelUrl): void
    {
        if (!$modelUrl || !str_starts_with($modelUrl, '/storage/products/models/')) {
            return;
        }
        $relative = ltrim(str_replace('/storage/', '', $modelUrl), '/');
        if (str_starts_with($relative, 'products/models/') && !str_contains($relative, '..')) {
            Storage::disk('public')->delete($relative);
        }
    }

    private function syncPrimaryProductImage(Product $product, string $imageUrl): void
    {
        ProductImage::where('product_id', $product->id)->update(['is_primary' => false]);
        ProductImage::updateOrCreate(
            ['product_id' => $product->id, 'image_url' => $imageUrl],
            ['is_primary' => true, 'sort_order' => 0]
        );
    }

    private function deriveAvailability(int $stockQty, ?string $current = null): string
    {
        if ($stockQty <= 0) {
            return ($current && stripos($current, 'by order') !== false) ? $current : 'Out of Stock';
        }
        if ($stockQty <= 5) {
            return 'Low Stock (Phnom Penh)';
        }
        return 'In Stock (Phnom Penh)';
    }

    private function authorizeStaff(Request $request): void
    {
        $role = strtolower((string) ($request->user()?->role ?? ''));
        if (!in_array($role, ['admin', 'sales', 'accountant'], true)) {
            abort(403, 'Staff authorization required.');
        }
    }
}
