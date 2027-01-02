<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('solutions')) {
            Schema::create('solutions', function (Blueprint $table) {
                $table->id();
                $table->string('slug')->unique();
                $table->string('title');
                $table->string('title_kh')->nullable();
                $table->string('subtitle')->nullable();
                $table->text('short_description')->nullable();
                $table->string('hero_title')->nullable();
                $table->text('hero_description')->nullable();
                $table->string('hero_image')->nullable();
                $table->string('cover_image')->nullable();
                $table->longText('overview')->nullable();
                $table->json('benefits')->nullable();
                $table->json('challenges')->nullable();
                $table->json('key_technologies')->nullable();
                $table->json('diagrams')->nullable();
                $table->string('seo_title')->nullable();
                $table->text('seo_description')->nullable();
                $table->string('seo_image')->nullable();
                $table->boolean('is_published')->default(true)->index();
                $table->unsignedInteger('display_order')->default(0)->index();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_categories')) {
            Schema::create('solution_categories', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->string('slug');
                $table->string('name');
                $table->string('name_kh')->nullable();
                $table->text('description')->nullable();
                $table->string('image_url')->nullable();
                $table->string('icon', 60)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();

                $table->unique(['solution_id', 'slug']);
            });
        }

        if (! Schema::hasTable('solution_products')) {
            Schema::create('solution_products', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->foreignId('solution_category_id')->nullable()->constrained('solution_categories')->nullOnDelete();
                $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();

                $table->unique(['solution_id', 'product_id']);
            });
        }

        if (! Schema::hasTable('solution_brands')) {
            Schema::create('solution_brands', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->foreignId('brand_id')->constrained('brands')->cascadeOnDelete();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();

                $table->unique(['solution_id', 'brand_id']);
            });
        }

        if (! Schema::hasTable('solution_documents')) {
            Schema::create('solution_documents', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->foreignId('solution_category_id')->nullable()->constrained('solution_categories')->nullOnDelete();
                $table->foreignId('document_id')->nullable()->constrained('documents')->nullOnDelete();
                $table->string('title');
                $table->string('document_type', 100)->default('Datasheet')->index();
                $table->string('brand_name', 120)->nullable();
                $table->string('file_path')->nullable();
                $table->string('source_url', 500)->nullable();
                $table->text('description')->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_applications')) {
            Schema::create('solution_applications', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->string('title');
                $table->string('industry', 120)->nullable();
                $table->text('description')->nullable();
                $table->string('icon', 60)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_components')) {
            Schema::create('solution_components', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->foreignId('solution_category_id')->nullable()->constrained('solution_categories')->nullOnDelete();
                $table->string('name');
                $table->string('role', 140)->nullable();
                $table->text('description')->nullable();
                $table->string('icon', 60)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_relations')) {
            Schema::create('solution_relations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->foreignId('related_solution_id')->constrained('solutions')->cascadeOnDelete();
                $table->timestamps();

                $table->unique(['solution_id', 'related_solution_id']);
            });
        }

        if (! Schema::hasTable('solution_settings')) {
            Schema::create('solution_settings', function (Blueprint $table) {
                $table->id();
                $table->string('key')->unique();
                $table->json('value')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Non-destructive by default to protect existing planec_db records.
    }
};
