<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class MemberMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user() || $request->user()->role !== 'member') {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Hanya anggota yang dapat mengakses endpoint ini.'
            ], 403);
        }

        if (strtolower($request->user()->status) !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda belum disetujui admin.'
            ], 403);
        }

        return $next($request);
    }
}
