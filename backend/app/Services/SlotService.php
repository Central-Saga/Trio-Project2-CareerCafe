<?php

namespace App\Services;

use App\Data\SetAvailabilityData;
use App\Models\Availability;
use App\Models\User;
use App\Queries\SlotQuery;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class SlotService
{
    /**
     * TTL cache daftar mentor aktif (detik).
     */
    public const CACHE_TTL_SECONDS = 300;

    public function __construct(
        private readonly SlotQuery $slotQuery,
    ) {}

    /**
     * Mengganti template ketersediaan mentor dan menghasilkan slot
     * konkret untuk empat minggu ke depan.
     */
    public function setAvailability(
        User $mentor,
        SetAvailabilityData $data
    ): Collection {
        return DB::transaction(function () use ($mentor, $data) {
            Availability::query()
                ->where('mentor_id', $mentor->id)
                ->delete();

            $createdTemplates = collect();

            foreach ($data->availabilities as $slot) {
                $createdTemplates->push(
                    Availability::query()->create([
                        'mentor_id' => $mentor->id,
                        'day_of_week' => $slot->dayOfWeek,
                        'start_time' => $slot->startTime,
                        'end_time' => $slot->endTime,
                        'is_active' => true,
                    ])
                );
            }

            $this->generateConcreteSlotsForMentor(
                (int) $mentor->id,
                4
            );

            return $createdTemplates;
        });
    }

    /**
     * Menghasilkan slot konkret untuk seluruh mentor aktif.
     *
     * Cache dipakai untuk menghindari query mentor berulang pada scheduler.
     */
    public function generateConcreteSlotsForActiveMentors(int $weeks = 4): int
    {
        $mentors = Cache::remember(
            'slots.active_mentors',
            self::CACHE_TTL_SECONDS,
            fn (): Collection => $this->slotQuery->getActiveMentors()
        );

        $generated = 0;

        foreach ($mentors as $mentor) {
            $this->generateConcreteSlotsForMentor((int) $mentor->id, $weeks);
            $generated++;
        }

        return $generated;
    }

    /**
     * Menghasilkan slot konkret berdurasi 45 menit dari template aktif.
     */
    public function generateConcreteSlotsForMentor(
        int $mentorId,
        int $weeks = 4
    ): void {
        $templates = Availability::query()
            ->where('mentor_id', $mentorId)
            ->where('is_active', true)
            ->limit(SlotQuery::MAX_AVAILABILITY_TEMPLATES)
            ->get();

        if ($templates->isEmpty()) {
            return;
        }

        $startDate = Carbon::today('UTC');
        $endDate = Carbon::today('UTC')->addWeeks($weeks);

        for (
            $date = $startDate->copy();
            $date->lte($endDate);
            $date->addDay()
        ) {
            $matchingTemplates = $templates->where(
                'day_of_week',
                $date->dayOfWeek
            );

            foreach ($matchingTemplates as $template) {
                $startTime = $this->parseTime($template->start_time);
                $endTime = $this->parseTime($template->end_time);
                $currentStart = $startTime->copy();

                while ($currentStart->lt($endTime)) {
                    $currentEnd = $currentStart->copy()->addMinutes(45);

                    if ($currentEnd->gt($endTime)) {
                        break;
                    }

                    $dateString = $date->toDateString();
                    $startString = $currentStart->format('H:i:s');
                    $endString = $currentEnd->format('H:i:s');

                    DB::table('booked_slots')->insertOrIgnore([
                        'mentor_id' => $mentorId,
                        'date' => $dateString,
                        'start_time' => $startString,
                        'end_time' => $endString,
                        'status' => 'available',
                        'availability_id' => $template->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    $currentStart->addMinutes(45);
                }
            }
        }
    }

    /**
     * Mendukung format waktu H:i maupun H:i:s.
     */
    private function parseTime(string $time): Carbon
    {
        if (strlen($time) === 5) {
            $time .= ':00';
        }

        return Carbon::createFromFormat('!H:i:s', $time, 'UTC');
    }
}
