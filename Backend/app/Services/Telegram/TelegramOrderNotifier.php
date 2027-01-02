<?php

namespace App\Services\Telegram;

use App\Jobs\SendTelegramOrderNotification;
use App\Models\Order;
use App\Models\Quotation;
use App\Models\TelegramNotificationLog;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Throwable;

class TelegramOrderNotifier
{
    public function __construct(
        private readonly TelegramBotService $botService,
        private readonly TelegramRoutingService $routingService,
        private readonly TelegramMessageFormatter $formatter
    ) {}

    /**
     * Dispatch notifications for a newly created (or resent) Quotation.
     * Guaranteed never to throw or roll back the parent transaction.
     */
    public function notifyQuotation(
        Quotation $quotation,
        ?string $actorName = null,
        bool $isResend = false,
        bool $syncImmediate = false
    ): array {
        try {
            $quotation->loadMissing(['items', 'user']);
            $customerType = $this->routingService->classifyCustomer($quotation->user, $quotation->user_id);
            $targets = $this->resolveTargetsWithDiscovery($customerType);

            $results = [];
            $anySent = false;
            $primaryMessageId = null;

            foreach ($targets as $target) {
                $destination = $target['destination'];
                $message = $this->formatter->formatQuotationMessage(
                    $quotation,
                    $customerType,
                    $destination,
                    $actorName,
                    $isResend
                );

                $deliveryKey = $isResend
                    ? sprintf('quotation:%d:%s:resend:%s', $quotation->id, $destination, uniqid('', true))
                    : sprintf('quotation:%d:%s:initial', $quotation->id, $destination);

                $entry = $this->createAndDispatchLog(
                    deliveryKey: $deliveryKey,
                    notificationType: TelegramNotificationLog::TYPE_QUOTATION,
                    destination: $destination,
                    target: $target,
                    message: $message,
                    orderNumber: $quotation->quotation_number,
                    quotationId: $quotation->id,
                    orderId: $quotation->order?->id,
                    syncImmediate: $syncImmediate
                );

                if (($entry['status'] ?? '') === TelegramNotificationLog::STATUS_SENT) {
                    $anySent = true;
                    if ($primaryMessageId === null && ! empty($entry['telegram_message_id'])) {
                        $primaryMessageId = $entry['telegram_message_id'];
                    }
                }

                $results[$destination] = $entry;
            }

            return [
                'sent' => $anySent,
                'queued' => ! $syncImmediate && $this->botService->isEnabled(),
                'customer_type' => $customerType,
                'message_id' => $primaryMessageId,
                'destinations' => $results,
            ];
        } catch (Throwable $e) {
            $safeErr = $this->botService->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC TelegramOrderNotifier::notifyQuotation failed safely', [
                'quotation_id' => $quotation->id,
                'error' => $safeErr,
            ]);

