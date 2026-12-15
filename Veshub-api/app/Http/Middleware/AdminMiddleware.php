<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user() || $request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Hanya admin yang dapat mengakses endpoint ini.'
            ], 403);
        }

        // Admin yang dinonaktifkan langsung ditolak, walau token lamanya masih aktif
        if ($request->user()->status !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Akun admin ini sudah dinonaktifkan.'
            ], 403);
        }

        return $next($request);
    }
}
