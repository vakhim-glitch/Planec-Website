<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TelegramNotificationLog extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_SENT = 'sent';

    public const STATUS_FAILED = 'failed';

    public const DESTINATION_INTERNAL = 'internal';

    public const DESTINATION_RESELLER = 'reseller';

    public const DESTINATION_NUSER = 'nuser';

    public const TYPE_ORDER = 'order';

    public const TYPE_QUOTATION = 'quotation';

    public const TYPE_STATUS_UPDATE = 'status_update';

    public const TYPE_TEST = 'test';

    protected $table = 'telegram_notification_logs';

    protected $fillable = [
        'order_id',
        'quotation_id',
        'order_number',
        'delivery_key',
        'notification_type',
        'destination',
        'chat_id',
        'message',
        'status',
        'telegram_message_id',
        'attempts',
        'error_message',
        'sent_at',
    ];

    protected $casts = [
        'order_id' => 'integer',
        'quotation_id' => 'integer',
        'attempts' => 'integer',
        'sent_at' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }

    public function getChatIdMaskedAttribute(): string
    {
        $chatId = trim((string) ($this->chat_id ?? ''));
        if ($chatId === '') {
            return '';
        }
        if (strlen($chatId) <= 4) {
            return $chatId;
        }

        return str_repeat('*', strlen($chatId) - 4).substr($chatId, -4);
    }
}
