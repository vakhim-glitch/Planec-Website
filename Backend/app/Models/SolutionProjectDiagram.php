<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolutionProjectDiagram extends Model
{
    protected $table = 'solution_project_diagrams';

    protected $fillable = [
        'project_id',
        'title',
        'description',
        'diagram_type',
        'file_url',
        'flow_nodes',
        'is_illustration',
        'display_order',
    ];

    protected $casts = [
        'flow_nodes' => 'array',
        'is_illustration' => 'boolean',
        'display_order' => 'integer',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(SolutionProject::class, 'project_id');
    }
}
