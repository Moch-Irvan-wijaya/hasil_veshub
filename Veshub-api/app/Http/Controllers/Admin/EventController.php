<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $query = Event::with('user:id,name');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $events = $query->orderBy('event_date', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $events
        ], 200);
    }

    public function show($id)
    {
        $event = Event::with(['user:id,name', 'registrations'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $event
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:200',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:150',
            'event_date' => 'nullable|date',
            'registration_deadline' => 'nullable|date',
            'quota' => 'nullable|integer|min:0',
            'status' => 'nullable|in:open,closed,finished',
        ]);

        $event = Event::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'location' => $request->location,
            'event_date' => $request->event_date,
            'registration_deadline' => $request->registration_deadline,
            'quota' => $request->quota ?? 0,
            'status' => $request->status ?? 'open',
        ]);

        $event->load('user:id,name');

        return response()->json([
            'success' => true,
            'message' => 'Event berhasil ditambahkan.',
            'data' => $event
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:200',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:150',
            'event_date' => 'nullable|date',
            'registration_deadline' => 'nullable|date',
            'quota' => 'nullable|integer|min:0',
            'status' => 'nullable|in:open,closed,finished',
        ]);

        $event->update($request->only([
            'title', 'description', 'location', 'event_date',
            'registration_deadline', 'quota', 'status'
        ]));

        $event->load('user:id,name');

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

        $event->delete();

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
}
