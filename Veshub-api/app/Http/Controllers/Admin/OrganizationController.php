<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrganizationProfile;
use Illuminate\Http\Request;

class OrganizationController extends Controller
{
    public function show()
    {
        return response()->json(['success' => true, 'data' => OrganizationProfile::first()]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'vision' => 'nullable|string',
            'mission' => 'nullable|string',
            'history' => 'nullable|string',
            'achievements' => 'nullable|string',
            'contact' => 'nullable|string|max:100',
        ]);

        $profile = OrganizationProfile::first() ?? new OrganizationProfile();
        $profile->fill($data);
        $profile->user_id = $request->user()->id;
        $profile->save();

        return response()->json(['success' => true, 'message' => 'Profil organisasi diperbarui.', 'data' => $profile]);
    }
}