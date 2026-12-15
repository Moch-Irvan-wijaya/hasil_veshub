<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\RegisterController;

use App\Http\Controllers\Public\EventController as PublicEventController;
use App\Http\Controllers\Public\InfoController;
use App\Http\Controllers\Public\NewsController as PublicNewsController;
use App\Http\Controllers\Public\OrderController as PublicOrderController;
use App\Http\Controllers\Public\ProductController as PublicProductController;

use App\Http\Controllers\Member\EventRegistrationController;
use App\Http\Controllers\Member\OrderController as MemberOrderController;
use App\Http\Controllers\Member\ProfileController;

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DivisionController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\MemberController;
use App\Http\Controllers\Admin\NewsController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\OrganizationController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProductSizeController;
use App\Http\Controllers\Admin\RegistrationController;
use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\UploadController;

/*
|--------------------------------------------------------------------------
| PUBLIC (pengunjung, tanpa login)
|--------------------------------------------------------------------------
*/
// Batas 5x/menit per IP supaya kata sandi tidak bisa ditebak beruntun (brute force)
Route::post('/register', [RegisterController::class, 'register'])->middleware('throttle:5,1,auth-register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1,auth-login');

Route::get('/stats', [InfoController::class, 'stats']);
Route::get('/organization', [InfoController::class, 'organization']);
Route::get('/divisions', [InfoController::class, 'divisions']);

Route::get('/news', [PublicNewsController::class, 'index']);
Route::get('/news/{id}', [PublicNewsController::class, 'show']);

Route::get('/events', [PublicEventController::class, 'index']);
Route::get('/events/{id}', [PublicEventController::class, 'show']);
Route::post('/events/{id}/register-participant', [PublicEventController::class, 'registerParticipant']);

Route::get('/products', [PublicProductController::class, 'index']);
Route::get('/products/{id}', [PublicProductController::class, 'show']);

// Batas per IP: buat pesanan 3x/menit, cek & upload bukti 10x/menit (cegah spam dan tebak kode)
Route::post('/orders', [PublicOrderController::class, 'store'])->middleware('throttle:3,1,orders-create');
Route::middleware('throttle:10,1,orders-check')->group(function () {
    Route::get('/orders/{code}', [PublicOrderController::class, 'show']);
    Route::post('/orders/{code}/payment', [PublicOrderController::class, 'uploadPayment']);
});

/*
|--------------------------------------------------------------------------
| TERPROTEKSI (butuh token Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);

    // ---------------- ADMIN ----------------
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/members', [MemberController::class, 'index']);
        Route::post('/members/{id}/approve', [MemberController::class, 'approve']);
        Route::post('/members/{id}/reject', [MemberController::class, 'reject']);

        Route::get('/organization', [OrganizationController::class, 'show']);
        Route::put('/organization', [OrganizationController::class, 'update']);

        Route::get('/divisions', [DivisionController::class, 'index']);
        Route::post('/divisions', [DivisionController::class, 'store']);
        Route::put('/divisions/{id}', [DivisionController::class, 'update']);
        Route::delete('/divisions/{id}', [DivisionController::class, 'destroy']);

        Route::get('/news', [NewsController::class, 'index']);
        Route::get('/news/{id}', [NewsController::class, 'show']);
        Route::post('/news', [NewsController::class, 'store']);
        Route::put('/news/{id}', [NewsController::class, 'update']);
        Route::delete('/news/{id}', [NewsController::class, 'destroy']);
        Route::post('/news/{id}/publish', [NewsController::class, 'publish']);

        Route::get('/events', [EventController::class, 'index']);
        Route::get('/events/{id}', [EventController::class, 'show']);
        Route::post('/events', [EventController::class, 'store']);
        Route::put('/events/{id}', [EventController::class, 'update']);
        Route::delete('/events/{id}', [EventController::class, 'destroy']);
        Route::post('/events/{id}/close', [EventController::class, 'close']);
        Route::post('/events/{id}/finish', [EventController::class, 'finish']);

        Route::get('/products', [ProductController::class, 'index']);
        Route::get('/products/{id}', [ProductController::class, 'show']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);
        Route::post('/products/{id}/sizes', [ProductController::class, 'addSize']);
        Route::put('/products/{id}/sizes/{sizeId}', [ProductSizeController::class, 'update']);
        Route::delete('/products/{id}/sizes/{sizeId}', [ProductController::class, 'removeSize']);

        Route::get('/registrations', [RegistrationController::class, 'index']);
        Route::post('/registrations/{id}/approve', [RegistrationController::class, 'approve']);
        Route::post('/registrations/{id}/reject', [RegistrationController::class, 'reject']);

        Route::get('/orders', [AdminOrderController::class, 'index']);
        Route::get('/orders/{id}', [AdminOrderController::class, 'show']);
        Route::post('/orders/{id}/validate-payment', [AdminOrderController::class, 'validatePayment']);
        Route::post('/orders/{id}/pickup', [AdminOrderController::class, 'confirmPickup']);

        Route::post('/uploads/image', [UploadController::class, 'image']);

        Route::get('/accounts', [AccountController::class, 'index']);
        Route::post('/accounts', [AccountController::class, 'store']);
        Route::put('/accounts/{id}', [AccountController::class, 'update']);
        Route::post('/accounts/{id}/reset-password', [AccountController::class, 'resetPassword']);
        Route::delete('/accounts/{id}', [AccountController::class, 'destroy']);
    });

    // ---------------- ANGGOTA (Approved) ----------------
    Route::middleware('member')->prefix('member')->group(function () {
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::post('/profile', [ProfileController::class, 'update']);

        Route::post('/events/{id}/register-committee', [EventRegistrationController::class, 'registerCommittee']);
        Route::get('/my-registrations', [EventRegistrationController::class, 'myRegistrations']);

        Route::post('/orders', [MemberOrderController::class, 'store']);
        Route::get('/orders', [MemberOrderController::class, 'index']);
        Route::get('/orders/{id}', [MemberOrderController::class, 'show']);
        Route::post('/orders/{id}/payment', [MemberOrderController::class, 'uploadPayment']);
    });
});