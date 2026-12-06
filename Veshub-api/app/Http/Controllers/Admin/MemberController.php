<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    public function index(Request $request)
    {
        $query = User::where('role', 'member');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $members = $query->with('memberProfile')->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $members
        ], 200);
    }

    public function approve($id, Request $request)
    {
        $user = User::where('role', 'member')->findOrFail($id);

        $user->update([
            'status' => 'approved',
            'admin_id' => $request->user()->id,
            'validated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Anggota berhasil disetujui.',
            'data' => $user
        ], 200);
    }

    public function reject($id, Request $request)
    {
        $user = User::where('role', 'member')->findOrFail($id);

        $user->update([
            'status' => 'rejected',
            'admin_id' => $request->user()->id,
            'validated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Anggota berhasil ditolak.',
            'data' => $user
        ], 200);
    }
}
