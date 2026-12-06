<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductSizeController extends Controller
{
    /** KF-20: ubah stok / ukuran panjang-lebar per ukuran */
    public function update(Request $request, $id, $sizeId)
    {
        $product = Product::findOrFail($id);
        $size = $product->sizes()->findOrFail($sizeId);

        $data = $request->validate([
            'length_cm' => 'nullable|numeric|min:0',
            'width_cm' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
        ]);

        $size->update($data);

        return response()->json(['success' => true, 'message' => 'Ukuran diperbarui.', 'data' => $size]);
    }
}