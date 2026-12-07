<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Data perwakilan tim peserta: NPM, prodi, fakultas, nick & ID game. */
    public function up(): void
    {
        Schema::table('event_registrations', function (Blueprint $table) {
            $table->string('guest_npm', 20)->nullable()->after('guest_email');
            $table->string('guest_prodi', 100)->nullable()->after('guest_npm');
            $table->string('guest_faculty', 100)->nullable()->after('guest_prodi');
            $table->string('game_nick', 50)->nullable()->after('guest_faculty');
            $table->string('game_id', 50)->nullable()->after('game_nick');
        });
    }

    public function down(): void
    {
        Schema::table('event_registrations', function (Blueprint $table) {
            $table->dropColumn(['guest_npm', 'guest_prodi', 'guest_faculty', 'game_nick', 'game_id']);
        });
    }
};
