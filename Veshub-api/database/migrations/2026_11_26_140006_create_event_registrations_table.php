<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')
                  ->constrained('events')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()
                  ->constrained('users')->cascadeOnDelete();          // kosong untuk guest
            $table->string('guest_name', 100)->nullable();
            $table->string('guest_phone', 20)->nullable();
            $table->string('guest_email', 100)->nullable();
            $table->enum('registration_type', ['participant', 'committee']);
            $table->string('position', 100)->nullable();
            $table->string('team_name', 100)->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('admin_id')->nullable()
                  ->constrained('users')->nullOnDelete();             // admin pemvalidasi
            $table->dateTime('validated_at')->nullable();
            $table->timestamps();

            // Constraint unik: 1 pendaftar hanya boleh 1x per event per tipe
            $table->unique(['event_id', 'user_id', 'registration_type'], 'reg_user_unique');
            $table->unique(['event_id', 'guest_email', 'registration_type'], 'reg_guest_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_registrations');
    }
};
