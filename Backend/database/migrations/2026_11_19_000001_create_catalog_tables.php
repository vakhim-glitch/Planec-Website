<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('categories')) {
            Schema::create('categories', function (Blueprint $table) {
                $table->id();
                $table->string('name')->unique();
                $table->string('slug')->unique();
                $table->text('description')->nullable();
                $table->string('image_url')->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('brands')) {
            Schema::create('brands', function (Blueprint $table) {
                $table->id();
                $table->string('name')->unique();
                $table->string('slug')->unique();
                $table->string('country')->nullable();
                $table->string('badge')->default('Authorized Partner');
                $table->string('logo_url')->nullable();
                $table->string('website')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('products')) {
            Schema::create('products', function (Blueprint $table) {
                $table->id();
                $table->string('part_number')->unique();
                $table->string('description');
                $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
                $table->foreignId('brand_id')->nullable()->constrained('brands')->nullOnDelete();
                $table->string('category_name')->index();
                $table->string('brand_name')->index();
                $table->string('unit', 40)->default('pcs');
                $table->decimal('list_price', 12, 2)->default(0);
                $table->decimal('reseller_price', 12, 2)->nullable();
                $table->unsignedInteger('moq')->default(1);
                $table->unsignedInteger('stock_qty')->default(0);
                $table->string('availability', 80)->default('In Stock');
                $table->string('image_url')->nullable();
                $table->boolean('has_3d')->default(false);
                $table->json('specs')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('product_images')) {
            Schema::create('product_images', function (Blueprint $table) {
                $table->id();
                $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
                $table->string('image_url');
                $table->boolean('is_primary')->default(false);
                $table->unsignedInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Non-destructive by default to protect existing planec_db records.
    }
};
