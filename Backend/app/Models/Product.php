<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'part_number',
        'description',
        'category_id',
        'brand_id',
        'category_name',
        'brand_name',
        'unit',
        'list_price',
        'reseller_price',
        'moq',
        'stock_qty',
        'availability',
        'image_url',
        'has_3d',
        'model_3d_type',
        'model_3d_url',
        'model_3d_name',
        'model_3d_size',
        'specs',
        'is_active',
    ];

    protected $casts = [
        'list_price' => 'float',
        'reseller_price' => 'float',
        'moq' => 'integer',
        'stock_qty' => 'integer',
        'has_3d' => 'boolean',
        'model_3d_size' => 'integer',
        'specs' => 'array',
        'is_active' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }
}
