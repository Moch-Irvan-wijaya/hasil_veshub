<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Division extends Model
{
    protected $fillable = ['name', 'description'];

    public function memberProfiles()
    {
        return $this->hasMany(MemberProfile::class);
    }

    // Alias untuk withCount('members') di controller
    public function members()
    {
        return $this->hasMany(MemberProfile::class);
    }
}
