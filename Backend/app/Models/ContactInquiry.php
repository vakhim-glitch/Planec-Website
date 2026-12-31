<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactInquiry extends Model
{
    protected $fillable = [
        'reference_code',
        'full_name',
        'company_name',
        'email',
        'phone',
        'subject',
        'inquiry_type',
        'related_part_number',
        'message',
        'status',
        'internal_notes',
        'submission_fingerprint',
        'submitted_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
    ];
}
