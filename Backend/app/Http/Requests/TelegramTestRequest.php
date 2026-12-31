<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TelegramTestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return strtolower((string) ($this->user()?->role ?? '')) === 'admin';
    }

    public function rules(): array
    {
        return [
            'destination' => ['nullable', 'string', 'in:all,internal,reseller,nuser'],
        ];
    }

    public function messages(): array
    {
        return [
            'destination.in' => 'Destination must be one of: all, internal, reseller, or nuser.',
        ];
    }
}
