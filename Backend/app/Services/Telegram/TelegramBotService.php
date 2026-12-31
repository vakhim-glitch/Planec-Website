<?php

namespace App\Services\Telegram;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramBotService
{
    public const MAX_MESSAGE_LENGTH = 4096;
    public const MAX_CAPTION_LENGTH = 1024;
    public const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
    private const API_BASE = 'https://api.telegram.org';

    public function isEnabled(): bool
    {
        return (bool) config('services.telegram.enabled', false);
    }

    public function hasBotToken(): bool
    {
        return $this->getBotToken() !== '';
    }

    public function getBotUsername(): string
    {
        $raw = trim((string) config('services.telegram.bot_username', 'PLANEC_Cambodia_Bot'));
        $clean = ltrim($raw, '@');

        return '@' . ($clean !== '' ? $clean : 'PLANEC_Cambodia_Bot');
    }

    public function getTimeout(): int
    {
        $timeout = (int) config('services.telegram.timeout', 15);

        return max(3, min(60, $timeout));
    }

    public function getRetryTimes(): int
    {
        $times = (int) config('services.telegram.retry_times', 3);

        return max(1, min(5, $times));
    }

    public function getRetryDelayMs(): int
    {
        $delay = (int) config('services.telegram.retry_delay', 1000);

        return max(250, min(10000, $delay));
    }

    /**
     * Never expose bot tokens in error messages, logs, or API responses.
     */
    public function sanitizeErrorMessage(?string $message): string
    {
        $clean = trim((string) $message);
        if ($clean === '') {
            return '';
        }

        $token = $this->getBotToken();
        if ($token !== '') {
            $clean = str_replace($token, '[REDACTED_BOT_TOKEN]', $clean);
        }

        // Redact any Telegram bot token URL pattern (bot123456:ABC-DEF...)
        $clean = (string) preg_replace(
            '/bot\d+:[A-Za-z0-9_-]+/i',
            'bot[REDACTED_BOT_TOKEN]',
            $clean
        );

        return mb_substr($clean, 0, 1000);
    }

