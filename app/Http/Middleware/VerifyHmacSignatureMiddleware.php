<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyHmacSignatureMiddleware
{
    /**
     * Header containing client signature.
     */
    public const SIGNATURE_HEADER = 'X-Signature';

    /**
     * Header containing client timestamp.
     */
    public const TIMESTAMP_HEADER = 'X-Timestamp';

    /**
     * Maximum allowed clock drift in seconds (5 minutes).
     */
    public const MAX_DRIFT_SECONDS = 300;

    public function handle(Request $request, Closure $next): Response
    {
        // Bypass in local development if header is omitted and debug is enabled
        if (config('app.debug') && !$request->hasHeader(self::SIGNATURE_HEADER)) {
            return $next($request);
        }

        $signature = $request->header(self::SIGNATURE_HEADER);
        $timestamp = (int) $request->header(self::TIMESTAMP_HEADER);

        if (empty($signature) || empty($timestamp)) {
            return response()->json([
                'message' => 'Missing HMAC signature or timestamp headers.',
                'status' => 401,
            ], 401);
        }

        // Validate timestamp to prevent replay attacks
        $currentEpoch = time();
        if (abs($currentEpoch - $timestamp) > self::MAX_DRIFT_SECONDS) {
            return response()->json([
                'message' => 'Request signature expired or timestamp invalid.',
                'status' => 401,
            ], 401);
        }

        // Calculate expected HMAC
        $secret = config('app.key');
        $payload = $request->getContent();
        $expectedSignature = hash_hmac('sha256', $request->method() . '|' . $request->path() . '|' . $timestamp . '|' . $payload, $secret);

        if (!hash_equals($expectedSignature, $signature)) {
            return response()->json([
                'message' => 'Invalid HMAC request signature.',
                'status' => 403,
            ], 403);
        }

        return $next($request);
    }
}

