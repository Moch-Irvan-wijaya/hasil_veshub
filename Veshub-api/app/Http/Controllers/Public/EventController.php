<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class EventController extends Controller
{
    public function index()
    {
        $events = Event::withCount([
            'registrations as participants_count' => fn ($q) => $q
                ->where('registration_type', 'participant')->where('status', 'approved'),
            'registrations as committee_count' => fn ($q) => $q
                ->where('registration_type', 'committee')->where('status', 'approved'),
        ])->orderBy('event_date')->get();

        $events->each(fn ($event) => $event->withCommitteeSlots());

        return response()->json(['success' => true, 'data' => $events]);
    }

    public function show(Request $request, $id)
    {
        $event = Event::withCount([
            'registrations as participants_count' => fn ($q) => $q
                ->where('registration_type', 'participant')->where('status', 'approved'),
            'registrations as committee_count' => fn ($q) => $q
                ->where('registration_type', 'committee')->where('status', 'approved'),
        ])->findOrFail($id);

        // Hanya pendaftar Approved yang tampil, dan tanpa data kontak (privasi)
        $approved = $event->registrations()->with('user:id,name')->where('status', 'approved')->get();

        // KF-23: daftar panitia hanya untuk anggota dan admin (pratinjau)
        $role = $request->user('sanctum')?->role;
        $canSeeCommittee = in_array($role, ['member', 'admin'], true);

        $data = $event->withCommitteeSlots()->toArray();
        $data['participants'] = $approved->where('registration_type', 'participant')->values()
            ->map(fn ($r) => ['team_name' => $r->team_name, 'name' => $r->guest_name]);
        $data['committee'] = $canSeeCommittee
            ? $approved->where('registration_type', 'committee')->values()
                ->map(fn ($r) => ['name' => $r->user?->name, 'position' => $r->position])
            : [];

        return response()->json(['success' => true, 'data' => $data]);
    }

    /** KF-06: pengunjung mendaftar sebagai peserta tanpa akun */
    public function registerParticipant(Request $request, $id)
    {
        if ($request->user('sanctum')?->role === 'admin') {
            return response()->json(['success' => false, 'message' => 'Admin hanya dapat melihat tampilan, tidak dapat mendaftar lomba atau event.'], 403);
        }

        $event = Event::findOrFail($id);

        $data = $request->validate([
            'guest_name' => 'required|string|max:100',
            'guest_phone' => ['required', 'string', 'max:20', 'regex:/^[0-9+\-\s]{8,20}$/'],
            'guest_email' => 'required|email|max:100',
            'team_name' => 'required|string|max:100',
            'guest_npm' => 'required|string|max:20',
            'guest_prodi' => 'required|string|max:100',
            'guest_faculty' => 'required|string|max:100',
            'game_nick' => 'required|string|max:50',
            'game_id' => 'required|string|max:50',
        ]);

        // AB-05: event Open dan sebelum batas pendaftaran
        if ($event->status !== 'open') {
            $this->fail('Pendaftaran event ini sudah ditutup.');
        }
        if ($event->registration_deadline && now()->greaterThan($event->registration_deadline)) {
            $this->fail('Batas waktu pendaftaran sudah lewat.');
        }

        // AB-05: kuota dihitung dari peserta Approved
        $approved = $event->registrations()
            ->where('registration_type', 'participant')->where('status', 'approved')->count();
        if ($event->quota > 0 && $approved >= $event->quota) {
            $this->fail('Kuota peserta sudah penuh.');
        }

        // AB-10: 1 email hanya 1x per event
        $dup = $event->registrations()
            ->where('registration_type', 'participant')
            ->where('guest_email', strtolower($data['guest_email']))->exists();
        if ($dup) {
            $this->fail('Email ini sudah terdaftar pada event tersebut.');
        }

        $reg = EventRegistration::create([
            'event_id' => $event->id,
            'registration_type' => 'participant',
            'guest_name' => $data['guest_name'],
            'guest_phone' => $data['guest_phone'],
            'guest_email' => strtolower($data['guest_email']),
            'team_name' => $data['team_name'],
            'guest_npm' => $data['guest_npm'],
            'guest_prodi' => $data['guest_prodi'],
            'guest_faculty' => $data['guest_faculty'],
            'game_nick' => $data['game_nick'],
            'game_id' => $data['game_id'],
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pendaftaran terkirim, menunggu validasi admin.',
            'data' => ['id' => $reg->id, 'status' => $reg->status],
        ], 201);
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['event' => [$message]]);
    }
}