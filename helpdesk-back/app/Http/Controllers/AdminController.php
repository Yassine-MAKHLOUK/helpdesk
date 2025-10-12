<?php

namespace App\Http\Controllers;

use App\Http\Requests\admin\StoreUserRequest;
use App\Http\Requests\admin\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
     // List all users
    public function index(Request $request): JsonResponse
    {
        $users = User::with('roles')->paginate($request->get('per_page', 15));
        return response()->json($users);
    }

    // Retrieve single user
    public function show(int $id): JsonResponse
    {
        $user = User::with('roles')->findOrFail($id);
        return response()->json($user);
    }

    // Create new user
    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);
        $user->syncRoles($request->input('roles', ['user']));
        return response()->json($user->load('roles'), 201);
    }

    // Update existing user
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $data = $request->validated();
        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }
        $user->update($data);
        if ($request->has('roles')) {
            $user->syncRoles($request->input('roles'));
        }
        return response()->json($user->load('roles'));
    }

    // Delete user
    public function destroy(int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(null, 204);
    }
}
