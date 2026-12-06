<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_sizes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')
                  ->constrained('products')->cascadeOnDelete();
            $table->string('size', 10);
            $table->decimal('length_cm', 5, 1)->nullable();
            $table->decimal('width_cm', 5, 1)->nullable();
            $table->integer('stock')->default(0);
            $table->timestamps();

            // Constraint unik: kombinasi produk–ukuran
            $table->unique(['product_id', 'size'], 'product_size_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_sizes');
    }
};
