<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    protected $fillable = [
        'name', 'email', 'password', 'role', 'status', 'admin_id', 'validated_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'password'     => 'hashed',
        'validated_at' => 'datetime',
    ];

    // ===== RELASI =====

    // 1-1: setiap user punya 1 profil anggota
    public function memberProfile()
    {
        return $this->hasOne(MemberProfile::class);
    }

    // 1-N: user (admin) menulis banyak berita
    public function news()
    {
        return $this->hasMany(News::class);
    }

    // 1-N: user (admin) membuat banyak event
    public function events()
    {
        return $this->hasMany(Event::class);
    }

    // N-M (lewat event_registrations): user ikut banyak event
    public function eventRegistrations()
    {
        return $this->hasMany(EventRegistration::class);
    }

    // 1-N: user punya banyak pesanan merchandise
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    // Self-reference: admin yang memvalidasi user ini
    public function validator()
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    // Self-reference: user yang divalidasi oleh admin ini
    public function validatedUsers()
    {
        return $this->hasMany(User::class, 'admin_id');
    }
}
