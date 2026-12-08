<?php

namespace App\Exceptions;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class Handler extends ExceptionHandler
{
    public function render($request, Throwable $exception)
    {
        if ($exception instanceof ValidationException) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $exception->errors()
            ], 422);
        }

        if ($exception instanceof ModelNotFoundException) {
            return response()->json([
                'success' => false,
                'message' => 'Resource not found'
            ], 404);
        }

        if ($exception instanceof AuthenticationException) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized access'
                ], 401);
            }

            return redirect()->guest('/login');
        }

        if ($exception instanceof TokenMismatchException) {
            return response()->json([
                'success' => false,
                'message' => 'CSRF token mismatch.',
            ], 419);
        }


        if ($exception instanceof AuthorizationException) {
            return response()->json([
                'success' => false,
                'message' => 'This action is not authorized',
                'details' => [
                    'exception' => class_basename($exception),
                    'user' => auth()->check() ? [
                        'id' => auth()->id(),
                        'email' => auth()->user()->email,
                        'role' => auth()->user()->role,
                        'abilities' => auth()->user()->currentAccessToken()
                            ? auth()->user()->currentAccessToken()->abilities
                            : [],
                    ] : null,
                    'route' => $request->path(),
                    'method' => $request->method(),
                    'timestamp' => now()->toDateTimeString(),
                ],
            ], 403);
        }


        if ($exception instanceof HttpExceptionInterface) {
            return response()->json([
                'success' => false,
                'message' => $exception->getMessage() ?: 'HTTP Error'
            ], $exception->getStatusCode());
        }

        return response()->json([
            'success' => false,
            'message' => 'Something went wrong on the server',
            'error' => config('app.debug') ? $exception->getMessage() : 'Server Error'
        ], 500);
    }
}
