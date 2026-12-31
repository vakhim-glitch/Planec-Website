<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class UploadSafety
{
    /**
     * Resolve a safe file extension from server-detected MIME type instead of client-supplied filename.
     *
     * @param  array<int, string>  $allowed
     */
    public static function safeExtension(UploadedFile $file, array $allowed, string $fallback = 'bin'): string
    {
        $detected = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: ''));
        if ($detected === 'jpeg') {
            $detected = 'jpg';
        }
        if ($detected === 'xml' && strtolower((string) $file->getClientOriginalExtension()) === 'svg') {
            $detected = 'svg';
        }

        return in_array($detected, $allowed, true) ? $detected : $fallback;
    }

    /**
     * Reject SVG files containing scripts, event handlers, embedded objects, or external entity definitions.
     */
    public static function assertSafeSvgIfApplicable(UploadedFile $file, string $field = 'file'): void
    {
        $mime = strtolower((string) ($file->getMimeType() ?: ''));
        $ext = strtolower((string) ($file->extension() ?: $file->getClientOriginalExtension()));

        if ($ext !== 'svg' && ! str_contains($mime, 'svg')) {
            return;
        }

        $raw = @file_get_contents($file->getRealPath());
        if ($raw === false || trim($raw) === '') {
            throw ValidationException::withMessages([
                $field => ['Uploaded SVG file is empty or unreadable.'],
            ]);
        }

        $forbiddenPatterns = [
            '/<\s*script\b/i',
            '/\bon[a-z]+\s*=/i',
            '/javascript\s*:/i',
            '/vbscript\s*:/i',
            '/<\s*foreignObject\b/i',
            '/<\s*(iframe|object|embed|applet|meta|link)\b/i',
            '/<!\s*(ENTITY|DOCTYPE)\b/i',
            '/\b(?:xlink:)?href\s*=\s*["\']\s*(?:javascript:|data:text\/html)/i',
        ];

        foreach ($forbiddenPatterns as $pattern) {
            if (preg_match($pattern, $raw)) {
                throw ValidationException::withMessages([
                    $field => ['SVG files containing scripts, event handlers, or active content are not allowed.'],
                ]);
            }
        }
    }

    /**
     * Delete a file on the public disk only if it stays strictly inside the expected directory prefix.
     */
    public static function deleteConfinedPublicFile(?string $publicUrl, string $allowedPrefix): void
    {
        if (! $publicUrl || str_starts_with($publicUrl, 'http://') || str_starts_with($publicUrl, 'https://')) {
            return;
        }

        $relative = str_replace('\\', '/', $publicUrl);
        if (str_starts_with($relative, '/storage/')) {
            $relative = substr($relative, strlen('/storage/'));
        }
        $relative = ltrim($relative, '/');

        $prefix = trim(str_replace('\\', '/', $allowedPrefix), '/') . '/';
        if (
            ! str_starts_with($relative, $prefix) ||
            str_contains($relative, '..') ||
            str_contains($relative, "\0")
        ) {
            return;
        }

        if (Storage::disk('public')->exists($relative)) {
            Storage::disk('public')->delete($relative);
        }
    }
}
