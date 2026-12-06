<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\News;

class NewsController extends Controller
{
    private function published()
    {
        return News::with('user:id,name')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => $this->published()->orderByDesc('published_at')->get(),
        ]);
    }

    public function show($id)
    {
        return response()->json([
            'success' => true,
            'data' => $this->published()->findOrFail($id),
        ]);
    }
}