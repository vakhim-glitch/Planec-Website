<?php

namespace App\Jobs;

use App\Models\Quotation;
use App\Models\TelegramNotificationLog;
use App\Services\Telegram\TelegramBotService;
use App\Services\Telegram\TelegramMessageFormatter;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class SendTelegramOrderNotification implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 4;

    public int $maxExceptions = 4;

    public function __construct(public readonly int $logId) {}

    /**
     * Exponential backoff intervals (in seconds) for transient Telegram failures.
     *
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [10, 30, 90];
    }

    public function handle(TelegramBotService $botService, TelegramMessageFormatter $formatter): void
    {
        $log = TelegramNotificationLog::find($this->logId);
        if (! $log) {
            return;
        }

        // Idempotency guard: never send the same notification log twice
        if ($log->status === TelegramNotificationLog::STATUS_SENT) {
            return;
        }

        if (! $botService->isEnabled()) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).',
            ]);

            return;
        }

        $chatId = trim((string) ($log->chat_id ?? ''));
        if ($chatId === '' || ! preg_match('/^-\d+$/', $chatId)) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => 'Invalid or missing Telegram group chat ID for destination "'.$log->destination.'".',
            ]);

            return;
        }

        $nextAttempts = ((int) $log->attempts) + 1;
        $log->update(['attempts' => $nextAttempts]);

        $photoPaths = [];
        $shortCaption = '';
        if ($log->destination === TelegramNotificationLog::DESTINATION_INTERNAL
            && in_array($log->notification_type, [TelegramNotificationLog::TYPE_ORDER, TelegramNotificationLog::TYPE_QUOTATION], true)) {
            $photoPaths = $formatter->resolveOrderImagePaths($log->quotation);
            if (! empty($photoPaths)) {
                $shortCaption = $formatter->buildShortOrderCaption(
                    $log->quotation ?? new Quotation,
                    $log->order_number
                );
            }
        }

        $result = $botService->sendPhotoWithDetails($chatId, $log->message, $photoPaths, $shortCaption);

        if (($result['ok'] ?? false) === true) {
            $updateData = [
                'status' => TelegramNotificationLog::STATUS_SENT,
                'telegram_message_id' => $result['message_id'] ?: null,
                'error_message' => null,
                'sent_at' => now(),
            ];

            if (! empty($result['migrated_to_chat_id'])) {
                $updateData['chat_id'] = (string) $result['migrated_to_chat_id'];
            }

            $log->update($updateData);

            // Keep legacy columns on quotations synchronized when internal or primary notification succeeds
            if ($log->quotation_id) {
                $quotation = $log->quotation;
                if ($quotation && (! $quotation->telegram_sent || $log->destination === TelegramNotificationLog::DESTINATION_INTERNAL)) {
                    $quotation->update([
                        'telegram_sent' => true,
                        'telegram_message_id' => $result['message_id'] ?: $quotation->telegram_message_id,
                    ]);
                }
            }

            return;
        }

        $safeError = $botService->sanitizeErrorMessage($result['error'] ?? 'Telegram delivery failed.');
        $isRetryable = (bool) ($result['retryable'] ?? false);
        $retryAfter = $result['retry_after'] ?? null;

        // Respect Telegram HTTP 429 retry_after when running asynchronously
        if ((int) ($result['error_code'] ?? 0) === 429 && is_numeric($retryAfter)) {
            $currentAttempt = $this->job ? $this->attempts() : $nextAttempts;
            if ($this->job && $currentAttempt < $this->tries) {
                $log->update([
                    'status' => TelegramNotificationLog::STATUS_PENDING,
                    'error_message' => $safeError,
                ]);
                $this->release(max(1, (int) $retryAfter));

                return;
            }

            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => $safeError,
            ]);

            return;
        }

        // Permanent configuration/permission errors must NOT retry infinitely
        if (! $isRetryable) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => $safeError,
            ]);

            return;
        }

        // Transient network / 5xx failure: re-queue with backoff if queued & attempts remain
        if ($this->job && $this->attempts() < $this->tries) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_PENDING,
                'error_message' => $safeError,
            ]);

            throw new RuntimeException($safeError);
        }

        $log->update([
            'status' => TelegramNotificationLog::STATUS_FAILED,
            'error_message' => $safeError,
        ]);
    }

    public function failed(?Throwable $exception): void
    {
        $log = TelegramNotificationLog::find($this->logId);
        if (! $log || $log->status === TelegramNotificationLog::STATUS_SENT) {
            return;
        }

        $botService = app(TelegramBotService::class);
        $safeError = $botService->sanitizeErrorMessage(
            $exception?->getMessage() ?: ($log->error_message ?: 'Telegram notification job failed after maximum retries.')
        );

        $log->update([
            'status' => TelegramNotificationLog::STATUS_FAILED,
            'error_message' => $safeError,
        ]);

        Log::error('PLANEC Telegram notification job exhausted retries', [
            'log_id' => $log->id,
            'order_number' => $log->order_number,
            'destination' => $log->destination,
            'error' => $safeError,
        ]);
    }
}
