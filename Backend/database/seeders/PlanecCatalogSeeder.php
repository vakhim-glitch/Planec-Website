<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PlanecCatalogSeeder extends Seeder
{
    /**
     * Safely seeds categories, brands, and products from Backend/database/seeders/data/db.json
     * using firstOrCreate so existing planec_db records are never overwritten.
     */
    public function run(): void
    {
        $dbJsonPath = database_path('seeders/data/db.json');
        if (!file_exists($dbJsonPath)) {
            $dbJsonPath = base_path('../data/db.json');
        }
        if (!file_exists($dbJsonPath)) {
            $this->command?->warn("PLANEC catalog seed db.json not found at {$dbJsonPath}");
            return;
        }

        $decoded = json_decode((string) file_get_contents($dbJsonPath), true);
        if (!is_array($decoded)) {
            return;
        }

        $categorySlugs = [];
        foreach ($decoded['categories'] ?? [] as $cat) {
            $catName = (string) ($cat['name'] ?? '');
            if ($catName === '') {
                continue;
            }
            $catSlug = (string) ($cat['slug'] ?? Str::slug($catName));
            $category = $this->firstOrCreateWithUniqueSlug(Category::class, $catName, $catSlug);
            $categorySlugs[$catName] = $category->slug;
        }

        foreach ($decoded['brands'] ?? [] as $b) {
            $bName = (string) ($b['name'] ?? '');
            if ($bName === '') {
                continue;
            }
            $this->firstOrCreateWithUniqueSlug(
                Brand::class,
                $bName,
                Str::slug($bName),
                ['badge' => (string) ($b['badge'] ?? 'Authorized Distributor')]
            );
        }

        foreach ($decoded['products'] ?? [] as $item) {
            $categoryName = $item['category'] ?? 'Structured Cabling Systems';
            $brandName = $item['brand'] ?? 'PLANEC';

            $category = $this->firstOrCreateWithUniqueSlug(
                Category::class,
                $categoryName,
                $categorySlugs[$categoryName] ?? Str::slug($categoryName)
            );

            $brand = $this->firstOrCreateWithUniqueSlug(
                Brand::class,
                $brandName,
                Str::slug($brandName),
                ['badge' => 'Authorized Distributor']
            );

            Product::firstOrCreate(
                ['part_number' => (string) ($item['partNumber'] ?? $item['part_number'])],
                [
                    'description' => (string) ($item['description'] ?? ''),
                    'category_id' => $category->id,
                    'brand_id' => $brand->id,
                    'category_name' => $categoryName,
                    'brand_name' => $brandName,
                    'unit' => (string) ($item['unit'] ?? 'pcs'),
                    'list_price' => (float) ($item['price'] ?? 0),
                    'reseller_price' => isset($item['resellerPrice']) ? (float) $item['resellerPrice'] : null,
                    'moq' => (int) ($item['moq'] ?? 1),
                    'stock_qty' => (int) ($item['stock'] ?? 20),
                    'availability' => (string) ($item['availability'] ?? 'In Stock'),
                    'image_url' => $item['image'] ?? null,
                    'has_3d' => (bool) ($item['has3D'] ?? false),
                    'specs' => $item['specs'] ?? null,
                    'is_active' => true,
                ]
            );
        }
    }

    private function firstOrCreateWithUniqueSlug(string $modelClass, string $name, string $slug, array $attributes = [])
    {
        $existing = $modelClass::where('name', $name)->first();
        if ($existing) {
            return $existing;
        }

        $candidate = $slug !== '' ? $slug : Str::slug($name);
        $suffix = 2;
        while ($modelClass::where('slug', $candidate)->exists()) {
            $candidate = ($slug !== '' ? $slug : Str::slug($name)) . '-' . $suffix++;
        }

        return $modelClass::create(array_merge($attributes, ['name' => $name, 'slug' => $candidate]));
    }
}
