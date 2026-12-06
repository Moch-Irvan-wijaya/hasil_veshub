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
            ],
        ]);
    }
}