<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

class DashboardController extends Controller
{
    /** KF-24 */
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'active_members' => User::where('role', 'member')->where('status', 'approved')->count(),
                'available_products' => Product::where('status', 'available')->count(),
                'paid_orders' => Order::where('status', 'paid')->count(),
                'total_sales' => (float) Order::where('status', 'paid')->sum('total_price'),
                'open_events' => Event::where('status', 'open')->count(),
                'pending_members' => User::where('role', 'member')->where('status', 'pending')->count(),
                'pending_orders' => Order::where('status', 'waiting_validation')->count(),
                'pending_registrations' => EventRegistration::where('status', 'pending')->count(),
                'daily_orders' => $this->dailyOrders(30),
            ],
        ]);
    }

    /** Jumlah pesanan merchandise per hari (semua status & yang lunas) selama $days hari terakhir. */
    private function dailyOrders(int $days): array
    {
        $start = now()->startOfDay()->subDays($days - 1);
        $orders = Order::where('created_at', '>=', $start)->get(['status', 'total_price', 'created_at'])
            ->groupBy(fn ($o) => $o->created_at->format('Y-m-d'));

        return collect(range(0, $days - 1))->map(function ($i) use ($start, $orders) {
            $date = $start->copy()->addDays($i)->format('Y-m-d');
            $day = $orders->get($date, collect());
            $paid = $day->where('status', 'paid');

            return [
                'date' => $date,
                'total' => $day->count(),
                'paid' => $paid->count(),
                'paid_amount' => (float) $paid->sum('total_price'),
            ];
        })->all();
    }
}
