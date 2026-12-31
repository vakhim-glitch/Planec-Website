<?php

namespace Tests\Feature;

use App\Models\SolutionProject;
use App\Models\SolutionShowcaseCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SolutionProjectShowcaseTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'email' => 'admin-showcase@planec.com.kh',
        ]);
    }

    private function createCustomer(): User
    {
        return User::factory()->create([
            'role' => 'customer',
            'email' => 'customer-showcase@planec.com.kh',
        ]);
    }

    public function test_public_endpoints_hide_draft_projects_and_show_demo_or_published(): void
    {
        $category = SolutionShowcaseCategory::create([
            'slug' => 'cctv-surveillance',
            'name' => 'CCTV & Surveillance',
            'short_description' => 'Integrated IP surveillance systems.',
            'is_published' => true,
        ]);

        SolutionProject::create([
            'category_id' => $category->id,
            'slug' => 'public-cctv-demo',
            'title' => 'Enterprise IP CCTV Demo',
            'short_description' => 'Public demo project.',
            'status' => 'demo',
            'is_featured' => true,
        ]);

        SolutionProject::create([
            'category_id' => $category->id,
            'slug' => 'secret-draft-project',
            'title' => 'Internal Draft CCTV',
            'short_description' => 'Hidden draft.',
            'status' => 'draft',
        ]);

        $listResponse = $this->getJson('/api/solution-projects');
        $listResponse->assertOk();
        $listResponse->assertJsonCount(1, 'data');
        $listResponse->assertJsonPath('data.0.slug', 'public-cctv-demo');

        $this->getJson('/api/solution-projects/secret-draft-project')->assertNotFound();
        $this->getJson('/api/solution-projects/secret-draft-project?preview=1')->assertNotFound();
    }

    public function test_admin_can_preview_draft_project_and_non_admin_is_blocked(): void
    {
        $category = SolutionShowcaseCategory::create([
            'slug' => 'fire-alarm-system',
            'name' => 'Fire Alarm System',
            'is_published' => true,
        ]);

        SolutionProject::create([
            'category_id' => $category->id,
            'slug' => 'draft-fire-panel',
            'title' => 'Addressable Fire Panel Draft',
            'short_description' => 'Draft technical showcase.',
            'status' => 'draft',
        ]);

        Sanctum::actingAs($this->createCustomer());
        $this->getJson('/api/solution-projects/draft-fire-panel?preview=1')->assertNotFound();
        $this->postJson('/api/admin/solution-categories', ['name' => 'Unauthorized'])->assertForbidden();

        Sanctum::actingAs($this->createAdmin());
        $previewResponse = $this->getJson('/api/solution-projects/draft-fire-panel?preview=1');
        $previewResponse->assertOk();
        $previewResponse->assertJsonPath('previewMode', true);
        $previewResponse->assertJsonPath('data.slug', 'draft-fire-panel');
    }

    public function test_admin_crud_and_safe_url_validation_for_videos_and_links(): void
    {
        Sanctum::actingAs($this->createAdmin());

        $catResponse = $this->postJson('/api/admin/solution-categories', [
            'name' => 'Rack Installation',
            'short_description' => 'Structured cabling and 42U server cabinets.',
            'icon' => 'Server',
            'is_published' => true,
        ]);
        $catResponse->assertCreated();
        $categoryId = $catResponse->json('data.id');

        $projResponse = $this->postJson('/api/admin/solution-projects', [
            'category_id' => $categoryId,
            'title' => '42U Structured Server Rack Showcase',
            'short_description' => 'Cable management and patch panel architecture.',
            'status' => 'published',
            'is_featured' => true,
            'technology_tags' => ['42U Rack', 'Cat6A', 'Fiber Optic'],
        ]);
        $projResponse->assertCreated();
        $projectId = $projResponse->json('data.id');

        // Reject unsafe javascript: URL
        $this->postJson("/api/admin/solution-projects/{$projectId}/links", [
            'title' => 'Malicious Link',
            'url' => 'javascript:alert(1)',
            'platform_type' => 'External Website',
        ])->assertStatus(422);

        // Accept valid HTTPS link
        $this->postJson("/api/admin/solution-projects/{$projectId}/links", [
            'title' => 'PLANET Technology Official Portal',
            'url' => 'https://www.planet.com.tw',
            'platform_type' => 'Official Brand Website',
        ])->assertCreated();

        // Accept valid YouTube video and auto-extract 11-char video ID
        $videoResp = $this->postJson("/api/admin/solution-projects/{$projectId}/videos", [
            'title' => 'Rack Cabling Walkthrough',
            'platform' => 'youtube',
            'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ]);
        $videoResp->assertCreated();
        $videoResp->assertJsonPath('data.youtube_video_id', 'dQw4w9WgXcQ');
    }
}
