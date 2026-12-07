<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    /** Unggah gambar berita/produk (JPG/PNG ≤ 2 MB), mengembalikan URL publiknya. */
    public function image(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ], [
            'image.image' => 'File harus berupa gambar JPG atau PNG.',
            'image.mimes' => 'Gambar harus JPG atau PNG.',
            'image.max' => 'Ukuran gambar maksimal 2 MB.',
        ]);

        $path = $request->file('image')->store('images', 'public');

        return response()->json(['success' => true, 'data' => ['url' => asset('storage/'.$path)]], 201);
    }
}
