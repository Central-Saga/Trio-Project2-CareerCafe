<?php

namespace App\Console\Commands;

use App\Services\SessionMaintenanceService;
use Illuminate\Console\Command;

class ExpirePendingSessions extends Command
{
    protected $signature = 'sessions:expire';

    protected $description = 'Ubah request sesi pending > 48 jam menjadi expired dan kembalikan slot ke available (PRD Section 30.1)';

    public function handle(SessionMaintenanceService $maintenanceService): int
    {
        $expiredCount = $maintenanceService->expirePendingSessions();

        $this->info("Memproses {$expiredCount} sesi pending yang melebihi batas 48 jam.");
        $this->info('Pemeriksaan selesai.');

        return Command::SUCCESS;
    }
}
