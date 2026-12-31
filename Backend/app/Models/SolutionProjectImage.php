<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionProjectImage extends Model
{
    protected $table = 'solution_project_images';

    protected $fillable = [
        'project_id',
        'image_url',
        'caption',
        'alt_text',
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
