<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    /** Bagian kepanitiaan (sama dengan pilihan di form pendaftaran panitia) */
    public const COMMITTEE_POSITIONS = ['Acara', 'PDD', 'Humas', 'Perlengkapan'];

    protected $fillable = [
        'user_id', 'title', 'description', 'location',
        'event_date', 'registration_deadline', 'quota', 'committee_quota', 'status',
    ];

    protected $casts = [
        'event_date'            => 'datetime',
        'registration_deadline' => 'datetime',
        'quota'                 => 'integer',
        'committee_quota'       => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class); // admin pembuat
    }

    public function registrations()
    {
        return $this->hasMany(EventRegistration::class);
    }

    /** Kuota panitia per bagian (tabel event_committee_quotas) */
    public function committeeQuotas()
    {
        return $this->hasMany(EventCommitteeQuota::class);
    }

    /** Panitia yang sudah Approved pada event ini */
    public function approvedCommitteeQuery()
    {
        return $this->registrations()
            ->where('registration_type', 'committee')
            ->where('status', 'approved');
    }

    /**
     * Ringkasan kuota semua bagian kepanitiaan:
     * [['position' => 'Acara', 'quota' => 3, 'filled' => 1], ...]
     * quota 0 = tanpa batas.
     */
    public function committeeSlots(): array
    {
        $quotas = $this->committeeQuotas()->pluck('quota', 'position');
        $filled = $this->approvedCommitteeQuery()
            ->selectRaw('position, COUNT(*) as total')
            ->groupBy('position')
            ->pluck('total', 'position');

        return array_map(fn ($position) => [
            'position' => $position,
            'quota'    => (int) ($quotas[$position] ?? 0),
            'filled'   => (int) ($filled[$position] ?? 0),
        ], self::COMMITTEE_POSITIONS);
    }

    /** Sisipkan committee_slots ke hasil JSON event. */
    public function withCommitteeSlots(): static
    {
        $this->setAttribute('committee_slots', $this->committeeSlots());

        return $this;
    }

    /**
     * Pesan error jika kuota panitia (total atau bagian) sudah penuh.
     * Mengembalikan null jika masih ada tempat.
     */
    public function committeeFullMessage(?string $position): ?string
    {
        if ($this->committee_quota > 0 && $this->approvedCommitteeQuery()->count() >= $this->committee_quota) {
            return 'Kuota panitia sudah penuh.';
        }

        if ($position) {
            $slot = (int) $this->committeeQuotas()->where('position', $position)->value('quota');
            if ($slot > 0 && $this->approvedCommitteeQuery()->where('position', $position)->count() >= $slot) {
                return "Kuota bagian {$position} sudah penuh.";
            }
        }

        return null;
    }
}