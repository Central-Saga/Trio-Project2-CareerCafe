<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambahkan CHECK constraint agar nilai numerik negatif tidak bisa
     * disimpan di database, meski aplikasi tidak melakukan validasi.
     */
    public function up(): void
    {
        $constraints = [
            'feedbacks' => [
                'feedbacks_rating_check' => 'rating BETWEEN 1 AND 5',
            ],
            'mentoring_sessions' => [
                'mentoring_sessions_duration_check' => 'duration > 0',
            ],
            'profiles' => [
                'profiles_experience_years_check' => 'experience_years IS NULL OR experience_years >= 0',
                'profiles_avg_rating_check' => 'avg_rating >= 0 AND avg_rating <= 5',
                'profiles_total_reviews_check' => 'total_reviews >= 0',
            ],
            'mentor_applications' => [
                'mentor_applications_experience_years_check' => 'experience_years >= 0',
            ],
            'mentor_application_documents' => [
                'mentor_application_documents_file_size_check' => 'file_size >= 0',
            ],
            'availabilities' => [
                'availabilities_day_of_week_check' => 'day_of_week >= 0 AND day_of_week <= 6',
                'availabilities_time_order_check' => 'end_time > start_time',
            ],
            'booked_slots' => [
                'booked_slots_time_order_check' => 'end_time > start_time',
            ],
        ];

        foreach ($constraints as $table => $tableConstraints) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            foreach ($tableConstraints as $name => $expression) {
                $exists = DB::selectOne(
                    'SELECT conname FROM pg_constraint WHERE conname = ?',
                    [$name]
                );

                if ($exists) {
                    continue;
                }

                DB::statement(
                    sprintf(
                        'ALTER TABLE %s ADD CONSTRAINT %s CHECK (%s)',
                        $table,
                        $name,
                        $expression
                    )
                );
            }
        }
    }

    public function down(): void
    {
        $constraints = [
            'feedbacks' => ['feedbacks_rating_check'],
            'mentoring_sessions' => ['mentoring_sessions_duration_check'],
            'profiles' => [
                'profiles_experience_years_check',
                'profiles_avg_rating_check',
                'profiles_total_reviews_check',
            ],
            'mentor_applications' => ['mentor_applications_experience_years_check'],
            'mentor_application_documents' => ['mentor_application_documents_file_size_check'],
            'availabilities' => [
                'availabilities_day_of_week_check',
                'availabilities_time_order_check',
            ],
            'booked_slots' => ['booked_slots_time_order_check'],
        ];

        foreach ($constraints as $table => $names) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            foreach ($names as $name) {
                DB::statement(
                    sprintf('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %s', $table, $name)
                );
            }
        }
    }
};
