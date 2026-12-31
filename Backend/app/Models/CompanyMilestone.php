<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyMilestone extends Model
{
    protected $fillable = [
        'label',
        'title',
        'description',
        'image_url',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];
}
