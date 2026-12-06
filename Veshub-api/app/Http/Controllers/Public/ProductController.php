<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Product;

class ProductController extends Controller
{
    private const SIZE_ORDER = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];

    public function index()
    {
        $products = Product::with('sizes')->orderByDesc('id')->get()
            ->map(fn ($p) => $this->present($p))->values();

        return response()->json(['success' => true, 'data' => $products]);
    }

    public function show($id)
    {
        $product = Product::with('sizes')->findOrFail($id);

        return response()->json(['success' => true, 'data' => $this->present($product)]);
    }

    private function present(Product $p): array
    {
        $sized = in_array($p->category, ['jersey', 't-shirt'], true);
        $sizes = $p->sizes
            ->sortBy(fn ($s) => array_search($s->size, self::SIZE_ORDER))
            ->values()
            ->map(fn ($s) => [
                'id' => $s->id,
                'size' => $s->size,
                'length_cm' => $s->length_cm !== null ? (float) $s->length_cm : null,
                'width_cm' => $s->width_cm !== null ? (float) $s->width_cm : null,
                'stock' => (int) $s->stock,
            ]);

        $totalStock = $sized ? (int) $sizes->sum('stock') : (int) $p->stock;

        return [
            'id' => $p->id,
            'name' => $p->name,
            'description' => $p->description,
            'price' => (float) $p->price,
            'category' => $p->category,
            'type' => $p->type,                       // fixed | batch
            'member_discount_percent' => (float) $p->member_discount_percent,
            'status' => $totalStock > 0 ? $p->status : 'sold_out',
            'image' => $p->image,
            'has_sizes' => $sized,
            'sizes' => $sizes,
            'total_stock' => $totalStock,
        ];
    }
}