<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\MemberProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class RegisterController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => [
                'required', 'email', 'max:100', 'unique:users,email',
                'regex:/^[a-zA-Z0-9._%+-]+@student\.upnjatim\.ac\.id$/i',
            ],
            'password' => ['required', Password::min(8)],
            'nim' => 'required|string|max:20|unique:member_profiles,nim',
            'phone' => ['required', 'string', 'max:20', 'regex:/^[0-9+\-\s]{8,20}$/'],
        ], [
            'phone.regex' => 'Nomor HP hanya angka, 8–20 digit.',
            'email.regex' => 'Hanya email kampus (@student.upnjatim.ac.id) yang diperbolehkan.',
            'email.unique' => 'Email sudah terdaftar.',
            'nim.unique' => 'NIM sudah terdaftar.',
        ]);

        $user = DB::transaction(function () use ($data) {
            // password otomatis di-hash oleh cast 'hashed' pada model User
            $user = User::create([
                'name' => $data['name'],
                'email' => strtolower($data['email']),
                'password' => $data['password'],
                'role' => 'member',
                'status' => 'pending',
            ]);

            MemberProfile::create([
                'user_id' => $user->id,
                'nim' => $data['nim'],
                'phone' => $data['phone'],
            ]);

            return $user;
        });

        return response()->json([
            'success' => true,
            'message' => 'Registrasi berhasil. Akun Anda menunggu persetujuan admin.',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'status' => $user->status,
                ],
            ],
        ], 201);
    }
}