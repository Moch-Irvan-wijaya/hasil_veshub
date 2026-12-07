<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\Request;

class NewsController extends Controller
{
    public function index(Request $request)
    {
        $query = News::with('user:id,name');

        if ($request->has('status')) {
            if ($request->status === 'published') {
                $query->whereNotNull('published_at');
            } elseif ($request->status === 'draft') {
                $query->whereNull('published_at');
            }
        }

        $news = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $news
        ], 200);
    }

    public function show($id)
    {
        $news = News::with('user:id,name')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $news
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'image' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
        ]);

        $news = News::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'content' => $request->content,
            'image' => $request->image,
            'published_at' => $request->published_at,
        ]);

        $news->load('user:id,name');

        return response()->json([
            'success' => true,
            'message' => 'Berita berhasil ditambahkan.',
            'data' => $news
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $news = News::findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'image' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
        ]);

        $news->update($request->only(['title', 'content', 'image', 'published_at']));
        $news->load('user:id,name');

        return response()->json([
            'success' => true,
            'message' => 'Berita berhasil diperbarui.',
            'data' => $news
        ], 200);
    }

    public function destroy($id)
    {
        $news = News::findOrFail($id);
        $news->delete();

        return response()->json([
            'success' => true,
            'message' => 'Berita berhasil dihapus.'
        ], 200);
    }

    public function publish($id)
    {
        $news = News::findOrFail($id);
        $news->update(['published_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'Berita berhasil dipublikasikan.',
            'data' => $news
        ], 200);
    }
}
