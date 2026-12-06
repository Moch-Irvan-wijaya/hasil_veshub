<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrganizationProfile extends Model
{
    protected $fillable = ['user_id', 'vision', 'mission', 'history', 'achievements', 'contact'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
