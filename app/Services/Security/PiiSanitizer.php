<?php

namespace App\Services\Security;

class PiiSanitizer
{
    /**
     * Sensitive keys that should be masked.
     */
    protected static array $sensitiveKeys = [
        'password',
        'password_confirmation',
        'current_password',
        'token',
        'access_token',
        'refresh_token',
        'secret',
        'api_key',
        'authorization',
        'cookie',
        'credit_card',
        'card_number',
        'cvv',
        'cvc',
        'pin',
        'national_id',
        'ssn',
    ];

    /**
     * Recursively mask sensitive values in an array or object.
     *
     * @param mixed $data
     * @return mixed
     */
    public static function sanitize(mixed $data): mixed
    {
        if (is_array($data)) {
            $sanitized = [];
            foreach ($data as $key => $value) {
                if (is_string($key) && self::isSensitiveKey($key)) {
                    $sanitized[$key] = '***REDACTED***';
                } elseif (is_array($value) || is_object($value)) {
                    $sanitized[$key] = self::sanitize($value);
                } elseif (is_string($value) && self::containsTokenOrSecret($value)) {
                    $sanitized[$key] = self::maskToken($value);
                } else {
                    $sanitized[$key] = $value;
                }
            }
            return $sanitized;
        }

        if (is_object($data)) {
            $array = json_decode(json_encode($data), true);
            return self::sanitize($array);
        }

        if (is_string($data) && self::containsTokenOrSecret($data)) {
            return self::maskToken($data);
        }

        return $data;
    }

    /**
     * Check if a key name matches any known sensitive names.
     */
    protected static function isSensitiveKey(string $key): bool
    {
        $normalized = strtolower(str_replace(['-', '_', ' '], '', $key));
        foreach (self::$sensitiveKeys as $sensitive) {
            $normSensitive = strtolower(str_replace(['-', '_', ' '], '', $sensitive));
            if (str_contains($normalized, $normSensitive)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Detect tokens like Bearer eyJ... or basic authorization headers.
     */
    protected static function containsTokenOrSecret(string $value): bool
    {
        return preg_match('/Bearer\s+[A-Za-z0-9\-_~+\/=]+/i', $value) ||
               preg_match('/^[A-Za-z0-9\-_=]+\.[A-Za-z0-9\-_=]+\.?[A-Za-z0-9\-_+\/=]*$/', $value); // JWT pattern
    }

    /**
     * Mask token keeping first and last few characters.
     */
    protected static function maskToken(string $token): string
    {
        if (str_starts_with(strtolower($token), 'bearer ')) {
            return 'Bearer ***REDACTED***';
        }
        $len = strlen($token);
        if ($len <= 8) {
            return '***REDACTED***';
        }
        return substr($token, 0, 4) . '...' . substr($token, -4);
    }
}

