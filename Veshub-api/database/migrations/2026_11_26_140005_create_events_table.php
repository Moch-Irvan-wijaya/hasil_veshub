<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->constrained('users')->cascadeOnDelete();          // admin pembuat
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('location', 150)->nullable();
            $table->dateTime('event_date')->nullable();
            $table->dateTime('registration_deadline')->nullable();
            $table->integer('quota')->default(0);
            $table->enum('status', ['open', 'closed', 'finished'])->default('open');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
