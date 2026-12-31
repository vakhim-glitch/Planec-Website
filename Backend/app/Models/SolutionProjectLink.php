<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionProjectLink extends Model
{
    protected $table = 'solution_project_links';

    protected $fillable = [
        'project_id',
        'title',
        'description',
        'url',
        'platform_type',
        'icon',
        'thumbnail_url',
        'display_order',
    ];

    protected $casts = [
        'display_order' => 'integer',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(SolutionProject::class, 'project_id');
    }
}
