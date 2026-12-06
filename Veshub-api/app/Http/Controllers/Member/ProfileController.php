<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user()->load('memberProfile.division');

        return response()->json(['success' => true, 'data' => $this->present($user)]);
    }

    /** KF-10 (dikirim lewat POST agar bisa multipart/foto) */
    public function update(Request $request)
    {
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:100',
            'phone' => 'nullable|string|max:20',
            'game_role' => 'nullable|string|max:50',
            'hero_pool' => 'nullable|string|max:500',
            'bio' => 'nullable|string|max:1000',
            'division_id' => 'nullable|integer|exists:divisions,id',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
        ]);

        $user = $request->user();

        if (isset($data['name'])) {
            $user->update(['name' => $data['name']]);
        }

        $profile = $user->memberProfile;
        $fill = collect($data)->only(['phone', 'game_role', 'hero_pool', 'bio', 'division_id'])->all();
        if ($request->hasFile('photo')) {
            $fill['photo'] = $request->file('photo')->store('photos', 'public');
        }
        $profile->update($fill);

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui.',
            'data' => $this->present($user->fresh()->load('memberProfile.division')),
        ]);
    }

    private function present($user): array
    {
        $p = $user->memberProfile;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'status' => $user->status,
            'nim' => $p?->nim,
            'phone' => $p?->phone,
            'game_role' => $p?->game_role,
            'hero_pool' => $p?->hero_pool,
            'bio' => $p?->bio,
            'division' => $p?->division?->name,
            'division_id' => $p?->division_id,
            'photo_url' => $p?->photo ? asset('storage/'.$p->photo) : null,
        ];
    }
}