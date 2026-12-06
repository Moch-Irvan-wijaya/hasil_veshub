<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'user_id', 'title', 'description', 'location',
        'event_date', 'registration_deadline', 'quota', 'status',
    ];

    protected $casts = [
        'event_date'            => 'datetime',
        'registration_deadline' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class); // admin pembuat
    }

    public function registrations()
    {
        return $this->hasMany(EventRegistration::class);
    }
}
