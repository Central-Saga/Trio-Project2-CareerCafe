<?php

namespace App\Console\Commands;

use App\Services\SessionMaintenanceService;
use Illuminate\Console\Command;

class AutoCompleteSessions extends Command
{
    protected $signature = 'sessions:autocomplete';

    protected $description = 'Otomatis selesaikan sesi approved yang waktu end_time slot telah terlewati (PRD Section 30.3)';

    public function handle(SessionMaintenanceService $maintenanceService): int
    {
        $completedCount = $maintenanceService->autoCompleteSessions();

        $this->info("Memproses {$completedCount} sesi approved yang jadwalnya telah terlewati.");
        $this->info('Auto-complete selesai.');

        return Command::SUCCESS;
    }
}
