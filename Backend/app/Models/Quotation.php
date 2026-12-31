<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Quotation extends Model
{
    protected $fillable = [
        'quotation_number',
        'idempotency_key',
        'user_id',
        'status',
        'customer_name',
        'company_name',
        'phone',
        'telegram_contact',
        'email',
        'address',
        'notes',
        'subtotal',
        'discount',
        'vat_amount',
        'total',
        'payment_status',
        'telegram_sent',
        'telegram_message_id',
    ];

    protected $casts = [
        'subtotal' => 'float',
        'discount' => 'float',
        'vat_amount' => 'float',
        'total' => 'float',
        'telegram_sent' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(QuotationItem::class);
    }

    public function order()
    {
        return $this->hasOne(Order::class);
    }

    public function telegramNotificationLogs()
    {
        return $this->hasMany(TelegramNotificationLog::class);
    }
}
