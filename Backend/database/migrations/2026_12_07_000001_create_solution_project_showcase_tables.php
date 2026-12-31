<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('solution_showcase_categories')) {
            Schema::create('solution_showcase_categories', function (Blueprint $table) {
                $table->id();
                $table->string('slug', 120)->unique();
                $table->string('name', 160);
                $table->string('short_description', 280)->nullable();
                $table->text('description')->nullable();
                $table->string('icon', 60)->default('Shield');
                $table->string('cover_image', 500)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->boolean('is_published')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_projects')) {
            Schema::create('solution_projects', function (Blueprint $table) {
                $table->id();
                $table->foreignId('category_id')
                    ->constrained('solution_showcase_categories')
                    ->cascadeOnDelete();
                $table->string('slug', 150)->unique();
                $table->string('title', 200);
                $table->string('short_description', 400);
                $table->longText('full_description')->nullable();
                $table->text('problem_statement')->nullable();
                $table->text('how_it_works')->nullable();
                $table->text('applications_text')->nullable();
                $table->string('cover_image', 500)->nullable();
                $table->string('status', 24)->default('draft')->index(); // draft | demo | published
                $table->boolean('is_featured')->default(false)->index();
                $table->string('brand_name', 120)->nullable();
                $table->json('technology_tags')->nullable();
                $table->string('seo_title', 200)->nullable();
                $table->string('seo_description', 400)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamp('published_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_project_images')) {
            Schema::create('solution_project_images', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->string('image_url', 500);
                $table->string('caption', 260)->nullable();
                $table->string('alt_text', 200)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_project_videos')) {
            Schema::create('solution_project_videos', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->string('title', 200);
                $table->text('description')->nullable();
                $table->string('platform', 30)->default('youtube'); // youtube | facebook | mp4 | external
                $table->string('video_url', 1000);
                $table->string('youtube_video_id', 40)->nullable();
                $table->string('thumbnail_url', 500)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_project_documents')) {
            Schema::create('solution_project_documents', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->string('title', 200);
                $table->text('description')->nullable();
                $table->string('document_type', 80)->default('Technical Documentation');
                $table->string('file_url', 1000);
                $table->string('file_name', 260)->nullable();
                $table->unsignedBigInteger('file_size_bytes')->nullable();
                $table->string('mime_type', 120)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_project_links')) {
            Schema::create('solution_project_links', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->string('title', 200);
                $table->text('description')->nullable();
                $table->string('url', 1000);
                $table->string('platform_type', 60)->default('External Website');
                $table->string('icon', 60)->default('ExternalLink');
                $table->string('thumbnail_url', 500)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('solution_project_products')) {
            Schema::create('solution_project_products', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->foreignId('product_id')
                    ->constrained('products')
                    ->cascadeOnDelete();
                $table->string('role_label', 120)->nullable();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
                $table->unique(['project_id', 'product_id']);
            });
        }

        if (! Schema::hasTable('solution_project_brands')) {
            Schema::create('solution_project_brands', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->foreignId('brand_id')
                    ->constrained('brands')
                    ->cascadeOnDelete();
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
                $table->unique(['project_id', 'brand_id']);
            });
        }

        if (! Schema::hasTable('solution_project_diagrams')) {
            Schema::create('solution_project_diagrams', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')
                    ->constrained('solution_projects')
                    ->cascadeOnDelete();
                $table->string('title', 200);
                $table->text('description')->nullable();
                $table->string('diagram_type', 24)->default('flow'); // image | flow
                $table->string('file_url', 1000)->nullable();
                $table->json('flow_nodes')->nullable();
                $table->boolean('is_illustration')->default(true);
                $table->unsignedInteger('display_order')->default(0);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('solution_project_diagrams');
        Schema::dropIfExists('solution_project_brands');
        Schema::dropIfExists('solution_project_products');
        Schema::dropIfExists('solution_project_links');
        Schema::dropIfExists('solution_project_documents');
        Schema::dropIfExists('solution_project_videos');
        Schema::dropIfExists('solution_project_images');
        Schema::dropIfExists('solution_projects');
        Schema::dropIfExists('solution_showcase_categories');
    }
};
