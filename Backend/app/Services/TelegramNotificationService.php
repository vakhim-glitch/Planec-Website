<?php

namespace App\Services;

use App\Models\Quotation;
use App\Services\Telegram\TelegramBotService;
use App\Services\Telegram\TelegramOrderNotifier;
use App\Services\Telegram\TelegramRoutingService;

/**
 * Backward-compatible facade preserving existing PLANEC callers (InquiryController, etc.)
 * while delegating all Telegram operations to the modular App\Services\Telegram\* services.
 */
class TelegramNotificationService
{
    public function __construct(
        private readonly TelegramBotService $botService,
        private readonly TelegramRoutingService $routingService,
        private readonly TelegramOrderNotifier $orderNotifier
    ) {
    }

    public function sendQuotationAlert(Quotation $quotation, ?string $actorName = null, bool $isResend = false): array
    {
        return $this->orderNotifier->notifyQuotation($quotation, $actorName, $isResend);
    }

    public function sendQuotationStatusUpdate(
        Quotation $quotation,
        ?string $previousStatus = null,
        ?string $actorName = null,
        ?string $note = null
    ): array {
        return $this->orderNotifier->notifyStatusUpdate($quotation, $previousStatus, $actorName, $note);
    }

    public function getStatus(): array
    {
        $internalChatId = $this->routingService->getChatId('internal');
        $validation = $this->routingService->validateChatId($internalChatId, 'internal');

        return [
            'enabled' => $this->botService->isEnabled(),
            'configured' => $this->botService->isEnabled() && $this->botService->hasBotToken() && $validation['valid'],
            'has_bot_token' => $this->botService->hasBotToken(),
            'has_chat_id' => $internalChatId !== '',
            'is_group_chat_id' => (bool) preg_match('/^-\d+$/', $internalChatId),
            'bot_username' => $this->botService->getBotUsername(),
            'destination_group' => $this->routingService->getGroupName('internal'),
            'chat_id_masked' => $this->routingService->maskChatId($internalChatId),
            'validation_error' => $validation['valid'] ? null : $validation['error'],
            'groups' => $this->routingService->getGroupsStatus(),
        ];
    }

    public function sendCustomMessage(string $htmlText): array
    {
        return $this->orderNotifier->sendInternalCustomMessage($htmlText);
    }
}
