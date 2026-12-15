<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => \App\Http\Middleware\CheckRole::class,
            'admin' => \App\Http\Middleware\AdminMiddleware::class,
            'member' => \App\Http\Middleware\MemberMiddleware::class,
        ]);

        // Jangan redirect ke route 'login' (API murni, selalu JSON)
        $middleware->redirectGuestsTo(fn () => null);
        $middleware->redirectUsersTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthenticated. Silakan login terlebih dahulu.',
                ], 401);
            }
        });

        $exceptions->respond(function ($response, Throwable $exception, Request $request) {
            if (! ($request->is('api/*') || $request->expectsJson())) {
                return $response;
            }

            $status = $response->getStatusCode();
            $payload = ['success' => false, 'message' => $exception->getMessage() ?: 'Terjadi kesalahan.'];

            if ($exception instanceof ValidationException) {
                $payload['message'] = collect($exception->errors())->flatten()->first() ?? $payload['message'];
                $payload['errors'] = $exception->errors();
            } elseif ($exception instanceof NotFoundHttpException) {
                $payload['message'] = 'Data tidak ditemukan.';
            } elseif ($status === 429) {
                $payload['message'] = 'Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi.';
            } elseif ($status >= 500 && ! config('app.debug')) {
                $payload['message'] = 'Terjadi kesalahan pada server.';
            }

            return response()->json($payload, $status);
        });
    })
    ->create();