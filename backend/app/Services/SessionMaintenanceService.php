<?php

namespace App\Services;

use App\Models\Session;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class SessionMaintenanceService
{
    /**
     * Ubah request sesi pending > 48 jam menjadi expired dan kembalikan slot ke available.
     */
    public function expirePendingSessions(): int
    {
        $cutoff = Carbon::now('UTC')->subHours(48);
        $expiredCount = 0;

        Session::query()
            ->where('status', 'pending')
            ->where('created_at', '<', $cutoff)
            ->select('id')
            ->chunkById(100, function ($sessions) use ($cutoff, &$expiredCount): void {
                foreach ($sessions as $candidate) {
                    $expired = DB::transaction(function () use ($candidate, $cutoff): bool {
                        $session = Session::query()
                            ->whereKey($candidate->id)
                            ->where('status', 'pending')
                            ->where('created_at', '<', $cutoff)
                            ->lockForUpdate()
                            ->first();

                        if (! $session) {
                            return false;
                        }

                        $slot = $session->bookedSlot()
                            ->lockForUpdate()
                            ->first();

                        $session->update(['status' => 'expired']);

                        if ($slot?->status === 'pending') {
                            $slot->update(['status' => 'available']);
                        }

                        return true;
                    });

                    if ($expired) {
                        $expiredCount++;
                    }
                }
            });

        return $expiredCount;
    }

    /**
     * Otomatis selesaikan sesi approved yang waktu end_time slot telah terlewati.
     */
    public function autoCompleteSessions(): int
    {
        $now = Carbon::now('UTC');
        $todayStr = $now->toDateString();
        $currentTimeStr = $now->format('H:i:s');

        $completedCount = 0;

        $eligibleSessions = Session::query()
            ->where('status', 'approved')
            ->whereHas('bookedSlot', function ($query) use ($todayStr, $currentTimeStr) {
                $query->where('date', '<', $todayStr)
                    ->orWhere(function ($subQuery) use ($todayStr, $currentTimeStr) {
                        $subQuery->where('date', $todayStr)
                            ->where('end_time', '<=', $currentTimeStr);
                    });
            })
            ->select('id');

        $eligibleSessions->chunkById(100, function ($sessions) use (
            $todayStr,
            $currentTimeStr,
            &$completedCount
        ): void {
            foreach ($sessions as $candidate) {
                $completed = DB::transaction(function () use (
                    $candidate,
                    $todayStr,
                    $currentTimeStr
                ): bool {
                    $session = Session::query()
                        ->whereKey($candidate->id)
                        ->where('status', 'approved')
                        ->whereHas('bookedSlot', function ($query) use (
                            $todayStr,
                            $currentTimeStr
                        ) {
                            $query->where('date', '<', $todayStr)
                                ->orWhere(function ($subQuery) use (
                                    $todayStr,
                                    $currentTimeStr
                                ) {
                                    $subQuery->where('date', $todayStr)
                                        ->where('end_time', '<=', $currentTimeStr);
                                });
                        })
                        ->lockForUpdate()
                        ->first();

                    if (! $session) {
                        return false;
                    }

                    $session->update(['status' => 'completed']);

                    return true;
                });

                if ($completed) {
                    $completedCount++;
                }
            }
        });

        return $completedCount;
    }
}
