<?php

namespace Tests\Feature;

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseConstraintTest extends TestCase
{
    public function test_feedbacks_table_has_rating_check_constraint(): void
    {
        $constraint = DB::selectOne(
            "SELECT conname FROM pg_constraint WHERE conname = 'feedbacks_rating_check'"
        );

        $this->assertNotNull($constraint);
        $this->assertTrue(Schema::hasTable('feedbacks'));
    }

    public function test_profiles_table_has_numeric_check_constraints(): void
    {
        foreach ([
            'profiles_experience_years_check',
            'profiles_avg_rating_check',
            'profiles_total_reviews_check',
        ] as $name) {
            $constraint = DB::selectOne(
                'SELECT conname FROM pg_constraint WHERE conname = ?',
                [$name]
            );

            $this->assertNotNull($constraint, "Constraint {$name} belum ada.");
        }

        $this->assertTrue(Schema::hasTable('profiles'));
    }

    public function test_database_rejects_direct_negative_rating_insert(): void
    {
        $this->assertTrue(Schema::hasTable('feedbacks'));

        try {
            DB::table('feedbacks')->insert([
                'session_id' => 1,
                'mentor_id' => 1,
                'mentee_id' => 1,
                'rating' => -1,
                'comment' => 'Rating negatif harus ditolak database.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $this->fail('Expected QueryException untuk rating negatif.');
        } catch (QueryException $exception) {
            $this->assertInstanceOf(QueryException::class, $exception);
            $this->assertStringContainsString('feedbacks_rating_check', $exception->getMessage());
        }
    }
}
