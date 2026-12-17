<?php

namespace App\Services;

use App\Data\StoreJobApplicationData;
use App\Models\Job;
use App\Models\JobApplication;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class JobApplicationService
{
    /**
     * Simpan CV dan data lamaran.
     *
     * File CV dibersihkan jika transaksi database gagal.
     */
    public function store(
        Job $job,
        int $userId,
        StoreJobApplicationData $data
    ): JobApplication {
        $cvPath = $data->cv->storeAs(
            'applications/cv',
            Str::uuid().'.'.$data->cv->getClientOriginalExtension()
        );

        if (! $cvPath) {
            throw new RuntimeException('File CV gagal disimpan.');
        }

        try {
            return DB::transaction(function () use (
                $job,
                $userId,
                $data,
                $cvPath
            ) {
                return JobApplication::create([
                    'job_id' => $job->id,
                    'user_id' => $userId,
                    'full_name' => $data->fullName,
                    'email' => $data->email,
                    'phone' => $data->phone,
                    'cv_path' => $cvPath,
                    'cover_letter' => $data->coverLetter,
                    'portfolio_url' => $data->portfolioUrl,
                    'status' => 'pending',
                    'applied_at' => now(),
                ]);
            });
        } catch (Throwable $exception) {
            Storage::delete($cvPath);

            throw $exception;
        }
    }
}
