<?php

namespace App\Http\Controllers\Api\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['Credenciais inválidas'],
            ]);
        }

        $request->session()->regenerate();

        $user = Auth::user();
        $userData = $user->toArray();
        $userData['roles'] = $user->getRoleNames();

        return response()->json([
            'message' => 'Login realizado com sucesso',
            'user' => $userData,
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout realizado com sucesso',
        ]);
    }

    public function me(Request $request)
    {
        $user = Auth::user();
        $userData = $user->toArray();
        $userData['roles'] = $user->getRoleNames();
        return response()->json($userData);
    }
}
