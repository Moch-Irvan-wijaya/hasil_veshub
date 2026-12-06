<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * REGISTER — pendaftaran anggota baru.
     * Role otomatis "member", status "pending" (menunggu validasi admin).
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'email'       => 'required|email|max:100|unique:users,email',
            'password'    => 'required|string|min:6|confirmed',
            'nim'         => 'required|string|max:20|unique:member_profiles,nim',
            'phone'       => 'nullable|string|max:20',
            'division_id' => 'nullable|exists:divisions,id',
        ]);

        // Buat user dengan role member + status pending
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],   // otomatis di-hash via casts
            'role'     => 'member',
            'status'   => 'pending',
        ]);

        // Buat profil anggota
        $user->memberProfile()->create([
            'nim'         => $data['nim'],
            'phone'       => $data['phone'] ?? null,
            'division_id' => $data['division_id'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Registrasi berhasil. Akun menunggu validasi admin.',
            'data'    => $user->load('memberProfile'),
        ], 201);
    }

    /**
     * LOGIN — email + password → dapat token Sanctum.
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        // Cek kredensial
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
            ], 401);
        }

        // Member yang belum divalidasi admin tidak boleh login
        if ($user->role === 'member' && $user->status !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Akun belum divalidasi admin. Status: ' . $user->status,
            ], 403);
        }

        // Hapus token lama (opsional, agar hanya 1 sesi aktif)
        $user->tokens()->delete();

        // Buat token baru
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil',
            'data'    => [
                'user'       => $user,
                'token'      => $token,
                'token_type' => 'Bearer',
            ],
        ]);
    }

    /**
     * LOGOUT — hapus token yang sedang dipakai.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil. Token dihapus.',
        ]);
    }

    /**
     * ME — info user yang sedang login.
     */
    public function me(Request $request)
    {
        $user = $request->user()->load('memberProfile.division');

        return response()->json([
            'success' => true,
            'data'    => $user,
        ]);
    }
}
