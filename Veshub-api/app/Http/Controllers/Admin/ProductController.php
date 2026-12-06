<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductSize;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('sizes');

        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $products = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $products
        ], 200);
    }

    public function show($id)
    {
        $product = Product::with('sizes')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $product
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:150',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'type' => 'nullable|in:fixed,batch',
            'member_discount_percent' => 'nullable|numeric|min:0|max:100',
            'status' => 'nullable|in:available,sold_out',
            'image' => 'nullable|string|max:255',
            'category' => 'required|in:jersey,t-shirt,lanyard,keychain,pin,sticker',
            'sizes' => 'nullable|array',
            'sizes.*.size' => 'required_with:sizes|string|max:10',
            'sizes.*.length_cm' => 'nullable|numeric|min:0',
            'sizes.*.width_cm' => 'nullable|numeric|min:0',
            'sizes.*.stock' => 'nullable|integer|min:0',
        ]);

        $product = Product::create([
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'stock' => $request->stock ?? 0,
            'type' => $request->type ?? 'fixed',
            'member_discount_percent' => $request->member_discount_percent ?? 0,
            'status' => $request->status ?? 'available',
            'image' => $request->image,
            'category' => $request->category,
        ]);

        // Simpan ukuran jika ada
        if ($request->has('sizes') && is_array($request->sizes)) {
            foreach ($request->sizes as $sizeData) {
                ProductSize::create([
                    'product_id' => $product->id,
                    'size' => $sizeData['size'],
                    'length_cm' => $sizeData['length_cm'] ?? null,
                    'width_cm' => $sizeData['width_cm'] ?? null,
                    'stock' => $sizeData['stock'] ?? 0,
                ]);
            }
        }

        $product->load('sizes');

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:150',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'type' => 'nullable|in:fixed,batch',
            'member_discount_percent' => 'nullable|numeric|min:0|max:100',
            'status' => 'nullable|in:available,sold_out',
            'image' => 'nullable|string|max:255',
            'category' => 'required|in:jersey,t-shirt,lanyard,keychain,pin,sticker',
        ]);

        $product->update($request->only([
            'name', 'description', 'price', 'stock', 'type',
            'member_discount_percent', 'status', 'image', 'category'
        ]));

        $product->load('sizes');

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product
        ], 200);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        if ($product->orderItems()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak bisa menghapus produk yang sudah pernah dipesan.'
            ], 422);
        }

        $product->sizes()->delete();
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil dihapus.'
        ], 200);
    }

    // ===== PRODUCT SIZES =====

    public function addSize(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'size' => 'required|string|max:10',
            'length_cm' => 'nullable|numeric|min:0',
            'width_cm' => 'nullable|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
        ]);

        $existing = $product->sizes()->where('size', $request->size)->first();
        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Ukuran ini sudah ada untuk produk ini.'
            ], 422);
        }

        $size = $product->sizes()->create([
            'size' => $request->size,
            'length_cm' => $request->length_cm,
            'width_cm' => $request->width_cm,
            'stock' => $request->stock ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Ukuran berhasil ditambahkan.',
            'data' => $size
        ], 201);
    }

    public function removeSize($id, $sizeId)
    {
        $product = Product::findOrFail($id);
        $size = $product->sizes()->findOrFail($sizeId);

        if ($size->orderItems()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak bisa menghapus ukuran yang sudah pernah dipesan.'
            ], 422);
        }

        $size->delete();

        return response()->json([
            'success' => true,
            'message' => 'Ukuran berhasil dihapus.'
        ], 200);
    }
}
