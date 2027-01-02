<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('company_profiles')) {
            Schema::create('company_profiles', function (Blueprint $table) {
                $table->id();
                $table->string('company_name', 180)->default('PLANEC Co., Ltd');
                $table->string('founded_year', 20)->default('2016');
                $table->string('hero_title', 200);
                $table->text('hero_description');
                $table->string('hero_supporting_text', 255)->nullable();
                $table->string('hero_image', 255)->nullable();
                $table->string('overview_title', 180)->default('Who We Are');
                $table->text('overview_intro');
                $table->text('overview_focus')->nullable();
                $table->text('overview_expertise')->nullable();
                $table->text('overview_commitment')->nullable();
                $table->string('overview_image', 255)->nullable();
                $table->string('vision_title', 120)->default('Our Vision');
                $table->text('vision_text');
                $table->string('mission_title', 120)->default('Our Mission');
                $table->text('mission_text');
                $table->string('address', 255)->nullable();
                $table->string('phone_primary', 60)->nullable();
                $table->string('phone_secondary', 60)->nullable();
                $table->string('email_sales', 150)->nullable();
                $table->string('email_info', 150)->nullable();
                $table->string('website', 190)->nullable();
                $table->string('business_hours', 180)->nullable();
                $table->string('google_maps_url', 255)->nullable();
                $table->string('google_maps_embed_url', 255)->nullable();
                $table->string('company_profile_pdf', 255)->nullable();
                $table->json('why_choose_json')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('company_milestones')) {
            Schema::create('company_milestones', function (Blueprint $table) {
                $table->id();
                $table->string('label', 60);
                $table->string('title', 180);
                $table->text('description');
                $table->string('image_url', 255)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('company_values')) {
            Schema::create('company_values', function (Blueprint $table) {
                $table->id();
                $table->string('title', 120);
                $table->text('description');
                $table->string('icon', 60)->default('ShieldCheck');
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('company_strengths')) {
            Schema::create('company_strengths', function (Blueprint $table) {
                $table->id();
                $table->string('title', 150);
                $table->text('description');
                $table->string('icon', 60)->default('Cpu');
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('company_industries')) {
            Schema::create('company_industries', function (Blueprint $table) {
                $table->id();
                $table->string('slug', 120)->unique();
                $table->string('title', 160);
                $table->text('description');
                $table->string('image_url', 255)->nullable();
                $table->string('solution_slug', 120)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('faq_categories')) {
            Schema::create('faq_categories', function (Blueprint $table) {
                $table->id();
                $table->string('slug', 100)->unique();
                $table->string('name', 140);
                $table->text('description')->nullable();
                $table->string('icon', 60)->default('HelpCircle');
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('faqs')) {
            Schema::create('faqs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('faq_category_id')->constrained('faq_categories')->cascadeOnDelete();
                $table->string('question', 255);
                $table->text('answer');
                $table->json('related_links_json')->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_published')->default(true);
                $table->timestamps();
                $table->index(['faq_category_id', 'is_published', 'sort_order']);
            });
        }

        if (! Schema::hasTable('contact_inquiries')) {
            Schema::create('contact_inquiries', function (Blueprint $table) {
                $table->id();
                $table->string('reference_code', 40)->unique();
                $table->string('full_name', 150);
                $table->string('company_name', 180)->nullable();
                $table->string('email', 190);
                $table->string('phone', 60)->nullable();
                $table->string('subject', 200);
                $table->string('inquiry_type', 80)->default('General Inquiry');
                $table->string('related_part_number', 120)->nullable();
                $table->text('message');
                $table->enum('status', ['New', 'In Progress', 'Replied', 'Closed'])->default('New');
                $table->text('internal_notes')->nullable();
                $table->string('submission_fingerprint', 64)->nullable()->index();
                $table->timestamp('submitted_at')->useCurrent();
                $table->timestamps();
                $table->index(['status', 'inquiry_type']);
                $table->index(['email', 'submitted_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_inquiries');
        Schema::dropIfExists('faqs');
        Schema::dropIfExists('faq_categories');
        Schema::dropIfExists('company_industries');
        Schema::dropIfExists('company_strengths');
        Schema::dropIfExists('company_values');
        Schema::dropIfExists('company_milestones');
        Schema::dropIfExists('company_profiles');
    }
};
