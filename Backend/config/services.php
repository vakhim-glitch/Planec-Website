<?php

$telegramBotToken = trim((string) env('TELEGRAM_BOT_TOKEN', ''));
$telegramEnabledRaw = env('TELEGRAM_ENABLED');
$telegramEnabled = ($telegramEnabledRaw === null || $telegramEnabledRaw === '')
    ? ($telegramBotToken !== '')
    : filter_var($telegramEnabledRaw, FILTER_VALIDATE_BOOLEAN);
$telegramInternalChatId = trim((string) (env('TELEGRAM_INTERNAL_GROUP_ID') ?: env('TELEGRAM_CHAT_ID', '')));

return [
    'telegram' => [
        'enabled' => $telegramEnabled,
        'bot_token' => $telegramBotToken,
        'bot_username' => ltrim((string) env('TELEGRAM_BOT_USERNAME', 'PLANEC_Cambodia_Bot'), '@'),

        'groups' => [
            'internal' => $telegramInternalChatId,
            'reseller' => trim((string) env('TELEGRAM_RESELLER_GROUP_ID', '')),
            'nuser' => trim((string) env('TELEGRAM_NUSER_GROUP_ID', '')),
        ],

        'group_names' => [
            'internal' => env('TELEGRAM_GROUP_NAME', 'PLANEC | Internal Sales & Orders'),
            'reseller' => 'PLANEC Reseller Group',
            'nuser' => 'PLANEC End User Group',
        ],

        'timeout' => (int) env('TELEGRAM_TIMEOUT', 15),
        'retry_times' => (int) env('TELEGRAM_RETRY_TIMES', 3),
        'retry_delay' => (int) env('TELEGRAM_RETRY_DELAY', 1000),

        // Backward-compatible keys for legacy callers
        'chat_id' => $telegramInternalChatId,
        'group_name' => env('TELEGRAM_GROUP_NAME', 'PLANEC | Internal Sales & Orders'),
        'internal_group_url' => env('TELEGRAM_INTERNAL_GROUP_URL', 'https://t.me/+kfp5NJ6pR-QwMTI1'),
    ],
];
