<?php

namespace App\Http\Controllers;

use App\Http\Requests\TelegramTestRequest;
use App\Models\TelegramNotificationLog;
use App\Services\Telegram\TelegramBotService;
use App\Services\Telegram\TelegramMessageFormatter;
use App\Services\Telegram\TelegramOrderNotifier;
use App\Services\Telegram\TelegramRoutingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class TelegramController extends Controller
{
    public function __construct(
        private readonly TelegramBotService $botService,
        private readonly TelegramRoutingService $routingService,
        private readonly TelegramOrderNotifier $orderNotifier,
        private readonly TelegramMessageFormatter $formatter
    ) {
    }

    private function authorizeAdmin(Request $request): void
    {
        if (strtolower((string) ($request->user()?->role ?? '')) !== 'admin') {
            abort(403, 'Administrator authorization required to manage Telegram notifications.');
        }
    }

    /**
     * GET /api/telegram/status (public, non-sensitive)
     */
    public function publicStatus(): JsonResponse
    {
        $groups = $this->routingService->getGroupsStatus();
        $internalGroup = collect($groups)->firstWhere('destination', TelegramNotificationLog::DESTINATION_INTERNAL);
        $configured = $this->botService->isEnabled()
            && $this->botService->hasBotToken()
            && (bool) ($internalGroup['configured'] ?? false);

        return response()->json([
            'ok' => true,
            'status' => 'success',
            'configured' => $configured,
            'enabled' => $this->botService->isEnabled(),
            'hasBotToken' => $this->botService->hasBotToken(),
            'hasValidGroupChatId' => (bool) ($internalGroup['configured'] ?? false),
            'chatIdMasked' => $internalGroup['chat_id_masked'] ?? '',
            'groupName' => $internalGroup['group_name'] ?? $this->routingService->getGroupName('internal'),
            'botUsername' => $this->botService->getBotUsername(),
            'has_bot_token' => $this->botService->hasBotToken(),
            'has_chat_id' => trim((string) ($internalGroup['chat_id_masked'] ?? '')) !== '',
            'is_group_chat_id' => (bool) ($internalGroup['configured'] ?? false),
            'chat_id_masked' => $internalGroup['chat_id_masked'] ?? '',
            'bot_username' => $this->botService->getBotUsername(),
            'destination_group' => $internalGroup['group_name'] ?? $this->routingService->getGroupName('internal'),
            'validation_error' => $internalGroup['validation_error'] ?? null,
            'groups' => $groups,
        ]);
    }

    /**
     * POST /api/telegram/send-order (public fallback dispatch)
     */
    public function publicSendOrder(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'id' => ['nullable', 'string', 'max:64'],
            'accountType' => ['nullable', 'string', 'max:60'],
            'customerName' => ['required', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:180'],
            'phone' => ['nullable', 'string', 'max:80'],
            'telegram' => ['nullable', 'string', 'max:120'],
            'email' => ['nullable', 'string', 'max:190'],
            'address' => ['nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1500'],
            'deliveryLat' => ['nullable', 'numeric'],
            'deliveryLng' => ['nullable', 'numeric'],
            'subtotal' => ['nullable', 'numeric'],
            'vatAmount' => ['nullable', 'numeric'],
            'total' => ['nullable', 'numeric'],
            'status' => ['nullable', 'string', 'max:40'],
            'dateStr' => ['nullable', 'string', 'max:64'],
            'items' => ['required', 'array', 'min:1', 'max:60'],
            'items.*.partNumber' => ['nullable', 'string', 'max:120'],
            'items.*.description' => ['nullable', 'string', 'max:500'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.unit' => ['nullable', 'string', 'max:40'],
            'items.*.qty' => ['nullable', 'numeric', 'min:1'],
            'items.*.unitPrice' => ['nullable', 'numeric', 'min:0'],
            'items.*.lineTotal' => ['nullable', 'numeric', 'min:0'],
            'items.*.pricePending' => ['nullable', 'boolean'],
            'items.*.imageUrl' => ['nullable', 'string', 'max:500'],
            'items.*.image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $target = $this->routingService->resolveDestinationTargetWithDiscovery(
            TelegramNotificationLog::DESTINATION_INTERNAL,
            $this->botService
        );

        if (!$this->botService->isEnabled()) {
            return response()->json([
                'ok' => true, 'delivered' => false, 'status' => 'pending_config',
                'reason' => 'disabled', 'detail' => 'Telegram notifications are disabled on server.',
            ]);
        }
        if (!$target['valid']) {
            return response()->json([
                'ok' => true, 'delivered' => false, 'status' => 'pending_config',
                'reason' => 'missing_group_chat_id',
                'detail' => $target['validation_error'] ?? 'Internal Telegram group is not configured.',
            ]);
        }

        $message = $this->buildPublicOrderMessage($payload, $target['group_name']);
        $photoPaths = $this->formatter->resolveOrderImagePaths(null, $payload['items'] ?? []);
        $shortCaption = empty($photoPaths)
            ? ''
            : $this->buildPublicOrderShortCaption($payload);
        $result = $this->botService->sendPhotoWithDetails(
            $target['chat_id'],
            $message,
            $photoPaths,
            $shortCaption
        );

        return response()->json([
            'ok' => (bool) ($result['ok'] ?? false),
            'delivered' => (bool) ($result['ok'] ?? false),
            'status' => ($result['ok'] ?? false) ? 'sent' : 'failed',
            'reason' => ($result['ok'] ?? false) ? '' : 'send_failed',
            'photoSent' => !empty($photoPaths) && empty($result['photo_error']),
            'telegramMessageId' => $result['message_id'] ?? null,
            'chatIdMasked' => $target['chat_id_masked'] ?? null,
            'detail' => ($result['ok'] ?? false)
                ? 'Order notification delivered to PLANEC Internal Sales & Orders.'
                : ($this->botService->sanitizeErrorMessage($result['error'] ?? 'Telegram delivery failed.')),
        ], ($result['ok'] ?? false) ? 200 : 422);
    }

    /**
     * POST /api/telegram/send-vat-request (public fallback dispatch)
     */
    public function publicSendVatRequest(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'id' => ['nullable', 'string', 'max:64'],
            'customerName' => ['required', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:180'],
            'phone' => ['nullable', 'string', 'max:80'],
            'telegram' => ['nullable', 'string', 'max:120'],
            'email' => ['nullable', 'string', 'max:190'],
            'vatTin' => ['nullable', 'string', 'max:120'],
            'note' => ['nullable', 'string', 'max:800'],
            'subtotal' => ['nullable', 'numeric'],
            'discount' => ['nullable', 'numeric'],
            'requestedAt' => ['nullable', 'string', 'max:64'],
        ]);

        $target = $this->routingService->resolveDestinationTargetWithDiscovery(
            TelegramNotificationLog::DESTINATION_INTERNAL,
            $this->botService
        );

        if (!$this->botService->isEnabled() || !$target['valid']) {
            return response()->json([
                'ok' => true, 'delivered' => false, 'status' => 'pending_config',
                'reason' => !$this->botService->isEnabled() ? 'disabled' : 'missing_group_chat_id',
                'detail' => $target['validation_error'] ?? 'Telegram not configured.',
            ]);
        }

        $message = $this->buildPublicVatRequestMessage($payload, $target['group_name']);
        $result = $this->botService->sendMessage($target['chat_id'], $message);

        return response()->json([
            'ok' => (bool) ($result['ok'] ?? false),
            'delivered' => (bool) ($result['ok'] ?? false),
            'status' => ($result['ok'] ?? false) ? 'sent' : 'failed',
            'reason' => ($result['ok'] ?? false) ? '' : 'send_failed',
            'telegramMessageId' => $result['message_id'] ?? null,
            'chatIdMasked' => $target['chat_id_masked'] ?? null,
            'detail' => ($result['ok'] ?? false)
                ? 'VAT request delivered to PLANEC Internal Sales & Orders.'
                : ($this->botService->sanitizeErrorMessage($result['error'] ?? 'Telegram delivery failed.')),
        ], ($result['ok'] ?? false) ? 200 : 422);
    }

    private function esc(?string $value, string $fallback = 'N/A'): string
    {
        $v = trim((string) ($value ?? ''));
        return htmlspecialchars($v !== '' ? $v : $fallback, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private function buildPublicOrderMessage(array $p, string $groupName): string
    {
        $items = is_array($p['items'] ?? null) ? $p['items'] : [];
        $lines = [];
        foreach (array_slice($items, 0, 40) as $i => $item) {
            $qty = (int) ($item['qty'] ?? 1);
            $price = (float) ($item['unitPrice'] ?? 0);
            $line = (float) ($item['lineTotal'] ?? ($qty * $price));
            $pending = !empty($item['pricePending']) || $price <= 0;
            $priceText = $pending ? 'To Be Quoted' : '$' . number_format($line, 2);
            $lines[] = ($i + 1) . '. <b>' . $this->esc($item['partNumber'] ?? 'SKU') . '</b> — '
                . $this->esc($item['description'] ?? 'Product') . "\n"
                . '   Qty: ' . $qty . ' ' . $this->esc($item['unit'] ?? 'pcs') . ' | ' . $priceText;
        }

        $total = (float) ($p['total'] ?? 0);
        $subtotal = (float) ($p['subtotal'] ?? 0);
        $vat = (float) ($p['vatAmount'] ?? 0);
        $mapLine = '';
        if (is_numeric($p['deliveryLat'] ?? null) && is_numeric($p['deliveryLng'] ?? null)) {
            $lat = $p['deliveryLat'];
            $lng = $p['deliveryLng'];
            $mapLine = "\n• <b>Map:</b> https://maps.google.com/?q={$lat},{$lng}";
        }

        return implode("\n", [
            '🛒 <b>NEW PLANEC ORDER / QUOTATION (WEB)</b>',
            '━━━━━━━━━━━━━━━━━━━━',
            '• <b>Reference:</b> <code>' . $this->esc($p['id'] ?? 'N/A') . '</code>',
            '• <b>Date:</b> ' . $this->esc($p['dateStr'] ?? now()->format('Y-m-d H:i:s')),
            '• <b>Status:</b> ' . $this->esc($p['status'] ?? 'Pending'),
            '• <b>Account Type:</b> ' . $this->esc($p['accountType'] ?? 'Customer'),
            '',
            '<b>Customer</b>',
            '• <b>Name:</b> ' . $this->esc($p['customerName'] ?? null),
            '• <b>Company:</b> ' . $this->esc($p['company'] ?? 'End User'),
            '• <b>Phone/Telegram:</b> ' . $this->esc($p['telegram'] ?? $p['phone'] ?? null),
            '• <b>Email:</b> ' . $this->esc($p['email'] ?? 'Not provided'),
            '• <b>Address:</b> ' . $this->esc($p['address'] ?? 'Not provided') . $mapLine,
            '',
            '<b>Items</b>',
            implode("\n", $lines) ?: 'N/A',
            '',
            '<b>Totals</b>',
            '• <b>Subtotal:</b> $' . number_format($subtotal, 2),
            '• <b>VAT:</b> $' . number_format($vat, 2),
            '• <b>Grand Total:</b> <b>$' . number_format($total, 2) . '</b>',
            trim((string) ($p['notes'] ?? '')) !== '' ? "\n<b>Notes:</b>\n" . $this->esc($p['notes']) : '',
            '',
            '<i>Channel: ' . $this->esc($groupName) . '</i>',
        ]);
    }

    private function buildPublicOrderShortCaption(array $p): string
    {
        $items = is_array($p['items'] ?? null) ? $p['items'] : [];
        $contact = trim((string) ($p['telegram'] ?? $p['phone'] ?? ''));

        return implode("\n", [
            '🛒 <b>NEW PLANEC ORDER / QUOTATION (WEB)</b>',
            '• <b>Ref:</b> <code>' . $this->esc($p['id'] ?? 'N/A') . '</code>',
            '• <b>Date:</b> ' . $this->esc($p['dateStr'] ?? now()->format('Y-m-d H:i:s')),
            '• <b>Customer:</b> ' . $this->esc($p['customerName'] ?? null)
                . (!empty($p['company']) ? ' (' . $this->esc($p['company']) . ')' : ''),
            '• <b>Phone/Telegram:</b> ' . $this->esc($contact !== '' ? $contact : 'Not provided'),
            '• <b>Address:</b> ' . $this->esc($p['address'] ?? 'Not provided'),
            '• <b>Items:</b> ' . count($items) . ' SKU(s)',
            '• <b>Subtotal:</b> $' . number_format((float) ($p['subtotal'] ?? 0), 2)
                . ' | <b>VAT:</b> $' . number_format((float) ($p['vatAmount'] ?? 0), 2)
                . ' | <b>Grand Total:</b> <b>$' . number_format((float) ($p['total'] ?? 0), 2) . '</b>',
            '',
            '<i>Full itemized order details follow.</i>',
        ]);
    }

    private function buildPublicVatRequestMessage(array $p, string $groupName): string
    {
        return implode("\n", [
            '🧾 <b>PLANEC VAT INVOICE REQUEST</b>',
            '━━━━━━━━━━━━━━━━━━━━',
            '• <b>Reference:</b> <code>' . $this->esc($p['id'] ?? 'N/A') . '</code>',
            '• <b>Requested At:</b> ' . $this->esc($p['requestedAt'] ?? now()->format('Y-m-d H:i:s')),
            '',
            '<b>Customer</b>',
            '• <b>Name:</b> ' . $this->esc($p['customerName'] ?? null),
            '• <b>Company:</b> ' . $this->esc($p['company'] ?? 'End User'),
            '• <b>Phone/Telegram:</b> ' . $this->esc($p['telegram'] ?? $p['phone'] ?? null),
            '• <b>Email:</b> ' . $this->esc($p['email'] ?? 'Not provided'),
            '• <b>VAT TIN:</b> ' . $this->esc($p['vatTin'] ?? 'Not provided'),
            '',
            '• <b>Subtotal:</b> $' . number_format((float) ($p['subtotal'] ?? 0), 2),
            '• <b>Discount:</b> $' . number_format((float) ($p['discount'] ?? 0), 2),
            trim((string) ($p['note'] ?? '')) !== '' ? "\n<b>Note:</b>\n" . $this->esc($p['note']) : '',
            '',
            '<i>Channel: ' . $this->esc($groupName) . '</i>',
        ]);
    }

    /**
     * GET /api/admin/telegram/status
     * Returns overall bot connection status, group configuration overview, and delivery counters.
     * NEVER exposes TELEGRAM_BOT_TOKEN.
     */
    public function status(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $verifyLive = filter_var($request->query('verify', false), FILTER_VALIDATE_BOOLEAN);
        $groups = $this->routingService->getGroupsStatus();
        $enabled = $this->botService->isEnabled();
        $hasToken = $this->botService->hasBotToken();

        $botCheck = null;
        if ($verifyLive && $enabled && $hasToken) {
            $botCheck = $this->botService->getMe();
        }

        $internalGroup = collect($groups)->firstWhere('destination', TelegramNotificationLog::DESTINATION_INTERNAL);
        $internalValid = (bool) ($internalGroup['configured'] ?? false);

        $connectionStatus = 'DISCONNECTED';
        $statusDetail = 'Telegram notifications are currently disabled (TELEGRAM_ENABLED=false).';

        if (!$enabled) {
            $connectionStatus = 'DISCONNECTED';
            $statusDetail = 'Telegram notifications are disabled. Set TELEGRAM_ENABLED=true in Backend/.env to activate delivery.';
        } elseif (!$hasToken || !$internalValid) {
            $connectionStatus = 'CONFIGURATION ERROR';
            $statusDetail = !$hasToken
                ? 'TELEGRAM_BOT_TOKEN is missing in Backend/.env.'
                : ($internalGroup['validation_error'] ?? 'Internal Telegram group chat ID is invalid.');
        } elseif ($botCheck !== null) {
            $connectionStatus = $botCheck['status'] ?? ($botCheck['ok'] ? 'CONNECTED' : 'DISCONNECTED');
            $statusDetail = $botCheck['ok']
                ? 'Connected to Telegram Bot API as ' . ($botCheck['bot']['username'] ?? $this->botService->getBotUsername()) . '.'
                : ($botCheck['error'] ?? 'Failed to verify bot connection with Telegram API.');
        } else {
            $connectionStatus = 'CONNECTED';
            $statusDetail = 'Bot token and mandatory Internal group are configured. Run a diagnostic test to verify live delivery.';
        }

        $stats = [
            'total' => 0,
            'sent' => 0,
            'failed' => 0,
            'pending' => 0,
            'last_sent_at' => null,
        ];

        if (Schema::hasTable('telegram_notification_logs')) {
            $stats['total'] = TelegramNotificationLog::count();
            $stats['sent'] = TelegramNotificationLog::where('status', TelegramNotificationLog::STATUS_SENT)->count();
            $stats['failed'] = TelegramNotificationLog::where('status', TelegramNotificationLog::STATUS_FAILED)->count();
            $stats['pending'] = TelegramNotificationLog::where('status', TelegramNotificationLog::STATUS_PENDING)->count();
            $stats['last_sent_at'] = TelegramNotificationLog::where('status', TelegramNotificationLog::STATUS_SENT)
                ->latest('sent_at')
                ->value('sent_at');
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'connection_status' => $connectionStatus,
                'status_detail' => $statusDetail,
                'enabled' => $enabled,
                'configured' => $enabled && $hasToken && $internalValid,
                'has_bot_token' => $hasToken,
                'bot_username' => $this->botService->getBotUsername(),
                'bot_info' => $botCheck['bot'] ?? null,
                'timeout' => $this->botService->getTimeout(),
                'retry_times' => $this->botService->getRetryTimes(),
                'retry_delay' => $this->botService->getRetryDelayMs(),
                'queue_connection' => (string) config('queue.default', 'sync'),
                'groups' => $groups,
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * GET /api/admin/telegram/groups/status
     * Returns detailed configuration & recent delivery telemetry for all 3 Telegram destinations.
     */
    public function groupsStatus(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $groups = $this->routingService->getGroupsStatus();
        $hasLogsTable = Schema::hasTable('telegram_notification_logs');

        foreach ($groups as &$group) {
            $dest = $group['destination'];
            if ($hasLogsTable) {
                $lastLog = TelegramNotificationLog::where('destination', $dest)
                    ->latest('id')
                    ->first();

                $group['sent_count'] = TelegramNotificationLog::where('destination', $dest)
                    ->where('status', TelegramNotificationLog::STATUS_SENT)
                    ->count();
                $group['failed_count'] = TelegramNotificationLog::where('destination', $dest)
                    ->where('status', TelegramNotificationLog::STATUS_FAILED)
                    ->count();
                $group['last_delivery_status'] = $lastLog?->status;
                $group['last_delivery_at'] = $lastLog?->sent_at ?? $lastLog?->updated_at;
                $group['last_error'] = $lastLog && $lastLog->status === TelegramNotificationLog::STATUS_FAILED
                    ? $this->botService->sanitizeErrorMessage($lastLog->error_message)
                    : null;
            } else {
                $group['sent_count'] = 0;
                $group['failed_count'] = 0;
                $group['last_delivery_status'] = null;
                $group['last_delivery_at'] = null;
                $group['last_error'] = null;
            }
        }
        unset($group);

        return response()->json([
            'status' => 'success',
            'data' => [
                'enabled' => $this->botService->isEnabled(),
                'bot_username' => $this->botService->getBotUsername(),
                'groups' => $groups,
            ],
        ]);
    }

    /**
     * POST /api/admin/telegram/test
     * Sends diagnostic test messages to all configured groups or a selected single group.
     */
    public function test(TelegramTestRequest $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $requestedDest = $request->validated('destination');
        $destination = ($requestedDest === null || $requestedDest === 'all') ? null : $requestedDest;
        $triggeredBy = $request->user()?->name ?: 'PLANEC Administrator';

        $diagnostics = $this->orderNotifier->sendTestDiagnostics($destination, $triggeredBy);

        return response()->json([
            'status' => $diagnostics['ok'] ? 'success' : ($diagnostics['any_sent'] ? 'partial' : 'error'),
            'data' => $diagnostics,
        ], $diagnostics['ok'] || $diagnostics['any_sent'] ? 200 : 422);
    }

    /**
     * GET /api/admin/telegram/logs
     * Paginated notification history searchable by order_number and filterable by destination, status, and date.
     */
    public function logs(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        if (!Schema::hasTable('telegram_notification_logs')) {
            return response()->json([
                'status' => 'success',
                'data' => [],
                'meta' => [
                    'current_page' => 1,
                    'last_page' => 1,
                    'per_page' => 20,
                    'total' => 0,
                ],
            ]);
        }

        $search = trim((string) ($request->query('order_number') ?: $request->query('q', '')));
        $destination = strtolower(trim((string) $request->query('destination', '')));
        $status = strtolower(trim((string) $request->query('status', '')));
        $type = strtolower(trim((string) $request->query('notification_type', '')));
        $dateFrom = trim((string) $request->query('date_from', ''));
        $dateTo = trim((string) $request->query('date_to', ''));
        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        $query = TelegramNotificationLog::query()->latest('id');

        if ($search !== '') {
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $search) . '%';
            $query->where(function ($q) use ($like) {
                $q->where('order_number', 'like', $like)
                    ->orWhere('error_message', 'like', $like)
                    ->orWhere('telegram_message_id', 'like', $like);
            });
        }

        if (in_array($destination, TelegramRoutingService::ALL_DESTINATIONS, true)) {
            $query->where('destination', $destination);
        }

        if (in_array($status, [
            TelegramNotificationLog::STATUS_PENDING,
            TelegramNotificationLog::STATUS_SENT,
            TelegramNotificationLog::STATUS_FAILED,
        ], true)) {
            $query->where('status', $status);
        }

        if (in_array($type, [
            TelegramNotificationLog::TYPE_ORDER,
            TelegramNotificationLog::TYPE_QUOTATION,
            TelegramNotificationLog::TYPE_STATUS_UPDATE,
            TelegramNotificationLog::TYPE_TEST,
        ], true)) {
            $query->where('notification_type', $type);
        }

        if ($dateFrom !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateFrom)) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateTo)) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $paginated = $query->paginate($perPage);

        $items = collect($paginated->items())->map(fn (TelegramNotificationLog $log) => $this->serializeLog($log))->all();

        return response()->json([
            'status' => 'success',
            'data' => $items,
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * GET /api/admin/telegram/logs/{id}
     */
    public function showLog(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $log = TelegramNotificationLog::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $this->serializeLog($log, true),
        ]);
    }

    /**
     * POST /api/admin/telegram/logs/{id}/retry
     */
    public function retryLog(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $log = TelegramNotificationLog::findOrFail($id);
        $result = $this->orderNotifier->retryLog($log, true);

        return response()->json([
            'status' => ($result['ok'] ?? false) ? 'success' : 'error',
            'message' => ($result['ok'] ?? false)
                ? 'Telegram notification delivered successfully.'
                : ($result['error'] ?? 'Retry attempt failed.'),
            'data' => $this->serializeLog($result['log'], true),
        ], ($result['ok'] ?? false) ? 200 : 422);
    }

    private function serializeLog(TelegramNotificationLog $log, bool $includeFullMessage = false): array
    {
        $statusLabel = match ($log->status) {
            TelegramNotificationLog::STATUS_SENT => 'MESSAGE SENT',
            TelegramNotificationLog::STATUS_FAILED => 'MESSAGE FAILED',
            default => 'PENDING',
        };

        return [
            'id' => $log->id,
            'order_id' => $log->order_id,
            'quotation_id' => $log->quotation_id,
            'order_number' => $log->order_number,
            'notification_type' => $log->notification_type,
            'destination' => $log->destination,
            'group_name' => $this->routingService->getGroupName($log->destination),
            'chat_id_masked' => $log->chat_id_masked,
            'status' => $log->status,
            'status_label' => $statusLabel,
            'telegram_message_id' => $log->telegram_message_id,
            'attempts' => $log->attempts,
            'error_message' => $this->botService->sanitizeErrorMessage($log->error_message) ?: null,
            'message_preview' => mb_substr(strip_tags((string) $log->message), 0, 220),
            'message' => $includeFullMessage ? $log->message : null,
            'sent_at' => $log->sent_at?->toIso8601String(),
            'created_at' => $log->created_at?->toIso8601String(),
            'updated_at' => $log->updated_at?->toIso8601String(),
        ];
    }
}
