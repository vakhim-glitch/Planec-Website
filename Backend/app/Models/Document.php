<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'brand_id',
        'product_id',
        'title',
        'description',
        'document_type',
        'file_path',
        'original_filename',
        'file_size',
        'mime_type',
        'version',
        'publication_date',
        'source_url',
        'downloaded_at',
        'uploaded_by',
        'status',
    ];

    protected $casts = [
        'publication_date' => 'date',
        'downloaded_at' => 'datetime',
        'file_size' => 'integer',
    ];

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
