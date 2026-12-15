<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EventRegistration;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class RegistrationController extends Controller
{
    /** KF-23: filter ?type=participant|committee &status= &event_id= */
    public function index(Request $request)
    {
        $q = EventRegistration::with('event:id,title', 'user:id,name,email', 'user.memberProfile:id,user_id,nim,phone', 'admin:id,name')->latest();
        foreach (['registration_type' => 'type', 'status' => 'status', 'event_id' => 'event_id'] as $col => $param) {
            if ($request->filled($param)) {
                $q->where($col, $request->input($param));
            }
        }

        return response()->json(['success' => true, 'data' => $q->paginate(15)]);
    }

    public function approve(Request $request, $id)
    {
        $reg = EventRegistration::with('event')->findOrFail($id);

        if ($reg->status !== 'approved') {
            if ($reg->registration_type === 'participant') {
                // Kuota peserta
                if ($reg->event->quota > 0) {
                    $approved = $reg->event->registrations()
                        ->where('registration_type', 'participant')->where('status', 'approved')->count();
                    if ($approved >= $reg->event->quota) {
                        throw ValidationException::withMessages(['quota' => ['Kuota peserta sudah penuh.']]);
                    }
                }
            } else {
                // Kuota panitia: total dan per bagian
                $message = $reg->event->committeeFullMessage($reg->position);
                if ($message) {
                    throw ValidationException::withMessages(['quota' => [$message]]);
                }
            }
        }

        return $this->mark($reg, 'approved', $request, 'Pendaftaran disetujui.');
    }

    public function reject(Request $request, $id)
    {
        return $this->mark(EventRegistration::findOrFail($id), 'rejected', $request, 'Pendaftaran ditolak.');
    }

    private function mark(EventRegistration $reg, string $status, Request $request, string $msg)
    {
        $reg->update([
            'status' => $status,
            'admin_id' => $request->user()->id,
            'validated_at' => now(),
        ]);

        return response()->json(['success' => true, 'message' => $msg, 'data' => $reg]);
    }
}