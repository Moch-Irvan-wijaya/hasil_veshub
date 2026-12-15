<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventCommitteeQuota;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EventController extends Controller
{
    /** Nama field kuota per bagian di request => nama bagian kepanitiaan */
    private const QUOTA_FIELDS = [
        'Acara'        => 'committee_quota_acara',
        'PDD'          => 'committee_quota_pdd',
        'Humas'        => 'committee_quota_humas',
        'Perlengkapan' => 'committee_quota_perlengkapan',
    ];

    public function index(Request $request)
    {
        $query = Event::with('user:id,name');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $events = $query->orderBy('event_date', 'desc')->get();
        $events->each(fn ($event) => $event->withCommitteeSlots());

        return response()->json([
            'success' => true,
            'data' => $events
        ], 200);
    }

    public function show($id)
    {
        $event = Event::with(['user:id,name', 'registrations'])->findOrFail($id);
        $event->withCommitteeSlots();

        return response()->json([
            'success' => true,
            'data' => $event
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate($this->rules());
        $this->checkCommitteeQuota($request);

        $event = DB::transaction(function () use ($request) {
            $event = Event::create([
                'user_id' => $request->user()->id,
                'title' => $request->title,
                'description' => $request->description,
                'location' => $request->location,
                'event_date' => $request->event_date,
                'registration_deadline' => $request->registration_deadline,
                'quota' => $request->quota ?? 0,
                'committee_quota' => $request->committee_quota ?? 0,
                'status' => $request->status ?? 'open',
            ]);

            $this->saveCommitteeQuotas($event, $request);

            return $event;
        });

        $event->load('user:id,name');
        $event->withCommitteeSlots();

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil ditambahkan.',
            'data' => $event
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $request->validate($this->rules());
        $this->checkCommitteeQuota($request);

        $data = $request->only([
            'title', 'description', 'location', 'event_date',
            'registration_deadline', 'quota', 'committee_quota', 'status'
        ]);

        // Kuota yang dikosongkan dianggap 0 (tanpa batas)
        foreach (['quota', 'committee_quota'] as $key) {
            if (array_key_exists($key, $data) && $data[$key] === null) {
                $data[$key] = 0;
            }
        }

        DB::transaction(function () use ($event, $data, $request) {
            $event->update($data);
            $this->saveCommitteeQuotas($event, $request);
        });

        $event->load('user:id,name');
        $event->withCommitteeSlots();

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil diperbarui.',
            'data' => $event
        ], 200);
    }

    public function destroy($id)
    {
        $event = Event::findOrFail($id);

        if ($event->registrations()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak bisa menghapus event yang sudah ada pendaftar.'
            ], 422);
        }

        $event->delete(); // kuota panitia ikut terhapus (cascade)

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil dihapus.'
        ], 200);
    }

    public function close($id)
    {
        $event = Event::findOrFail($id);
        $event->update(['status' => 'closed']);

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil ditutup.',
            'data' => $event
        ], 200);
    }

    public function finish($id)
    {
        $event = Event::findOrFail($id);
        $event->update(['status' => 'finished']);

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil diselesaikan.',
            'data' => $event
        ], 200);
    }

    /** Aturan validasi untuk tambah & ubah event (termasuk kuota panitia) */
    private function rules(): array
    {
        $rules = [
            'title' => 'required|string|max:200',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:150',
            'event_date' => 'nullable|date',
            'registration_deadline' => 'nullable|date',
            'quota' => 'nullable|integer|min:0',
            'committee_quota' => 'nullable|integer|min:0',
            'status' => 'nullable|in:open,closed,finished',
        ];

        foreach (self::QUOTA_FIELDS as $field) {
            $rules[$field] = 'nullable|integer|min:0';
        }

        return $rules;
    }

    /** Jumlah kuota semua bagian tidak boleh melebihi kuota total panitia (jika total diisi). */
    private function checkCommitteeQuota(Request $request): void
    {
        $total = (int) $request->input('committee_quota', 0);
        $sum = 0;

        foreach (self::QUOTA_FIELDS as $field) {
            $sum += (int) $request->input($field, 0);
        }

        if ($total > 0 && $sum > $total) {
            throw ValidationException::withMessages([
                'committee_quota' => ["Jumlah kuota semua bagian kepanitiaan ({$sum}) melebihi kuota total panitia ({$total})."],
            ]);
        }
    }

    /** Simpan kuota per bagian ke tabel event_committee_quotas. */
    private function saveCommitteeQuotas(Event $event, Request $request): void
    {
        foreach (self::QUOTA_FIELDS as $position => $field) {
            if ($request->has($field)) {
                EventCommitteeQuota::updateOrCreate(
                    ['event_id' => $event->id, 'position' => $position],
                    ['quota' => (int) $request->input($field, 0)]
                );
            }
        }
    }
}