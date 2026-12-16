<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_get_report(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/admin/reports');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Laporan admin berhasil diambil.')
            ->assertJsonStructure([
                'data' => [
                    'summary' => [
                        'total_mentors',
                        'active_mentors',
                        'total_mentees',
                        'active_mentees',
                        'total_sessions',
                        'pending_sessions',
                        'approved_sessions',
                        'completed_sessions',
                        'cancelled_sessions',
                        'total_applications',
                        'pending_applications',
                        'approved_applications',
                        'rejected_applications',
                        'total_feedback',
                        'average_rating',
                        'completion_rate',
                        'application_approval_rate',
                    ],
                    'session_status',
                    'application_status',
                    'monthly_trend',
                    'mentor_activity',
                ],
            ]);
    }

    public function test_non_admin_cannot_access_report(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($mentee);

        $response = $this->getJson('/api/v1/admin/reports');

        $response->assertStatus(403)
            ->assertJsonPath('success', false);
    }

    public function test_unauthenticated_cannot_access_report(): void
    {
        $response = $this->getJson('/api/v1/admin/reports');

        $response->assertStatus(401)
            ->assertJsonPath('success', false);
    }
}
