<?php

namespace App\Services\Telegram;

use App\Models\TelegramNotificationLog;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class TelegramRoutingService
{
    public const CUSTOMER_RESELLER = 'reseller';

    public const CUSTOMER_NUSER = 'nuser';

    public const CUSTOMER_UNKNOWN = 'unknown';

    public const ALL_DESTINATIONS = [
        TelegramNotificationLog::DESTINATION_INTERNAL,
        TelegramNotificationLog::DESTINATION_RESELLER,
        TelegramNotificationLog::DESTINATION_NUSER,
    ];

    /**
     * Determine the customer's verified account type strictly from the database User model.
     * NEVER trusts client-supplied customer type fields.
     */
    public function classifyCustomer(?User $user, ?int $fallbackUserId = null): string
    {
        $resolvedUser = $user;

        if ($resolvedUser === null && $fallbackUserId !== null && $fallbackUserId > 0) {
            $resolvedUser = User::find($fallbackUserId);
        }

        if ($resolvedUser === null) {
            Log::warning('PLANEC Telegram routing: guest or unverified customer account type — routing to Internal group only.');

            return self::CUSTOMER_UNKNOWN;
        }

        $role = strtolower(trim((string) ($resolvedUser->role ?? '')));
        if ((bool) ($resolvedUser->is_reseller ?? false) === true || $role === 'reseller') {
            return self::CUSTOMER_RESELLER;
        }

        if (in_array($role, ['customer', 'nuser', 'n-user', 'admin', 'sales', 'accountant'], true)) {
            return self::CUSTOMER_NUSER;
        }

        Log::warning('PLANEC Telegram routing: unrecognized user role — routing to Internal group only.', [
            'user_id' => $resolvedUser->id,
            'role' => $role,
        ]);

        return self::CUSTOMER_UNKNOWN;
    }

    /**
     * Resolve Telegram destination keys for a given verified customer type.
     *
     * Routing Matrix:
     * - Reseller -> ['internal', 'reseller']
     * - N-user   -> ['internal', 'nuser']
     * - Unknown  -> ['internal']
     *
     * @return array<int, string>
     */
    public function resolveDestinations(string $customerType): array
    {
        $normalized = strtolower(trim($customerType));

        if (in_array($normalized, ['reseller', 're-seller', 'resller'], true)) {
            return [
                TelegramNotificationLog::DESTINATION_INTERNAL,
                TelegramNotificationLog::DESTINATION_RESELLER,
            ];
        }

        if (in_array($normalized, ['nuser', 'n-user', 'customer', 'end-user', 'end_user'], true)) {
            return [
                TelegramNotificationLog::DESTINATION_INTERNAL,
                TelegramNotificationLog::DESTINATION_NUSER,
            ];
        }

        return [
            TelegramNotificationLog::DESTINATION_INTERNAL,
        ];
    }

    public function getChatId(string $destination): string
    {
        $key = strtolower(trim($destination));
        $configured = config("services.telegram.groups.{$key}");

        if (($configured === null || trim((string) $configured) === '') && $key === TelegramNotificationLog::DESTINATION_INTERNAL) {
            $configured = config('services.telegram.chat_id');
        }

        return trim((string) ($configured ?? ''));
    }

    /**
     * Best-effort auto-discovery of a group's numeric chat ID from getUpdates.
     * Works when the bot is already in the target group and the group name matches.
     */
    public function discoverChatIdFromUpdates(string $destination, array $updates): string
    {
        $targetName = strtolower(trim($this->getGroupName($destination)));
        if ($targetName === '' || empty($updates)) {
            return '';
        }

        $matched = '';
        foreach ($updates as $update) {
            if (! is_array($update)) {
                continue;
            }
            foreach (['message', 'my_chat_member', 'channel_post', 'edited_message'] as $key) {
                $chat = $update[$key]['chat'] ?? null;
                if (! is_array($chat)) {
                    continue;
                }
                $type = strtolower((string) ($chat['type'] ?? ''));
                if (! in_array($type, ['group', 'supergroup'], true)) {
                    continue;
                }
                $title = strtolower(trim((string) ($chat['title'] ?? '')));
                $id = trim((string) ($chat['id'] ?? ''));
                if ($id !== '' && $title !== '' && $title === $targetName && preg_match('/^-\d+$/', $id)) {
                    $matched = $id; // keep latest match
                }
            }
        }

        return $matched;
    }

    public function getGroupName(string $destination): string
    {
        $key = strtolower(trim($destination));
        $defaults = [
            TelegramNotificationLog::DESTINATION_INTERNAL => 'PLANEC | Internal Sales & Orders',
            TelegramNotificationLog::DESTINATION_RESELLER => 'PLANEC Reseller Group',
            TelegramNotificationLog::DESTINATION_NUSER => 'PLANEC End User Group',
        ];

        $name = trim((string) config("services.telegram.group_names.{$key}", $defaults[$key] ?? ucfirst($key)));

        return $name !== '' ? $name : ($defaults[$key] ?? ucfirst($key));
    }

    public function getEnvVariableName(string $destination): string
    {
        return match (strtolower(trim($destination))) {
            TelegramNotificationLog::DESTINATION_INTERNAL => 'TELEGRAM_INTERNAL_GROUP_ID',
            TelegramNotificationLog::DESTINATION_RESELLER => 'TELEGRAM_RESELLER_GROUP_ID',
            TelegramNotificationLog::DESTINATION_NUSER => 'TELEGRAM_NUSER_GROUP_ID',
            default => 'TELEGRAM_GROUP_ID',
        };
    }

    public function maskChatId(?string $chatId): string
    {
        $clean = trim((string) ($chatId ?? ''));
        if ($clean === '') {
            return '';
        }
        if (strlen($clean) <= 4) {
            return $clean;
        }

        return str_repeat('*', strlen($clean) - 4).substr($clean, -4);
    }

    /**
     * Validate that a destination chat ID is a properly formatted negative numeric Telegram group ID.
     */
    public function validateChatId(?string $chatId, string $destination): array
    {
        $clean = trim((string) ($chatId ?? ''));
        $envVar = $this->getEnvVariableName($destination);
        $groupName = $this->getGroupName($destination);

        if ($clean === '') {
            return [
                'valid' => false,
                'error' => "{$envVar} is not configured in Backend/.env for {$groupName}.",
            ];
        }

        if (str_contains($clean, 't.me/') || str_starts_with($clean, 'http://') || str_starts_with($clean, 'https://')) {
            return [
                'valid' => false,
                'error' => "{$envVar} cannot be a t.me invite URL. Use the numeric group chat ID (negative integer, e.g. -100xxxxxxxxxx).",
            ];
        }

        if (str_starts_with($clean, '@')) {
            return [
                'valid' => false,
                'error' => "{$envVar} cannot be a @username. Use the numeric group chat ID (negative integer).",
            ];
        }

        if (! preg_match('/^-\d+$/', $clean)) {
            return [
                'valid' => false,
                'error' => "{$envVar} must be a negative numeric group/supergroup chat ID (positive IDs target private user chats and are blocked).",
            ];
        }

        return [
            'valid' => true,
            'error' => null,
        ];
    }

    /**
     * Return full validated destination descriptors for a given customer type.
     *
     * @return array<int, array<string, mixed>>
     */
    public function resolveDestinationTargets(string $customerType): array
    {
        $destinations = $this->resolveDestinations($customerType);
        $targets = [];

        foreach ($destinations as $destination) {
            $chatId = $this->getChatId($destination);
            $validation = $this->validateChatId($chatId, $destination);

            $targets[] = [
                'destination' => $destination,
                'group_name' => $this->getGroupName($destination),
                'env_var' => $this->getEnvVariableName($destination),
                'chat_id' => $chatId,
                'chat_id_masked' => $this->maskChatId($chatId),
                'valid' => $validation['valid'],
                'validation_error' => $validation['error'],
            ];
        }

        return $targets;
    }

    /**
     * Resolve a target, attempting live getUpdates discovery when chat ID is missing/invalid.
     */
    public function resolveDestinationTargetWithDiscovery(string $destination, TelegramBotService $botService): array
    {
        $chatId = $this->getChatId($destination);
        $validation = $this->validateChatId($chatId, $destination);

        if (! $validation['valid'] && $botService->isEnabled() && $botService->hasBotToken()) {
            $updates = $botService->getUpdates(80);
            if (($updates['ok'] ?? false) === true) {
                $discovered = $this->discoverChatIdFromUpdates($destination, $updates['result'] ?? []);
                if ($discovered !== '') {
                    $chatId = $discovered;
                    $validation = $this->validateChatId($chatId, $destination);
                    if ($validation['valid']) {
                        $validation['discovered'] = true;
                    }
                }
            }
        }

        return [
            'destination' => $destination,
            'group_name' => $this->getGroupName($destination),
            'env_var' => $this->getEnvVariableName($destination),
            'chat_id' => $chatId,
            'chat_id_masked' => $this->maskChatId($chatId),
            'valid' => $validation['valid'],
            'validation_error' => $validation['error'],
            'discovered' => (bool) ($validation['discovered'] ?? false),
        ];
    }

    /**
     * Return configuration status for all three Telegram groups without exposing secrets.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getGroupsStatus(): array
    {
        $statuses = [];

        foreach (self::ALL_DESTINATIONS as $destination) {
            $chatId = $this->getChatId($destination);
            $validation = $this->validateChatId($chatId, $destination);

            $statuses[] = [
                'destination' => $destination,
                'group_name' => $this->getGroupName($destination),
                'env_var' => $this->getEnvVariableName($destination),
                'configured' => $validation['valid'],
                'mandatory' => $destination === TelegramNotificationLog::DESTINATION_INTERNAL,
                'chat_id_masked' => $this->maskChatId($chatId),
                'status' => $validation['valid'] ? 'CONFIGURED' : ($chatId === '' ? 'NOT CONFIGURED' : 'CONFIGURATION ERROR'),
                'validation_error' => $validation['error'],
                'routing_rule' => match ($destination) {
                    TelegramNotificationLog::DESTINATION_INTERNAL => 'Mandatory — receives EVERY new order and quotation',
                    TelegramNotificationLog::DESTINATION_RESELLER => 'Receives authenticated Reseller orders & quotations only',
                    TelegramNotificationLog::DESTINATION_NUSER => 'Receives End User orders & quotations only',
                    default => '',
                },
            ];
        }

        return $statuses;
    }
}
