<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionProjectVideo extends Model
{
    protected $table = 'solution_project_videos';

    protected $fillable = [
        'project_id',
        'title',
        'description',
        'platform',
        'video_url',
        'youtube_video_id',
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
