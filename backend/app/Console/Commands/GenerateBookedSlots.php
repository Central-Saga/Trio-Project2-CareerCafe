<?php

namespace App\Console\Commands;

use App\Services\SlotService;
use Illuminate\Console\Command;

class GenerateBookedSlots extends Command
{
    protected $signature = 'slots:generate {--weeks=4 : Jumlah minggu ke depan untuk generate slot}';

    protected $description = 'Generate slot konkret 2-4 minggu ke depan dari template availabilities (PRD Section 23)';

    public function handle(SlotService $slotService): int
    {
        $weeks = filter_var($this->option('weeks'), FILTER_VALIDATE_INT);

        if ($weeks === false || $weeks < 1) {
            $this->error('Opsi --weeks harus berupa bilangan bulat positif.');

            return Command::FAILURE;
        }

        $mentorCount = $slotService->generateConcreteSlotsForActiveMentors($weeks);

        $this->info("Slot berhasil di-generate untuk {$mentorCount} mentor selama {$weeks} minggu.");

        return Command::SUCCESS;
    }
}
