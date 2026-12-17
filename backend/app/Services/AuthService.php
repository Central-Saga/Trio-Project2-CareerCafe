<?php

namespace App\Services;

use App\Data\LoginData;
use App\Data\RegisterData;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use RuntimeException;

class AuthService
{
    /**
     * Mendaftarkan pengguna dan membuat profil.
     */
    public function register(RegisterData $data): User
    {
        return DB::transaction(function () use ($data): User {
            $user = User::query()->create([
                'name' => $data->name,
                'email' => $data->email,
                'password' => Hash::make($data->password),
            ]);

            /*
             * Role dan status tidak fillable demi keamanan mass assignment.
             * Nilai ini hanya berasal dari RegisterRequest (mentee/mentor)
             * sehingga ditulis eksplisit lewat forceFill.
             */
            $user->forceFill([
                'role' => $data->role,
                'status' => 'active',
            ])->save();

            $user->profile()->create([
                'timezone' => 'Asia/Jakarta',
                'avg_rating' => 0.00,
                'total_reviews' => 0,
            ]);

            return $user->load('profile');
        });
    }

    /**
     * Memeriksa kredensial login.
     *
     * @throws RuntimeException Jika kredensial salah atau akun nonaktif.
     */
    public function login(LoginData $data): User
    {
        $user = User::query()
            ->with(['profile.industry', 'skills'])
            ->where('email', $data->email)
            ->first();

        if (
            ! $user ||
            ! Hash::check($data->password, $user->password)
        ) {
            throw new RuntimeException(
                'Email atau kata sandi tidak sesuai.',
                401
            );
        }

        if ($user->status === 'inactive') {
            throw new RuntimeException(
                'Akun Anda sedang dinonaktifkan.',
                403
            );
        }

        return $user;
    }

    /**
     * Mencabut token yang sedang digunakan.
     */
    public function logout(User $user): void
    {
        $currentToken = $user->currentAccessToken();

        if ($currentToken instanceof PersonalAccessToken) {
            $currentToken->delete();
        }
    }

    /**
     * Mencabut seluruh token pengguna.
     */
    public function logoutAll(User $user): void
    {
        $user->tokens()->delete();

        DB::table(config('session.table', 'sessions'))
            ->where('user_id', $user->getKey())
            ->delete();
    }

    /**
     * Mengambil data pengguna beserta profil dan skills.
     */
    public function currentUser(User $user): User
    {
        return $user->load([
            'profile.industry',
            'skills',
        ]);
    }
}
