<?php

use App\Http\Middleware\VerifyHmacSignatureMiddleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

test('hmac middleware blocks request when signature or timestamp is missing', function () {
    $middleware = new VerifyHmacSignatureMiddleware();

    $request = Request::create('/api/u/games/submit', 'POST', [], [], [], [], json_encode(['score' => 100]));
    $request->headers->set(VerifyHmacSignatureMiddleware::SIGNATURE_HEADER, 'invalid-signature');
    // Timestamp header missing

    $response = $middleware->handle($request, function () {
        return new Response('OK');
    });

    expect($response->getStatusCode())->toBe(401);
});

test('hmac middleware rejects request with expired timestamp', function () {
    $middleware = new VerifyHmacSignatureMiddleware();

    $expiredTimestamp = time() - 600; // 10 minutes ago
    $request = Request::create('/api/u/games/submit', 'POST', [], [], [], [], json_encode(['score' => 100]));
    $request->headers->set(VerifyHmacSignatureMiddleware::SIGNATURE_HEADER, 'some-sig');
    $request->headers->set(VerifyHmacSignatureMiddleware::TIMESTAMP_HEADER, (string) $expiredTimestamp);

    $response = $middleware->handle($request, function () {
        return new Response('OK');
    });

    expect($response->getStatusCode())->toBe(401);
});

test('hmac middleware accepts authentic valid signature', function () {
    $middleware = new VerifyHmacSignatureMiddleware();
    config(['app.key' => 'base64:TestSecretKey12345678901234567890123456789012=']);

    $timestamp = time();
    $method = 'POST';
    $path = 'api/u/games/submit';
    $payload = json_encode(['score' => 100]);

    $expectedSignature = hash_hmac(
        'sha256',
        $method . '|' . $path . '|' . $timestamp . '|' . $payload,
        config('app.key')
    );

    $request = Request::create("/{$path}", $method, [], [], [], [], $payload);
    $request->headers->set(VerifyHmacSignatureMiddleware::SIGNATURE_HEADER, $expectedSignature);
    $request->headers->set(VerifyHmacSignatureMiddleware::TIMESTAMP_HEADER, (string) $timestamp);

    $response = $middleware->handle($request, function () {
        return new Response('PASSED', 200);
    });

    expect($response->getStatusCode())->toBe(200)
        ->and($response->getContent())->toBe('PASSED');
});

