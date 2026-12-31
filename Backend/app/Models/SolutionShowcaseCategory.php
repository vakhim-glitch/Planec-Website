<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SolutionShowcaseCategory extends Model
{
    protected $table = 'solution_showcase_categories';

    protected $fillable = [
        'slug',
        'name',
        'short_description',
        'description',
        'icon',
        'cover_image',
        'display_order',
        'is_published',
    ];

    protected $casts = [
        'display_order' => 'integer',
        'is_published' => 'boolean',
    ];

    public function projects(): HasMany
    {
        return $this->hasMany(SolutionProject::class, 'category_id')
            ->orderBy('display_order')
            ->orderByDesc('id');
    }
}