    /**
     * Fetch recent updates (used for auto-discovering group chat IDs).
     */
    public function getUpdates(int $limit = 50): array
    {
        $token = $this->getBotToken();
        if ($token === '') {
            return ['ok' => false, 'error' => 'TELEGRAM_BOT_TOKEN is missing.', 'result' => []];
        }

        try {
            $response = Http::timeout(min($this->getTimeout(), 8))
                ->acceptJson()
                ->get($this->buildEndpoint($token, 'getUpdates'), [
                    'limit' => max(1, min(100, $limit)),
                ]);

            if ($response->successful() && $response->json('ok') === true) {
                return [
                    'ok' => true,
                    'result' => is_array($response->json('result')) ? $response->json('result') : [],
                    'error' => null,
                ];
            }

            $classified = $this->classifyApiFailure($response);
            return ['ok' => false, 'error' => $classified['error'], 'error_code' => $classified['error_code'], 'result' => []];
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => $this->sanitizeErrorMessage($e->getMessage()), 'result' => []];
        }
    }

    /**
     * Verify bot credentials using Telegram Bot API getMe endpoint.
     */
    public function getMe(): array
    {
        if (!$this->isEnabled()) {
            return [
                'ok' => false,
                'status' => 'DISCONNECTED',
                'error_code' => null,
                'error' => 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).',
                'bot' => null,
            ];
        }

        $token = $this->getBotToken();
        if ($token === '') {
            return [
                'ok' => false,
                'status' => 'CONFIGURATION ERROR',
                'error_code' => 401,
                'error' => 'TELEGRAM_BOT_TOKEN is missing in Backend/.env.',
                'bot' => null,
            ];
        }

        try {
            $response = Http::timeout($this->getTimeout())
                ->acceptJson()
                ->get($this->buildEndpoint($token, 'getMe'));

            if ($response->successful() && $response->json('ok') === true) {
                $bot = $response->json('result') ?? [];

                return [
                    'ok' => true,
                    'status' => 'CONNECTED',
                    'error_code' => null,
                    'error' => null,
                    'bot' => [
                        'id' => $bot['id'] ?? null,
                        'first_name' => $bot['first_name'] ?? 'PLANEC_Bot',
                        'username' => isset($bot['username']) ? '@' . ltrim((string) $bot['username'], '@') : $this->getBotUsername(),
                        'can_join_groups' => $bot['can_join_groups'] ?? null,
                        'can_read_all_group_messages' => $bot['can_read_all_group_messages'] ?? null,
                    ],
                ];
            }

            $classified = $this->classifyApiFailure($response);

            return [
                'ok' => false,
                'status' => $classified['error_code'] === 401 ? 'CONFIGURATION ERROR' : 'DISCONNECTED',
                'error_code' => $classified['error_code'],
                'error' => $classified['error'],
                'bot' => null,
            ];
        } catch (ConnectionException $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::warning('PLANEC Telegram getMe connection timeout', ['error' => $safeErr]);

            return [
                'ok' => false,
                'status' => 'DISCONNECTED',
                'error_code' => 408,
                'error' => 'Connection to Telegram Bot API timed out: ' . $safeErr,
                'bot' => null,
            ];
        } catch (\Throwable $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC Telegram getMe unexpected error', ['error' => $safeErr]);

            return [
                'ok' => false,
                'status' => 'DISCONNECTED',
                'error_code' => 500,
                'error' => $safeErr !== '' ? $safeErr : 'Unexpected Telegram API error.',
                'bot' => null,
            ];
        }
    }

    /**
     * Send an HTML-formatted message to a validated Telegram group chat ID.
     * Automatically splits messages exceeding Telegram's 4096-character limit
     * and handles supergroup migration responses.
     */
    public function sendMessage(string $chatId, string $htmlText, array $options = []): array
    {
        if (!$this->isEnabled()) {
            return [
                'ok' => false,
                'sent' => false,
                'retryable' => false,
                'retry_after' => null,
                'error_code' => null,
                'error' => 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).',
                'message_id' => null,
                'chat_id' => $chatId,
            ];
        }

        $token = $this->getBotToken();
        if ($token === '') {
            return [
                'ok' => false,
                'sent' => false,
                'retryable' => false,
                'retry_after' => null,
                'error_code' => 401,
                'error' => 'TELEGRAM_BOT_TOKEN is missing in Backend/.env.',
                'message_id' => null,
                'chat_id' => $chatId,
            ];
        }

        $cleanChatId = trim($chatId);
        if (!preg_match('/^-\d+$/', $cleanChatId)) {
            return [
                'ok' => false,
                'sent' => false,
                'retryable' => false,
                'retry_after' => null,
                'error_code' => 400,
                'error' => 'Invalid Telegram group chat ID. Must be a negative numeric group/supergroup ID.',
                'message_id' => null,
                'chat_id' => $cleanChatId,
            ];
        }

        $chunks = $this->splitMessage($htmlText);
        $disablePreview = (bool) ($options['disable_web_page_preview'] ?? true);
        $parseMode = (string) ($options['parse_mode'] ?? 'HTML');

        $lastMessageId = null;
        $effectiveChatId = $cleanChatId;
        $migratedChatId = null;

        foreach ($chunks as $index => $chunk) {
            $result = $this->postSingleMessage($token, $effectiveChatId, $chunk, $parseMode, $disablePreview);

            if (!empty($result['migrated_to_chat_id'])) {
                $migratedChatId = $result['migrated_to_chat_id'];
                $effectiveChatId = $migratedChatId;
            }

            if (!$result['ok']) {
                $result['chunk_index'] = $index;
                $result['total_chunks'] = count($chunks);

                return $result;
            }

            $lastMessageId = $result['message_id'];
        }

        return [
            'ok' => true,
            'sent' => true,
            'retryable' => false,
            'retry_after' => null,
            'error_code' => null,
            'error' => null,
            'message_id' => $lastMessageId,
            'chat_id' => $effectiveChatId,
            'migrated_to_chat_id' => $migratedChatId,
            'chunks_sent' => count($chunks),
        ];
    }

    /**
     * Send a photo (local file path or public URL) with an optional HTML caption
     * via Telegram Bot API /sendPhoto, respecting the 1024-character caption limit.
     */
    public function sendPhoto(string $chatId, string $photoPathOrUrl, string $captionHtml = ''): array
    {
        $failure = fn (?int $code, string $error, bool $retryable = false, ?int $retryAfter = null): array => [
            'ok' => false,
            'sent' => false,
            'retryable' => $retryable,
            'retry_after' => $retryAfter,
            'error_code' => $code,
            'error' => $error,
            'message_id' => null,
            'chat_id' => $chatId,
        ];

        if (!$this->isEnabled()) {
            return $failure(null, 'Telegram notifications are disabled (TELEGRAM_ENABLED=false).');
        }

        $token = $this->getBotToken();
        if ($token === '') {
            return $failure(401, 'TELEGRAM_BOT_TOKEN is missing in Backend/.env.');
        }

        $cleanChatId = trim($chatId);
        if (!preg_match('/^-\d+$/', $cleanChatId)) {
            return $failure(400, 'Invalid Telegram group chat ID. Must be a negative numeric group/supergroup ID.');
        }

        $photo = trim($photoPathOrUrl);
        if ($photo === '') {
            return $failure(400, 'Photo path or URL is empty.');
        }

        $caption = trim($captionHtml);
        if (mb_strlen($caption, 'UTF-8') > self::MAX_CAPTION_LENGTH) {
            $caption = $this->truncateHtmlCaption($caption, self::MAX_CAPTION_LENGTH);
        }

        $payload = [
            'chat_id' => $cleanChatId,
            'caption' => $caption,
            'parse_mode' => 'HTML',
            'disable_web_page_preview' => true,
        ];

        $endpoint = $this->buildEndpoint($token, 'sendPhoto');
        $isLocalFile = $this->isSendableLocalPhoto($photo);

        if (!$isLocalFile && !preg_match('/^https?:\/\/[^\s]+$/i', $photo)) {
            return $failure(400, 'Invalid or missing product image file/URL.');
        }

        try {
            $request = Http::timeout($this->getTimeout())->acceptJson();

            if ($isLocalFile) {
                $contents = @file_get_contents($photo);
                if ($contents === false) {
                    return $failure(400, 'Unable to read local product image for upload.');
                }
                $response = $request->attach('photo', $contents, basename($photo))->post($endpoint, $payload);
            } else {
                $payload['photo'] = $photo;
                $response = $request->post($endpoint, $payload);
            }

            if ($response->successful() && $response->json('ok') === true) {
                return [
                    'ok' => true,
                    'sent' => true,
                    'retryable' => false,
                    'retry_after' => null,
                    'error_code' => null,
                    'error' => null,
                    'message_id' => (string) ($response->json('result.message_id') ?? ''),
                    'chat_id' => $cleanChatId,
                    'photo_source' => $isLocalFile ? 'upload' : 'url',
                ];
            }

            $classified = $this->classifyApiFailure($response);
            Log::warning('PLANEC Telegram sendPhoto failed', [
                'http_status' => $response->status(),
                'error_code' => $classified['error_code'],
                'error' => $classified['error'],
            ]);

            return $failure(
                $classified['error_code'],
                $classified['error'],
                $classified['retryable'],
                $classified['retry_after']
            );
        } catch (ConnectionException $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::warning('PLANEC Telegram sendPhoto connection timeout', ['error' => $safeErr]);

            return $failure(408, 'Telegram API connection error or timeout: ' . $safeErr, true);
        } catch (\Throwable $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC Telegram sendPhoto unexpected error', ['error' => $safeErr]);

            return $failure(500, $safeErr !== '' ? $safeErr : 'Unexpected Telegram photo upload error.', true);
        }
    }

    /**
     * Send product photo(s) with an HTML order caption and full order details.
     * If the full message exceeds Telegram's 1024-character caption limit, a short
     * summary caption is attached to the photo and the full details follow via sendMessage.
     * Always falls back to sendMessage if photo delivery fails so the order is never lost.
     */
    public function sendPhotoWithDetails(
        string $chatId,
        string $fullHtmlMessage,
        array $photoPaths = [],
        string $shortCaption = ''
    ): array {
        $cleanPhotos = array_values(array_unique(array_filter(
            array_map(fn ($p) => trim((string) $p), $photoPaths),
            fn ($p) => $p !== ''
        )));
        $cleanPhotos = array_slice($cleanPhotos, 0, 3);

        if (empty($cleanPhotos)) {
            return $this->sendMessage($chatId, $fullHtmlMessage);
        }

        $fullTooLong = mb_strlen(trim($fullHtmlMessage), 'UTF-8') > self::MAX_CAPTION_LENGTH;
        $caption = $fullTooLong ? trim($shortCaption) : trim($fullHtmlMessage);
        if ($caption === '') {
            $caption = $this->truncateHtmlCaption(strip_tags($fullHtmlMessage), self::MAX_CAPTION_LENGTH);
        }

        $first = $this->sendPhoto($chatId, $cleanPhotos[0], $caption);
        if (!($first['ok'] ?? false)) {
            $fallback = $this->sendMessage($chatId, $fullHtmlMessage);
            $fallback['photo_error'] = $first['error'] ?? null;
            return $fallback;
        }

        foreach (array_slice($cleanPhotos, 1) as $extraPhoto) {
            $this->sendPhoto($chatId, $extraPhoto, '');
        }

        if ($fullTooLong) {
            $details = $this->sendMessage($chatId, $fullHtmlMessage);
            if (!($details['ok'] ?? false)) {
                return $details;
            }
            $first['message_id'] = $details['message_id'] ?? $first['message_id'];
            $first['details_message_id'] = $details['message_id'] ?? null;
        }

        return $first;
    }

    private function truncateHtmlCaption(string $html, int $limit): string
    {
        if (mb_strlen($html, 'UTF-8') <= $limit) {
            return $html;
        }

        $plain = trim(strip_tags($html));
        if (mb_strlen($plain, 'UTF-8') <= $limit) {
            return htmlspecialchars($plain, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        }

        return mb_substr($plain, 0, max(1, $limit - 1), 'UTF-8') . '…';
    }

    private function isSendableLocalPhoto(string $path): bool
    {
        if (!is_file($path) || !is_readable($path)) {
            return false;
        }

        $size = @filesize($path);
        if ($size === false || $size <= 0 || $size > self::MAX_PHOTO_BYTES) {
            return false;
        }

        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        return in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true);
    }

    /**
     * Split long messages safely without breaking Telegram's 4096-character limit.
     *
     * @return array<int, string>
     */
    public function splitMessage(string $text, int $maxLength = self::MAX_MESSAGE_LENGTH): array
    {
        $limit = max(500, min(self::MAX_MESSAGE_LENGTH, $maxLength));
        $trimmed = trim($text);
        if ($trimmed === '') {
            return [''];
        }

        if (mb_strlen($trimmed, 'UTF-8') <= $limit) {
            return [$trimmed];
        }

        $lines = preg_split('/\r\n|\r|\n/', $trimmed) ?: [$trimmed];
        $chunks = [];
        $current = '';

        foreach ($lines as $line) {
            if (mb_strlen($line, 'UTF-8') > $limit) {
                if ($current !== '') {
                    $chunks[] = $current;
                    $current = '';
                }
                $offset = 0;
                $lineLen = mb_strlen($line, 'UTF-8');
                while ($offset < $lineLen) {
                    $chunks[] = mb_substr($line, $offset, $limit, 'UTF-8');
                    $offset += $limit;
                }
                continue;
            }

            $candidate = $current === '' ? $line : $current . "\n" . $line;
            if (mb_strlen($candidate, 'UTF-8') > $limit) {
                if ($current !== '') {
                    $chunks[] = $current;
                }
                $current = $line;
            } else {
                $current = $candidate;
            }
        }

        if ($current !== '') {
            $chunks[] = $current;
        }

        return $chunks;
    }

    private function postSingleMessage(
        string $token,
        string $chatId,
        string $text,
        string $parseMode,
        bool $disablePreview
    ): array {
        $payload = [
            'chat_id' => $chatId,
            'text' => $text,
            'parse_mode' => $parseMode,
            'disable_web_page_preview' => $disablePreview,
        ];

        try {
            $response = Http::timeout($this->getTimeout())
                ->acceptJson()
                ->post($this->buildEndpoint($token, 'sendMessage'), $payload);

            if ($response->successful() && $response->json('ok') === true) {
                return [
                    'ok' => true,
                    'sent' => true,
                    'retryable' => false,
                    'retry_after' => null,
                    'error_code' => null,
                    'error' => null,
                    'message_id' => (string) ($response->json('result.message_id') ?? ''),
                    'chat_id' => $chatId,
                    'migrated_to_chat_id' => null,
                ];
            }

            // Automatically handle basic group -> supergroup migration
            $migratedChatId = $response->json('parameters.migrate_to_chat_id');
            if ($migratedChatId !== null && preg_match('/^-\d+$/', (string) $migratedChatId)) {
                $newChatId = (string) $migratedChatId;
                Log::warning('PLANEC Telegram group migrated to supergroup — update group ID in Backend/.env', [
                    'old_chat_suffix' => substr($chatId, -4),
                    'new_chat_suffix' => substr($newChatId, -4),
                ]);

                $payload['chat_id'] = $newChatId;
                $retryResponse = Http::timeout($this->getTimeout())
                    ->acceptJson()
                    ->post($this->buildEndpoint($token, 'sendMessage'), $payload);

                if ($retryResponse->successful() && $retryResponse->json('ok') === true) {
                    return [
                        'ok' => true,
                        'sent' => true,
                        'retryable' => false,
                        'retry_after' => null,
                        'error_code' => null,
                        'error' => null,
                        'message_id' => (string) ($retryResponse->json('result.message_id') ?? ''),
                        'chat_id' => $newChatId,
                        'migrated_to_chat_id' => $newChatId,
                    ];
                }

                $response = $retryResponse;
                $chatId = $newChatId;
            }

            $classified = $this->classifyApiFailure($response);

            Log::warning('PLANEC Telegram sendMessage failed', [
                'http_status' => $response->status(),
                'error_code' => $classified['error_code'],
                'retryable' => $classified['retryable'],
                'retry_after' => $classified['retry_after'],
                'chat_suffix' => substr($chatId, -4),
                'error' => $classified['error'],
            ]);

            return [
                'ok' => false,
                'sent' => false,
                'retryable' => $classified['retryable'],
                'retry_after' => $classified['retry_after'],
                'error_code' => $classified['error_code'],
                'error' => $classified['error'],
                'message_id' => null,
                'chat_id' => $chatId,
                'migrated_to_chat_id' => null,
            ];
        } catch (ConnectionException $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::warning('PLANEC Telegram connection timeout', [
                'chat_suffix' => substr($chatId, -4),
                'error' => $safeErr,
            ]);

            return [
                'ok' => false,
                'sent' => false,
                'retryable' => true,
                'retry_after' => null,
                'error_code' => 408,
                'error' => 'Telegram API connection error or timeout: ' . $safeErr,
                'message_id' => null,
                'chat_id' => $chatId,
                'migrated_to_chat_id' => null,
            ];
        } catch (\Throwable $e) {
            $safeErr = $this->sanitizeErrorMessage($e->getMessage());
            Log::error('PLANEC Telegram unexpected transport error', [
                'chat_suffix' => substr($chatId, -4),
                'error' => $safeErr,
            ]);

            return [
                'ok' => false,
                'sent' => false,
                'retryable' => true,
                'retry_after' => null,
                'error_code' => 500,
                'error' => $safeErr !== '' ? $safeErr : 'Unexpected Telegram API transport error.',
                'message_id' => null,
                'chat_id' => $chatId,
                'migrated_to_chat_id' => null,
            ];
        }
    }

    private function classifyApiFailure(Response $response): array
    {
        $errorCode = (int) ($response->json('error_code') ?? $response->status());
        $description = $this->sanitizeErrorMessage((string) ($response->json('description') ?? ''));
        $retryAfter = $response->json('parameters.retry_after');
        $retryAfterSeconds = is_numeric($retryAfter) ? max(1, (int) $retryAfter) : null;

        if ($errorCode === 429) {
            $hint = $retryAfterSeconds
                ? "Telegram rate limit exceeded (429). Retry after {$retryAfterSeconds}s."
                : 'Telegram rate limit exceeded (429).';

            return [
                'error_code' => 429,
                'retryable' => true,
                'retry_after' => $retryAfterSeconds ?? 5,
                'error' => $description !== '' ? "{$hint} ({$description})" : $hint,
            ];
        }

        if ($errorCode === 401) {
            return [
                'error_code' => 401,
                'retryable' => false,
                'retry_after' => null,
                'error' => 'Telegram Bot Token unauthorized (401). Verify TELEGRAM_BOT_TOKEN in Backend/.env.',
            ];
        }

        if ($errorCode === 403) {
            return [
                'error_code' => 403,
                'retryable' => false,
                'retry_after' => null,
                'error' => 'Telegram permission denied (403): ' . ($description !== '' ? $description : 'Bot is not a member or lacks send permissions in this group.'),
            ];
        }

        if ($errorCode === 400 || $errorCode === 404) {
            return [
                'error_code' => $errorCode,
                'retryable' => false,
                'retry_after' => null,
                'error' => "Telegram configuration/request error ({$errorCode}): " . ($description !== '' ? $description : 'Chat not found or invalid message format.'),
            ];
        }

        $isServerError = $errorCode >= 500 || $errorCode === 0;

        return [
            'error_code' => $errorCode,
            'retryable' => $isServerError,
            'retry_after' => null,
            'error' => $description !== ''
                ? "Telegram API error ({$errorCode}): {$description}"
                : "Telegram API returned HTTP {$response->status()}.",
        ];
    }

    private function getBotToken(): string
    {
        return trim((string) config('services.telegram.bot_token', ''));
    }

    private function buildEndpoint(string $token, string $method): string
    {
        return self::API_BASE . '/bot' . $token . '/' . $method;
    }
}
