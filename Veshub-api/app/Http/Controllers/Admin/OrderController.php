<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
    }

    public function index(Request $request)
    {
        $query = Order::with('items.product', 'items.size', 'user:id,name,email')->latest();
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $s = '%'.$request->search.'%';
            $query->where(fn ($w) => $w->where('order_code', 'like', $s)->orWhere('guest_name', 'like', $s)
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', $s)));
        }

        $page = $query->paginate(10);
        $page->getCollection()->transform(fn ($o) => $this->orders->present($o, true));

        return response()->json(['success' => true, 'data' => $page]);
    }

    public function show($id)
    {
        $order = Order::findOrFail($id);

        return response()->json(['success' => true, 'data' => $this->orders->present($order, true)]);
    }

    /** KF-22, KF-25: body {action: approve|reject, reason?} */
    public function validatePayment(Request $request, $id)
    {
        $data = $request->validate([
            'action' => 'required|in:approve,reject',
            'reason' => 'required_if:action,reject|nullable|string|max:500',
        ], ['reason.required_if' => 'Alasan penolakan wajib diisi.']);

        $order = $this->orders->validatePayment((int) $id, $request->user(), $data['action'], $data['reason'] ?? null);

        return response()->json([
            'success' => true,
            'message' => $data['action'] === 'approve' ? 'Pembayaran disetujui, stok berkurang.' : 'Pembayaran ditolak.',
            'data' => $this->orders->present($order, true),
        ]);
    }
}