<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionCategory extends Model
{
    protected $fillable = [
        'solution_id',
        'slug',
        'name',
        'name_kh',
        'description',
        'image_url',
        'icon',
        'display_order',
    ];

    protected $casts = [
        'display_order' => 'integer',
    ];

    public function solution(): BelongsTo
    {
        return $this->belongsTo(Solution::class);
    }
}
