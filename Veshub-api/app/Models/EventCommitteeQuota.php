<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventCommitteeQuota extends Model
{
    protected $fillable = ['event_id', 'position', 'quota'];

    protected $casts = ['quota' => 'integer'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}