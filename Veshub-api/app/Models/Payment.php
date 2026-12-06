<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = ['order_id', 'proof_image', 'status', 'rejection_reason', 'admin_id', 'validated_at'];

    protected $casts = ['validated_at' => 'datetime'];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function admin()
    {
        return $this->belongsTo(User::class, 'admin_id'); // pemvalidasi
    }
}
