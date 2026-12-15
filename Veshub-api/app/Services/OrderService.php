<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductSize;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    /** Kategori yang wajib memilih ukuran (AB-12) */
    public const SIZED = ['jersey', 't-shirt'];

    /**
     * Buat pesanan dari isi keranjang (KF-04, KF-07, KF-11, KF-17).
     * $member = null  -> pembeli tanpa akun (harga normal)
     * $member = User  -> anggota Approved (diskon otomatis per produk)
     */
    public function create(array $items, ?User $member, array $guest = [], ?string $note = null): Order
    {
        return DB::transaction(function () use ($items, $member, $guest, $note) {
            $total = 0;
            $discountTotal = 0;
            $rows = [];

            foreach (array_values($items) as $i => $item) {
                $product = Product::find($item['product_id']);
                $qty = (int) $item['quantity'];
                $sizeId = $item['product_size_id'] ?? null;
                $size = null;

                if (! $product || $product->status !== 'available') {
                    $this->fail("items.$i.product_id", 'Produk tidak tersedia / sudah sold out.');
                }

                if (in_array($product->category, self::SIZED, true)) {
                    if (! $sizeId) {
                        $this->fail("items.$i.product_size_id", "Pilih ukuran untuk {$product->name}.");
                    }
                    $size = ProductSize::where('product_id', $product->id)->find($sizeId);
                    if (! $size) {
                        $this->fail("items.$i.product_size_id", "Ukuran tidak valid untuk {$product->name}.");
                    }
                    if ($qty > $size->stock) {
                        $this->fail("items.$i.quantity", "Stok {$product->name} ukuran {$size->size} tidak mencukupi (sisa {$size->stock}).");
                    }
                } else {
                    if ($qty > $product->stock) {
                        $this->fail("items.$i.quantity", "Stok {$product->name} tidak mencukupi (sisa {$product->stock}).");
                    }
                }

                $percent = $member ? (float) $product->member_discount_percent : 0;
                $unit = round((float) $product->price * (1 - $percent / 100), 2);
                $discountTotal += ((float) $product->price - $unit) * $qty;
                $total += $unit * $qty;

                $rows[] = [
                    'product_id' => $product->id,
                    'product_size_id' => $size?->id,
                    'quantity' => $qty,
                    'price' => $unit,
                ];
            }

            $order = Order::create([
                'user_id' => $member?->id,
                'guest_name' => $member ? null : ($guest['guest_name'] ?? null),
                'guest_phone' => $member ? null : ($guest['guest_phone'] ?? null),
                'guest_email' => $member ? null : ($guest['guest_email'] ?? null),
                'order_code' => $this->newCode(),
                'discount_amount' => $discountTotal,
                'total_price' => $total,
                'status' => 'pending',
                'note' => $note,
            ]);

            $order->items()->createMany($rows);

            return $order->load('items.product', 'items.size');
        });
    }

    /** Unggah / unggah ulang bukti bayar (KF-05, KF-12, AB-08) */
    public function attachPayment(Order $order, UploadedFile $file): Order
    {
        if (! in_array($order->status, ['pending', 'rejected'], true)) {
            $this->fail('proof', 'Bukti bayar tidak bisa diunggah pada status pesanan ini.');
        }

        $path = $file->store('payments', 'public');

        DB::transaction(function () use ($order, $path) {
            Payment::create([
                'order_id' => $order->id,
                'proof_image' => $path,
                'status' => 'pending',
            ]);
            $order->update(['status' => 'waiting_validation']);
        });

        return $order->refresh();
    }

    /** Validasi admin (KF-22, AB-04, AB-09). Seluruh proses dalam 1 transaksi. */
    public function validatePayment(int $orderId, User $admin, string $action, ?string $reason): Order
    {
        return DB::transaction(function () use ($orderId, $admin, $action, $reason) {
            $order = Order::with('items')->lockForUpdate()->findOrFail($orderId);
            $payment = $order->payments()->latest('id')->first();

            if ($order->status !== 'waiting_validation' || ! $payment || $payment->status !== 'pending') {
                $this->fail('order', 'Pesanan ini tidak sedang menunggu validasi.');
            }

            if ($action === 'approve') {
                foreach ($order->items as $item) {
                    if ($item->product_size_id) {
                        $size = ProductSize::lockForUpdate()->find($item->product_size_id);
                        if (! $size || $size->stock < $item->quantity) {
                            $this->fail('stock', 'Stok ukuran tidak mencukupi, persetujuan dibatalkan.');
                        }
                        $size->decrement('stock', $item->quantity);
                    } else {
                        $product = Product::lockForUpdate()->find($item->product_id);
                        if (! $product || $product->stock < $item->quantity) {
                            $this->fail('stock', 'Stok produk tidak mencukupi, persetujuan dibatalkan.');
                        }
                        $product->decrement('stock', $item->quantity);
                    }
                    $this->refreshSoldOut($item->product_id);
                }

                $payment->update([
                    'status' => 'approved',
                    'rejection_reason' => null,
                    'admin_id' => $admin->id,
                    'validated_at' => now(),
                ]);
                $order->update(['status' => 'paid']);
            } else {
                $payment->update([
                    'status' => 'rejected',
                    'rejection_reason' => $reason,
                    'admin_id' => $admin->id,
                    'validated_at' => now(),
                ]);
                $order->update(['status' => 'rejected']);
            }

            return $order->refresh();
        });
    }

    /** Bentuk data pesanan yang dikirim ke frontend. */
    public function present(Order $order, bool $withBuyer = false): array
    {
        $order->loadMissing('items.product', 'items.size', 'user:id,name,email');
        $payment = $order->payments()->latest('id')->first();

        $data = [
            'id' => $order->id,
            'order_code' => $order->order_code,
            'status' => $order->status,
            'discount_amount' => (float) $order->discount_amount,
            'total_price' => (float) $order->total_price,
            'note' => $order->note,
            'created_at' => $order->created_at,
            'picked_up_at' => $order->picked_up_at,
            'buyer_name' => $order->user?->name ?? $order->guest_name,
            'is_member' => (bool) $order->user_id,
            'items' => $order->items->map(fn ($it) => [
                'product_id' => $it->product_id,
                'name' => $it->product?->name,
                'size' => $it->size?->size,
                'quantity' => $it->quantity,
                'price' => (float) $it->price,
                'subtotal' => (float) $it->price * $it->quantity,
            ])->values(),
            'payment' => $payment ? [
                'status' => $payment->status,
                'rejection_reason' => $payment->rejection_reason,
                'proof_url' => asset('storage/'.$payment->proof_image),
                'validated_at' => $payment->validated_at,
                'validated_by' => $payment->admin?->name,
            ] : null,
        ];

        if ($withBuyer) {
            $data['buyer_email'] = $order->user?->email ?? $order->guest_email;
            $data['buyer_phone'] = $order->guest_phone ?? $order->user?->memberProfile?->phone;
        }

        return $data;
    }

    private function refreshSoldOut(int $productId): void
    {
        $product = Product::with('sizes')->find($productId);
        if (! $product) {
            return;
        }

        $left = in_array($product->category, self::SIZED, true)
            ? $product->sizes->sum('stock')
            : $product->stock;

        $product->update(['status' => $left > 0 ? 'available' : 'sold_out']);
    }

    private function newCode(): string
    {
        // 8 karakter acak (tanpa O/0/I/1 yang mirip), sekitar 850 miliar kemungkinan
        $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $code = 'VES-';
            for ($i = 0; $i < 8; $i++) {
                $code .= $chars[random_int(0, strlen($chars) - 1)];
            }
        } while (Order::where('order_code', $code)->exists());

        return $code;
    }

    private function fail(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => [$message]]);
    }
}