            return [
                'sent' => false,
                'queued' => false,
                'error' => $safeErr,
                'destinations' => [],
            ];
        }
    }

    /**
     * Dispatch notifications for a confirmed Order record.
     */
    public function notifyOrder(Order $order, ?Quotation $quotation = null, bool $syncImmediate = false): array
    {
        try {
            $order->loadMissing(['user', 'quotation.items', 'quotation.user']);
            $resolvedQuotation = $quotation ?? $order->quotation;

            if (! $resolvedQuotation) {
                Log::warning('PLANEC TelegramOrderNotifier::notifyOrder skipped: missing quotation context', [
                    'order_id' => $order->id,
                ]);

                return [
                    'sent' => false,
                    'queued' => false,
                    'error' => 'Order has no linked quotation items.',
                    'destinations' => [],
                ];
            }

            $user = $order->user ?? $resolvedQuotation->user;
            $customerType = $this->routingService->classifyCustomer($user, $order->user_id ?? $resolvedQuotation->user_id);
            $targets = $this->resolveTargetsWithDiscovery($customerType);

            $results = [];
            $anySent = false;
            $primaryMessageId = null;

            foreach ($targets as $target) {
                $destination = $target['destination'];
                $message = $this->formatter->formatOrderMessage(
                    $resolvedQuotation,
                    $order,
                    $customerType,
                    $destination
                );

                $deliveryKey = sprintf('order:%d:%s:initial', $order->id, $destination);

                $entry = $this->createAndDispatchLog(
                    deliveryKey: $deliveryKey,
                    notificationType: TelegramNotificationLog::TYPE_ORDER,
                    destination: $destination,
                    target: $target,
                    message: $message,
                    orderNumber: $order->order_number,
                    quotationId: $resolvedQuotation->id,
                    orderId: $order->id,
                    syncImmediate: $syncImmediate
                );

                if (($entry['status'] ?? '') === TelegramNotificationLog::STATUS_SENT) {
                    $anySent = true;
                    if ($primaryMessageId === null && ! empty($entry['telegram_message_id'])) {
                        $primaryMessageId = $entry['telegram_message_id'];
                    }
                }

                $results[$destination] = $entry;
            }

            return [
                'sent' => $anySent,
                'queued' => ! $syncImmediate && $this->botService->isEnabled(),
                'customer_type' => $customerType,
                'message_id' => $primaryMessageId,
                'destinations' => $results,
            ];
        } catch (Throwable $e) {
            $safeErr = $this->botService->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC TelegramOrderNotifier::notifyOrder failed safely', [
                'order_id' => $order->id,
                'error' => $safeErr,
            ]);

            return [
                'sent' => false,
                'queued' => false,
                'error' => $safeErr,
                'destinations' => [],
            ];
        }
    }

    /**
     * Dispatch status update notification to the appropriate routed destinations.
     */
    public function notifyStatusUpdate(
        Quotation $quotation,
        ?string $previousStatus = null,
        ?string $actorName = null,
        ?string $note = null,
        bool $syncImmediate = false
    ): array {
        try {
            $quotation->loadMissing(['items', 'user', 'order']);
            $customerType = $this->routingService->classifyCustomer($quotation->user, $quotation->user_id);
            $targets = $this->resolveTargetsWithDiscovery($customerType);

            $message = $this->formatter->formatStatusUpdateMessage(
                $quotation,
                $previousStatus,
                $actorName,
                $note,
                $customerType
            );

            $results = [];
            $anySent = false;
            $primaryMessageId = null;

            foreach ($targets as $target) {
                $destination = $target['destination'];
                $deliveryKey = sprintf(
                    'status:%d:%s:%s:%s',
                    $quotation->id,
                    $destination,
                    strtolower((string) $quotation->status),
                    uniqid('', true)
                );

                $entry = $this->createAndDispatchLog(
                    deliveryKey: $deliveryKey,
                    notificationType: TelegramNotificationLog::TYPE_STATUS_UPDATE,
                    destination: $destination,
                    target: $target,
                    message: $message,
                    orderNumber: $quotation->quotation_number,
                    quotationId: $quotation->id,
                    orderId: $quotation->order?->id,
                    syncImmediate: $syncImmediate
                );

                if (($entry['status'] ?? '') === TelegramNotificationLog::STATUS_SENT) {
                    $anySent = true;
                    if ($primaryMessageId === null && ! empty($entry['telegram_message_id'])) {
                        $primaryMessageId = $entry['telegram_message_id'];
                    }
                }

                $results[$destination] = $entry;
            }

            return [
                'sent' => $anySent,
                'customer_type' => $customerType,
                'message_id' => $primaryMessageId,
                'destinations' => $results,
            ];
        } catch (Throwable $e) {
            $safeErr = $this->botService->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC TelegramOrderNotifier::notifyStatusUpdate failed safely', [
                'quotation_id' => $quotation->id,
                'error' => $safeErr,
            ]);

            return [
                'sent' => false,
                'error' => $safeErr,
                'destinations' => [],
            ];
        }
    }

    /**
     * Retry a failed (or pending) Telegram notification log entry.
     */
    public function retryLog(TelegramNotificationLog $log, bool $syncImmediate = true): array
    {
        if ($log->status === TelegramNotificationLog::STATUS_SENT) {
            return [
                'ok' => true,
                'already_sent' => true,
                'log' => $log,
            ];
        }

        // Refresh chat ID from current config in case Admin fixed .env after the failure
        $freshChatId = $this->routingService->getChatId($log->destination);
        if ($freshChatId !== '') {
            $log->chat_id = $freshChatId;
        }

        $validation = $this->routingService->validateChatId($log->chat_id, $log->destination);
        if (! $this->botService->isEnabled()) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).',
            ]);

            return [
                'ok' => false,
                'error' => $log->error_message,
                'log' => $log->fresh(),
            ];
        }

        if (! $validation['valid']) {
            $log->update([
                'status' => TelegramNotificationLog::STATUS_FAILED,
                'error_message' => $validation['error'],
            ]);

            return [
                'ok' => false,
                'error' => $validation['error'],
                'log' => $log->fresh(),
            ];
        }

        $log->update([
            'chat_id' => $log->chat_id,
            'status' => TelegramNotificationLog::STATUS_PENDING,
            'error_message' => null,
        ]);

        if ($syncImmediate) {
            SendTelegramOrderNotification::dispatchSync($log->id);
        } else {
            SendTelegramOrderNotification::dispatch($log->id);
        }

        $fresh = $log->fresh();

        return [
            'ok' => $fresh->status === TelegramNotificationLog::STATUS_SENT,
            'queued' => ! $syncImmediate,
            'error' => $fresh->error_message,
            'log' => $fresh,
        ];
    }

    /**
     * Run Admin diagnostic test across all groups or a specific destination.
     */
    public function sendTestDiagnostics(?string $destination, string $triggeredBy): array
    {
        $botCheck = $this->botService->getMe();
        $destinations = ($destination && in_array($destination, TelegramRoutingService::ALL_DESTINATIONS, true))
            ? [$destination]
            : TelegramRoutingService::ALL_DESTINATIONS;

        $results = [];
        $anySuccess = false;
        $allSuccess = true;

        foreach ($destinations as $dest) {
            $target = $this->routingService->resolveDestinationTargetWithDiscovery($dest, $this->botService);
            $chatId = $target['chat_id'];
            $groupName = $target['group_name'];
            $validation = [
                'valid' => $target['valid'],
                'error' => $target['validation_error'],
            ];
            $message = $this->formatter->formatTestMessage($dest, $groupName, $triggeredBy);

            if (! $this->botService->isEnabled()) {
                $allSuccess = false;
                $error = 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).';
                $log = $this->recordTestLog($dest, $chatId, $message, TelegramNotificationLog::STATUS_FAILED, null, $error);
                $results[$dest] = [
                    'destination' => $dest,
                    'group_name' => $groupName,
                    'chat_id_masked' => $this->routingService->maskChatId($chatId),
                    'ok' => false,
                    'status' => 'DISCONNECTED',
                    'error' => $error,
                    'log_id' => $log?->id,
                ];

                continue;
            }

            if (! $validation['valid']) {
                $allSuccess = false;
                $log = $this->recordTestLog($dest, $chatId, $message, TelegramNotificationLog::STATUS_FAILED, null, $validation['error']);
                $results[$dest] = [
                    'destination' => $dest,
                    'group_name' => $groupName,
                    'chat_id_masked' => $this->routingService->maskChatId($chatId),
                    'ok' => false,
                    'status' => 'CONFIGURATION ERROR',
                    'error' => $validation['error'],
                    'log_id' => $log?->id,
                ];

                continue;
            }

            $sendResult = $this->botService->sendMessage($chatId, $message);
            if (($sendResult['ok'] ?? false) === true) {
                $anySuccess = true;
                $log = $this->recordTestLog(
                    $dest,
                    $sendResult['chat_id'] ?? $chatId,
                    $message,
                    TelegramNotificationLog::STATUS_SENT,
                    $sendResult['message_id'] ?? null,
                    null
                );
                $results[$dest] = [
                    'destination' => $dest,
                    'group_name' => $groupName,
                    'chat_id_masked' => $this->routingService->maskChatId($sendResult['chat_id'] ?? $chatId),
                    'ok' => true,
                    'status' => 'MESSAGE SENT',
                    'message_id' => $sendResult['message_id'] ?? null,
                    'error' => null,
                    'log_id' => $log?->id,
                ];
            } else {
                $allSuccess = false;
                $safeError = $this->botService->sanitizeErrorMessage($sendResult['error'] ?? 'Failed to deliver test message.');
                $log = $this->recordTestLog($dest, $chatId, $message, TelegramNotificationLog::STATUS_FAILED, null, $safeError);
                $results[$dest] = [
                    'destination' => $dest,
                    'group_name' => $groupName,
                    'chat_id_masked' => $this->routingService->maskChatId($chatId),
                    'ok' => false,
                    'status' => 'MESSAGE FAILED',
                    'error_code' => $sendResult['error_code'] ?? null,
                    'error' => $safeError,
                    'log_id' => $log?->id,
                ];
            }
        }

        return [
            'ok' => $allSuccess && ($botCheck['ok'] ?? false),
            'any_sent' => $anySuccess,
            'bot' => $botCheck,
            'results' => $results,
        ];
    }

    /**
     * Send an operational alert directly to the Internal group (used by legacy InquiryController).
     */
    public function sendInternalCustomMessage(string $htmlText): array
    {
        $target = $this->routingService->resolveDestinationTargetWithDiscovery(TelegramNotificationLog::DESTINATION_INTERNAL, $this->botService);
        $chatId = $target['chat_id'];
        $validation = ['valid' => $target['valid'], 'error' => $target['validation_error']];

        if (! $this->botService->isEnabled()) {
            return [
                'sent' => false,
                'reason' => 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).',
            ];
        }

        if (! $validation['valid']) {
            return [
                'sent' => false,
                'reason' => $validation['error'],
            ];
        }

        $res = $this->botService->sendMessage($chatId, $htmlText);

        return [
            'sent' => (bool) ($res['ok'] ?? false),
            'message_id' => $res['message_id'] ?? null,
            'reason' => $res['error'] ?? null,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function resolveTargetsWithDiscovery(string $customerType): array
    {
        $destinations = $this->routingService->resolveDestinations($customerType);
        $targets = [];
        foreach ($destinations as $destination) {
            $targets[] = $this->routingService->resolveDestinationTargetWithDiscovery($destination, $this->botService);
        }

        return $targets;
    }

    private function createAndDispatchLog(
        string $deliveryKey,
        string $notificationType,
        string $destination,
        array $target,
        string $message,
        ?string $orderNumber,
        ?int $quotationId,
        ?int $orderId,
        bool $syncImmediate
    ): array {
        if (! Schema::hasTable('telegram_notification_logs')) {
            // Safe fallback if migration hasn't been executed yet
            if (! $this->botService->isEnabled() || ! $target['valid']) {
                return [
                    'destination' => $destination,
                    'status' => TelegramNotificationLog::STATUS_FAILED,
                    'error' => ! $this->botService->isEnabled()
                        ? 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).'
                        : $target['validation_error'],
                ];
            }

            $res = $this->botService->sendMessage($target['chat_id'], $message);

            return [
                'destination' => $destination,
                'status' => ($res['ok'] ?? false) ? TelegramNotificationLog::STATUS_SENT : TelegramNotificationLog::STATUS_FAILED,
                'telegram_message_id' => $res['message_id'] ?? null,
                'error' => $res['error'] ?? null,
            ];
        }

        $existing = TelegramNotificationLog::where('delivery_key', $deliveryKey)->first();
        if ($existing) {
            return [
                'log_id' => $existing->id,
                'destination' => $existing->destination,
                'status' => $existing->status,
                'telegram_message_id' => $existing->telegram_message_id,
                'duplicate_skipped' => true,
            ];
        }

        $initialStatus = TelegramNotificationLog::STATUS_PENDING;
        $initialError = null;
        $canDispatch = true;

        if (! $this->botService->isEnabled()) {
            $initialStatus = TelegramNotificationLog::STATUS_FAILED;
            $initialError = 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).';
            $canDispatch = false;
        } elseif (! $target['valid']) {
            $initialStatus = TelegramNotificationLog::STATUS_FAILED;
            $initialError = $target['validation_error'];
            $canDispatch = false;
        }

        $log = TelegramNotificationLog::create([
            'order_id' => $orderId,
            'quotation_id' => $quotationId,
            'order_number' => $orderNumber,
            'delivery_key' => $deliveryKey,
            'notification_type' => $notificationType,
            'destination' => $destination,
            'chat_id' => $target['chat_id'] !== '' ? $target['chat_id'] : null,
            'message' => $message,
            'status' => $initialStatus,
            'attempts' => 0,
            'error_message' => $initialError,
        ]);

        if ($canDispatch) {
            if ($syncImmediate) {
                SendTelegramOrderNotification::dispatchSync($log->id);
                $log->refresh();
            } else {
                // Ensure job only runs after any active DB transaction has committed
                if (DB::transactionLevel() > 0) {
                    SendTelegramOrderNotification::dispatch($log->id)->afterCommit();
                } else {
                    SendTelegramOrderNotification::dispatch($log->id);
                    $log->refresh();
                }
            }
        }

        return [
            'log_id' => $log->id,
            'destination' => $log->destination,
            'status' => $log->status,
            'telegram_message_id' => $log->telegram_message_id,
            'error' => $log->error_message,
        ];
    }

    private function recordTestLog(
        string $destination,
        string $chatId,
        string $message,
        string $status,
        ?string $messageId,
        ?string $error
    ): ?TelegramNotificationLog {
        if (! Schema::hasTable('telegram_notification_logs')) {
            return null;
        }

        return TelegramNotificationLog::create([
            'order_number' => 'TEST-'.now()->format('Ymd-His'),
            'delivery_key' => sprintf('test:%s:%s', $destination, uniqid('', true)),
            'notification_type' => TelegramNotificationLog::TYPE_TEST,
            'destination' => $destination,
            'chat_id' => $chatId !== '' ? $chatId : null,
            'message' => $message,
            'status' => $status,
            'telegram_message_id' => $messageId,
            'attempts' => 1,
            'error_message' => $error,
            'sent_at' => $status === TelegramNotificationLog::STATUS_SENT ? now() : null,
        ]);
    }
}
