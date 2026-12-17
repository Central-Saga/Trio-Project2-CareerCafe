<?php

namespace App\Queries;

use App\Models\Availability;
use App\Models\BookedSlot;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class SlotQuery
{
    /**
     * Jumlah maksimum template ketersediaan yang diambil per mentor.
     */
    public const MAX_AVAILABILITY_TEMPLATES = 100;

    /**
     * Jumlah maksimum slot konkret yang diambil per rentang tanggal.
     */
    public const MAX_AVAILABLE_SLOTS = 500;

    /**
     * Mengambil mentor berdasarkan ID dan role.
     */
    public function findMentor(int $mentorId): ?User
    {
        return User::query()
            ->where('role', 'mentor')
            ->find($mentorId);
    }

    /**
     * Mengambil mentor aktif yang memiliki template ketersediaan.
     */
    public function getActiveMentors(): Collection
    {
        return User::query()
            ->where('role', 'mentor')
            ->where('status', 'active')
            ->orderBy('id')
            ->get();
    }

    /**
     * Mengambil template ketersediaan aktif milik mentor.
     */
    public function getAvailability(int $mentorId): Collection
    {
        return Availability::query()
            ->where('mentor_id', $mentorId)
            ->where('is_active', true)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->limit(self::MAX_AVAILABILITY_TEMPLATES)
            ->get();
    }

    /**
     * Mengambil slot yang tersedia pada rentang tanggal tertentu.
     */
    public function getAvailableSlots(
        int $mentorId,
        string $fromDate,
        string $toDate
    ): Collection {
        return BookedSlot::query()
            ->where('mentor_id', $mentorId)
            ->whereBetween('date', [$fromDate, $toDate])
            ->where('status', 'available')
            ->orderBy('date')
            ->orderBy('start_time')
            ->limit(self::MAX_AVAILABLE_SLOTS)
            ->get();
    }
}
