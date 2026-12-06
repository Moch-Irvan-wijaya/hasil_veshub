<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Division;
use Illuminate\Http\Request;

class DivisionController extends Controller
{
    public function index()
    {
        $divisions = Division::withCount('members')->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $divisions
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:divisions,name|max:100',
            'description' => 'nullable|string|max:500',
        ]);

        $division = Division::create($request->only(['name', 'description']));

        return response()->json([
            'success' => true,
            'message' => 'Divisi berhasil ditambahkan.',
            'data' => $division
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $division = Division::findOrFail($id);

        $request->validate([
            'name' => 'required|string|unique:divisions,name,' . $id . '|max:100',
            'description' => 'nullable|string|max:500',
        ]);

        $division->update($request->only(['name', 'description']));

        return response()->json([
            'success' => true,
            'message' => 'Divisi berhasil diperbarui.',
            'data' => $division
        ], 200);
    }

    public function destroy($id)
    {
        $division = Division::findOrFail($id);

        if ($division->members()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak bisa menghapus divisi yang masih memiliki anggota.'
            ], 422);
        }

        $division->delete();

        return response()->json([
            'success' => true,
            'message' => 'Divisi berhasil dihapus.'
        ], 200);
    }
}
