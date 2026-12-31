<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Solution extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'title_kh',
        'subtitle',
        'short_description',
        'hero_title',
        'hero_description',
        'hero_image',
        'cover_image',
        'overview',
        'benefits',
        'challenges',
        'key_technologies',
        'diagrams',
        'seo_title',
        'seo_description',
        'seo_image',
        'is_published',
        'display_order',
    ];

    protected $casts = [
        'benefits' => 'array',
        'challenges' => 'array',
        'key_technologies' => 'array',
        'diagrams' => 'array',
        'is_published' => 'boolean',
        'display_order' => 'integer',
    ];

    public function categories(): HasMany
    {
        return $this->hasMany(SolutionCategory::class)->orderBy('display_order');
    }

    public function components(): HasMany
    {
        return $this->hasMany(SolutionComponent::class)->orderBy('display_order');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(SolutionApplication::class)->orderBy('display_order');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(SolutionDocument::class)->orderBy('display_order');
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'solution_products')
            ->withPivot(['solution_category_id', 'display_order'])
            ->withTimestamps()
            ->orderByPivot('display_order');
    }

    public function brands(): BelongsToMany
    {
        return $this->belongsToMany(Brand::class, 'solution_brands')
            ->withPivot(['display_order'])
            ->withTimestamps()
            ->orderByPivot('display_order');
    }

    public function relatedSolutions(): BelongsToMany
    {
        return $this->belongsToMany(
            Solution::class,
            'solution_relations',
            'solution_id',
            'related_solution_id'
        )->withTimestamps();
    }
}
