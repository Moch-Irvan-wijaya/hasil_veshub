<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name', 'description', 'price', 'stock', 'type',
        'member_discount_percent', 'status', 'image', 'category',
    ];

    public function sizes()
    {
        return $this->hasMany(ProductSize::class); // 1-N: produk punya banyak ukuran
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
