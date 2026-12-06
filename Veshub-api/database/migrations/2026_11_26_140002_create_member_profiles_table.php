<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()
                  ->constrained('users')->cascadeOnDelete();           // 1–1 ke users
            $table->foreignId('division_id')->nullable()
                  ->constrained('divisions')->nullOnDelete();          // N–1 ke divisions
            $table->string('nim', 20)->unique();                        // constraint unik NIM
            $table->string('phone', 20)->nullable();
            $table->string('photo', 255)->nullable();
            $table->string('game_role', 50)->nullable();
            $table->text('hero_pool')->nullable();
            $table->text('bio')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_profiles');
    }
};
