<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Kuota panitia:
     * - events.committee_quota          = kuota total panitia (0 = tanpa batas)
     * - event_committee_quotas.quota    = kuota per bagian kepanitiaan (0 = tanpa batas)
     */
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->unsignedInteger('committee_quota')->default(0)->after('quota');
        });

        Schema::create('event_committee_quotas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')
                  ->constrained('events')->cascadeOnDelete();
            $table->string('position', 100);                          // Acara, PDD, Humas, Perlengkapan
            $table->unsignedInteger('quota')->default(0);
            $table->timestamps();

            // 1 event hanya punya 1 baris kuota per bagian
            $table->unique(['event_id', 'position'], 'event_position_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_committee_quotas');

        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('committee_quota');
        });
    }
};