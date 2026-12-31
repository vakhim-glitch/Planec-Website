<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionProjectDocument extends Model
{
    protected $table = 'solution_project_documents';

    protected $fillable = [
        'project_id',
        'title',
        'description',
        'document_type',
        'file_url',
        'file_name',
        'file_size_bytes',
        'mime_type',
        'display_order',
    ];

    protected $casts = [
        'file_size_bytes' => 'integer',
        'display_order' => 'integer',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(SolutionProject::class, 'project_id');
    }
}
