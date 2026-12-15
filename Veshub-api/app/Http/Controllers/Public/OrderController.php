<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
    }

    /** KF-04 / KF-07: pesanan pengunjung dari isi keranjang (harga normal) */
    public function store(Request $request)
    {
        if ($request->user('sanctum')?->role === 'admin') {
            return response()->json(['success' => false, 'message' => 'Admin hanya dapat melihat tampilan, tidak dapat membeli merchandise.'], 403);
        }

        $data = $request->validate([
            'guest_name' => 'required|string|max:100',
            'guest_phone' => ['required', 'string', 'max:20', 'regex:/^[0-9+\-\s]{8,20}$/'],
            'guest_email' => 'required|email|max:100',
            'note' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.product_size_id' => 'nullable|integer|exists:product_sizes,id',
            'items.*.quantity' => 'required|integer|min:1|max:100',
        ]);

        $order = $this->orders->create($data['items'], null, [
            'guest_name' => $data['guest_name'],
            'guest_phone' => $data['guest_phone'],
            'guest_email' => strtolower($data['guest_email']),
        ], $data['note'] ?? null);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan dibuat. Simpan kode pesanan Anda.',
            'data' => $this->orders->present($order),
        ], 201);
    }

    /** Cek status pesanan pengunjung memakai kode pesanan (pesanan anggota lewat /member/orders) */
    public function show($code)
    {
        $order = Order::where('order_code', strtoupper($code))->whereNull('user_id')->firstOrFail();

        return response()->json(['success' => true, 'data' => $this->orders->present($order)]);
    }

    /** KF-05: unggah / unggah ulang bukti bayar memakai kode pesanan */
    public function uploadPayment(Request $request, $code)
    {
        if ($request->user('sanctum')?->role === 'admin') {
            return response()->json(['success' => false, 'message' => 'Admin hanya dapat melihat tampilan, tidak dapat membeli merchandise.'], 403);
        }

        $request->validate([
            'proof' => 'required|file|mimes:jpg,jpeg,png|max:2048',
        ], [
            'proof.mimes' => 'Bukti bayar harus berformat JPG atau PNG.',
            'proof.max' => 'Ukuran bukti bayar maksimal 2 MB.',
        ]);

        $order = Order::where('order_code', strtoupper($code))->whereNull('user_id')->firstOrFail();
        $order = $this->orders->attachPayment($order, $request->file('proof'));

        return response()->json([
            'success' => true,
            'message' => 'Bukti bayar terkirim, menunggu validasi admin.',
            'data' => $this->orders->present($order),
        ]);
    }
}