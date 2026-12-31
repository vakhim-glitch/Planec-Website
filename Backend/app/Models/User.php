<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'company',
        'address',
        'telegram_username',
        'telegram_phone',
        'profile_image',
        'role',
        'position',
        'is_reseller',
        'reseller_status',
        'reseller_requested_at',
        'reseller_reviewed_at',
        'reseller_reviewed_by',
        'reseller_note',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'reseller_requested_at' => 'datetime',
        'reseller_reviewed_at' => 'datetime',
        'is_reseller' => 'boolean',
    ];

    public function quotations()
    {
        return $this->hasMany(Quotation::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
