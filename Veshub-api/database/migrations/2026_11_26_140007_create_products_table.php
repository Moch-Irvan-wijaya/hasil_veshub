<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2);
            $table->integer('stock')->default(0);
            $table->enum('type', ['fixed', 'batch'])->default('fixed');
            $table->decimal('member_discount_percent', 5, 2)->default(0);
            $table->enum('status', ['available', 'sold_out'])->default('available');
            $table->string('image', 255)->nullable();
            $table->enum('category', ['jersey', 't-shirt', 'lanyard', 'keychain', 'pin', 'sticker']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
