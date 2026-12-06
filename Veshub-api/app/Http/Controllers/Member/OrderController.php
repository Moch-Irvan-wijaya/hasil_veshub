<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
    }

    /** KF-11 / KF-17: pesanan anggota, diskon otomatis, data pembeli dari akun */
    public function store(Request $request)
    {
        $data = $request->validate([
            'note' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.product_size_id' => 'nullable|integer|exists:product_sizes,id',
            'items.*.quantity' => 'required|integer|min:1|max:100',
        ]);

        $order = $this->orders->create($data['items'], $request->user(), [], $data['note'] ?? null);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan dibuat.',
            'data' => $this->orders->present($order),
        ], 201);
    }

    /** KF-13: riwayat pesanan milik anggota yang login */
    public function index(Request $request)
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with('items.product', 'items.size')->latest()->get()
            ->map(fn ($o) => $this->orders->present($o))->values();

        return response()->json(['success' => true, 'data' => $orders]);
    }

    public function show(Request $request, $id)
    {
        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);

        return response()->json(['success' => true, 'data' => $this->orders->present($order)]);
    }

    /** KF-12 */
    public function uploadPayment(Request $request, $id)
    {
        $request->validate([
            'proof' => 'required|file|mimes:jpg,jpeg,png|max:2048',
        ], [
            'proof.mimes' => 'Bukti bayar harus berformat JPG atau PNG.',
            'proof.max' => 'Ukuran bukti bayar maksimal 2 MB.',
        ]);

        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);
        $order = $this->orders->attachPayment($order, $request->file('proof'));

        return response()->json([
            'success' => true,
            'message' => 'Bukti bayar terkirim, menunggu validasi admin.',
            'data' => $this->orders->present($order),
        ]);
    }
}