<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class EventRegistrationController extends Controller
{
    /** KF-14: anggota mendaftar sebagai panitia (tanpa batas kuota) */
    public function registerCommittee(Request $request, $id)
    {
        $event = Event::findOrFail($id);
        $data = $request->validate(['position' => 'required|string|max:100']);

        if ($event->status !== 'open') {
            $this->fail('Pendaftaran event ini sudah ditutup.');
        }
        if ($event->registration_deadline && now()->greaterThan($event->registration_deadline)) {
            $this->fail('Batas waktu pendaftaran sudah lewat.');
        }

        $dup = $event->registrations()->where('registration_type', 'committee')
            ->where('user_id', $request->user()->id)->exists();
        if ($dup) {
            $this->fail('Anda sudah mendaftar sebagai panitia pada event ini.');
        }

        $reg = EventRegistration::create([
            'event_id' => $event->id,
            'user_id' => $request->user()->id,
            'registration_type' => 'committee',
            'position' => $data['position'],
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pendaftaran panitia terkirim, menunggu validasi admin.',
            'data' => ['id' => $reg->id, 'status' => $reg->status],
        ], 201);
    }

    /** KF-15: riwayat kepanitiaan */
    public function myRegistrations(Request $request)
    {
        $rows = EventRegistration::with('event:id,title,event_date,location,status')
            ->where('user_id', $request->user()->id)->latest()->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['event' => [$message]]);
    }
}