<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SolutionProject extends Model
{
    protected $table = 'solution_projects';

    protected $fillable = [
        'category_id',
        'slug',
        'title',
        'short_description',
        'full_description',
        'problem_statement',
        'how_it_works',
        'applications_text',
        'cover_image',
        'status',
        'is_featured',
        'brand_name',
        'technology_tags',
        'seo_title',
        'seo_description',
        'display_order',
        'published_at',
    ];

    protected $casts = [
        'is_featured' => 'boolean',
        'technology_tags' => 'array',
        'display_order' => 'integer',
        'published_at' => 'datetime',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(SolutionShowcaseCategory::class, 'category_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(SolutionProjectImage::class, 'project_id')->orderBy('display_order')->orderBy('id');
    }

    public function videos(): HasMany
    {
        return $this->hasMany(SolutionProjectVideo::class, 'project_id')->orderBy('display_order')->orderBy('id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(SolutionProjectDocument::class, 'project_id')->orderBy('display_order')->orderBy('id');
    }

    public function links(): HasMany
    {
        return $this->hasMany(SolutionProjectLink::class, 'project_id')->orderBy('display_order')->orderBy('id');
    }

    public function diagrams(): HasMany
    {
        return $this->hasMany(SolutionProjectDiagram::class, 'project_id')->orderBy('display_order')->orderBy('id');
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'solution_project_products', 'project_id', 'product_id')
            ->withPivot(['role_label', 'display_order'])
            ->withTimestamps()
            ->orderByPivot('display_order');
    }

    public function brands(): BelongsToMany
    {
        return $this->belongsToMany(Brand::class, 'solution_project_brands', 'project_id', 'brand_id')
            ->withPivot(['display_order'])
            ->withTimestamps()
            ->orderByPivot('display_order');
    }

    public function isPubliclyVisible(): bool
    {
        return in_array($this->status, ['published', 'demo'], true);
    }
}
