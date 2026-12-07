<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventRegistration extends Model
{
    protected $fillable = [
        'event_id', 'user_id', 'guest_name', 'guest_phone', 'guest_email',
        'guest_npm', 'guest_prodi', 'guest_faculty', 'game_nick', 'game_id',
        'registration_type', 'position', 'team_name', 'status', 'admin_id', 'validated_at',
    ];

    protected $casts = ['validated_at' => 'datetime'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function admin()
    {
        return $this->belongsTo(User::class, 'admin_id'); // pemvalidasi
    }
}
