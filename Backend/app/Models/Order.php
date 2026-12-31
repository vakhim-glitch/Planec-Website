<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'quotation_id',
        'user_id',
        'status',
        'payment_status',
        'total_amount',
        'delivery_address',
        'notes',
    ];

    protected $casts = [
        'total_amount' => 'float',
    ];

    public function quotation()
    {
        return $this->belongsTo(Quotation::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function telegramNotificationLogs()
    {
        return $this->hasMany(TelegramNotificationLog::class);
    }
}
