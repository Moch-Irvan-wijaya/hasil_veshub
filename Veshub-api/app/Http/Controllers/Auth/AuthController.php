<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', strtolower($request->email))->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        // AB-02: akun Pending/Rejected tidak boleh login
        if ($user->status !== 'approved') {
            $pesan = $user->status === 'rejected'
                ? 'Pendaftaran akun ditolak admin. Hubungi pengurus VES.'
                : 'Akun Anda masih menunggu persetujuan admin.';

            return response()->json([
                'success' => false,
                'message' => $pesan,
                'status' => $user->status, // dibaca frontend (pending / rejected)
            ], 403);
        }

        $user->tokens()->delete();
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $user->status,
                ],
                'token' => $token,
            ],
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['success' => true, 'message' => 'Logout berhasil.'], 200);
    }

    public function profile(Request $request)
    {
        $user = $request->user()->load('memberProfile.division');

        return response()->json(['success' => true, 'data' => $user], 200);
    }
}