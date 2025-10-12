<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class AuthController extends Controller
{
    public function register(Request $request){
        try {
            $validated = $request->validate([
                'name'     => 'required|string|max:255',
                'email'    => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
            ]);

            // Create the user
            $user = User::create([
                'name'     => $validated['name'],
                'email'    => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            if (!$user) {
                throw new \Exception('Failed to create user');
            }

            // Assign role to user
            $user->assignRole('user');

            // Create token with role-based ability
            $token = $user->createToken('API Token', ['user'])->plainTextToken;

            return response()->json([
                'message'      => 'User registered successfully',
                'access_token' => $token,
                'token_type'   => 'Bearer',
                'user'         => $user->fresh()->only(['id', 'name', 'email', 'status']),
                'role'         => 'user',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Registration failed: ' . $e->getMessage()
            ], 500);
        }

    }

    public function agentRegister(Request $request){
        try {
            $validated = $request->validate([
                'name'     => 'required|string|max:255',
                'email'    => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
            ]);

            // Create the user
            $user = User::create([
                'name'     => $validated['name'],
                'email'    => $validated['email'],
                'password' => Hash::make($validated['password']),
                'status'   => 'pending',
            ]);

            if (!$user) {
                throw new \Exception('Failed to create user');
            }

            // Assign role to user
            $user->assignRole('agent');

            // Create token with role-based ability
            $token = $user->createToken('API Token', ['agent'])->plainTextToken;

            return response()->json([
                'message'      => 'User registered successfully',
                'access_token' => $token,
                'token_type'   => 'Bearer',
                'user'         => $user->fresh()->only(['id', 'name', 'email', 'status']),
                'role'         => 'agent',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Registration failed: ' . $e->getMessage()
            ], 500);
        }

    }

    public function login(Request $request){

        $request->validate([
            'email'    => 'required | email',
            'password' => 'required | string',
        ]);
        
        $user = User::where('email', $request->email)->first();
        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
        if ($user->status !== 'accepted') {
            return response()->json([
                'message' => 'Account is not active. Please contact support.'
            ], 403);
        }

        $roleAbility = $user->getRoleNames()->first();

        $token = $user->createToken('API Token', [$roleAbility])->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'role'         => $roleAbility,
        ]);

    }
        
    /**
     * Logout user (revoke current token)
     */
    public function logout(Request $request)
    {
        // Revoke the current access token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Successfully logged out'
        ], 200);
    }
    public function logoutAll(Request $request)
    {
        // Revoke all access tokens
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Successfully logged out from all devices'
        ], 200);
    }

    public function userRole(Request $request)
    {
        // Ensure the user is authenticated via Sanctum
        $user = $request->user();

        // Retrieve the first assigned role (assuming one role per user)
        $role = $user->getRoleNames()->first();

        return response()->json([
            'role' => $role,
        ], 200);
    }
    
}
