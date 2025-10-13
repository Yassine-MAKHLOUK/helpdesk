<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\FAQController;
use App\Http\Controllers\TicketController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/register-agent', [AuthController::class, 'agentRegister']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/tickets', [TicketController::class, 'store']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/logout-all', [AuthController::class, 'logoutAll']);
    Route::get('/user-role', [AuthController::class, 'userRole']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/tickets',         [TicketController::class, 'myTickets']);
    Route::post('/tickets',         [TicketController::class, 'store']);
    Route::get('/tickets/{id}',    [TicketController::class, 'showMyTicket']);

    Route::apiResource('/faqs', FAQController::class)->only(['index', 'show']);
});

Route::middleware(['auth:sanctum', 'agent'])->group(function () {

    // Agent ticket management
    Route::apiResource('/agent/tickets', TicketController::class)->except(['destroy']);

    // Agent FAQ management
    Route::apiResource('/agent/faqs', FAQController::class)->only(['index', 'show']);

});

Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    // User management
    Route::get('/admin/users',         [AdminController::class, 'index']);
    Route::get('/admin/users/{id}',    [AdminController::class, 'show']);
    Route::post('/admin/users',        [AdminController::class, 'store']);
    Route::patch('/admin/users/{id}',    [AdminController::class, 'update']);
    Route::delete('/admin/users/{id}', [AdminController::class, 'destroy']);

    // Admin ticket management
    Route::apiResource('/admin/tickets', TicketController::class);

    // Admin FAQ management
    Route::apiResource('/admin/faqs', FAQController::class);
    
});

