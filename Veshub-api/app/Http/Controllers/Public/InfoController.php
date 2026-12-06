<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Division;
use App\Models\Event;
use App\Models\OrganizationProfile;
use App\Models\Product;
use App\Models\User;

class InfoController extends Controller
{
    public function divisions()
    {
        return response()->json([
            'success' => true,
            'data' => Division::withCount('members')->orderBy('id')->get(),
        ]);
    }

    public function organization()
    {
        return response()->json([
            'success' => true,
            'data' => OrganizationProfile::first(),
        ]);
    }

    /** Angka ringkas untuk beranda */
    public function stats()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'active_members' => User::where('role', 'member')->where('status', 'approved')->count(),
                'divisions' => Division::count(),
                'open_events' => Event::where('status', 'open')->count(),
                'available_products' => Product::where('status', 'available')->count(),
            ],
        ]);
    }
}