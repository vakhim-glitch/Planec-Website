<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyProfile extends Model
{
    protected $fillable = [
        'company_name',
        'founded_year',
        'hero_title',
        'hero_description',
        'hero_supporting_text',
        'hero_image',
        'overview_title',
        'overview_intro',
        'overview_focus',
        'overview_expertise',
        'overview_commitment',
        'overview_image',
        'vision_title',
        'vision_text',
        'mission_title',
        'mission_text',
        'address',
        'phone_primary',
        'phone_secondary',
        'email_sales',
        'email_info',
        'website',
        'business_hours',
        'google_maps_url',
        'google_maps_embed_url',
        'company_profile_pdf',
        'why_choose_json',
    ];

    protected $casts = [
        'why_choose_json' => 'array',
    ];
}
