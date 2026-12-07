<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AccountController extends Controller
{
    /** Daftar akun: ?role=member|admin &search= */
    public function index(Request $request)
    {
        $q = User::with('memberProfile:id,user_id,nim,phone')->orderBy('role')->orderBy('name');
        if ($request->filled('role')) {
            $q->where('role', $request->role);
        }
        if ($request->filled('search')) {
            $s = '%'.$request->search.'%';
            $q->where(fn ($w) => $w->where('name', 'like', $s)->orWhere('email', 'like', $s));
        }

        return response()->json(['success' => true, 'data' => $q->paginate(10)]);
    }

    /** Tambah akun admin baru. */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:100|unique:users,email',
            'password' => ['required', Password::min(8)],
        ], ['email.unique' => 'Email sudah terdaftar.']);

        $user = User::create($data + ['role' => 'admin', 'status' => 'approved']);

        return response()->json(['success' => true, 'message' => 'Akun admin ditambahkan.', 'data' => $user], 201);
    }

    /** Ubah nama, email, status; untuk anggota juga NIM & nomor HP. */
    public function update(Request $request, $id)
    {
        $user = User::with('memberProfile')->findOrFail($id);
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => ['required', 'email', 'max:100', Rule::unique('users', 'email')->ignore($user->id)],
            'status' => 'required|in:pending,approved,rejected',
            'nim' => ['nullable', 'string', 'max:20', Rule::unique('member_profiles', 'nim')->ignore($user->memberProfile?->id)],
            'phone' => 'nullable|string|max:20',
        ], ['email.unique' => 'Email sudah terdaftar.', 'nim.unique' => 'NIM sudah terdaftar.']);

        if ($user->id === $request->user()->id && $data['status'] !== 'approved') {
            throw ValidationException::withMessages(['status' => ['Tidak bisa menonaktifkan akun sendiri.']]);
        }

        $user->update(['name' => $data['name'], 'email' => strtolower($data['email']), 'status' => $data['status']]);
        if ($user->role === 'member' && $user->memberProfile) {
            $user->memberProfile->update(array_filter(
                ['nim' => $data['nim'] ?? null, 'phone' => $data['phone'] ?? null],
                fn ($v) => $v !== null
            ));
        }

        return response()->json(['success' => true, 'message' => 'Akun diperbarui.', 'data' => $user->fresh('memberProfile')]);
    }

    public function resetPassword(Request $request, $id)
    {
        $data = $request->validate(['password' => ['required', Password::min(8)]]);
        User::findOrFail($id)->update(['password' => $data['password']]);

        return response()->json(['success' => true, 'message' => 'Password berhasil direset.']);
    }

    public function destroy(Request $request, $id)
    {
        $user = User::findOrFail($id);
        if ($user->id === $request->user()->id) {
            throw ValidationException::withMessages(['account' => ['Tidak bisa menghapus akun sendiri.']]);
        }
        // news/events cascade-on-delete: menghapus penulisnya akan ikut menghapus konten publik
        if ($user->news()->exists() || $user->events()->exists()) {
            throw ValidationException::withMessages(['account' => ['Akun ini menulis berita/event; ubah statusnya menjadi Rejected saja.']]);
        }
        if ($user->orders()->exists()) {
            throw ValidationException::withMessages(['account' => ['Akun punya riwayat pesanan; ubah statusnya menjadi Rejected saja.']]);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['success' => true, 'message' => 'Akun dihapus.']);
    }
}
