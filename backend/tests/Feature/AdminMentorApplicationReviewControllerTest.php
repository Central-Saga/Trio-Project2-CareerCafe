<?php

namespace Tests\Feature;

use App\Models\Industry;
use App\Models\MentorApplication;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminMentorApplicationReviewControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_approve_mentor_application(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        $application = MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
            'status' => 'pending',
        ]);
        Sanctum::actingAs($admin);

        $response = $this->patchJson("/api/v1/admin/mentor-applications/{$application->id}/approve");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Pengajuan mentor berhasil disetujui. User sekarang terdaftar sebagai mentor.');

        $application->refresh();
        $this->assertEquals('approved', $application->status);
        $this->assertEquals($admin->id, $application->reviewed_by);

        $user->refresh();
        $this->assertEquals('mentor', $user->role);
    }

    public function test_admin_can_reject_mentor_application(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        $application = MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
            'status' => 'pending',
        ]);
        Sanctum::actingAs($admin);

        $response = $this->patchJson("/api/v1/admin/mentor-applications/{$application->id}/reject", [
            'rejection_reason' => 'Dokumen tidak lengkap.',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Pengajuan mentor berhasil ditolak.');

        $application->refresh();
        $this->assertEquals('rejected', $application->status);
        $this->assertEquals($admin->id, $application->reviewed_by);
        $this->assertEquals('Dokumen tidak lengkap.', $application->rejection_reason);

        $user->refresh();
        $this->assertEquals('mentee', $user->role);
    }

    public function test_approve_returns_404_for_missing(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->patchJson('/api/v1/admin/mentor-applications/999999/approve');

        $response->assertStatus(404)
            ->assertJsonPath('success', false);
    }

    public function test_reject_returns_404_for_missing(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->patchJson('/api/v1/admin/mentor-applications/999999/reject', [
            'rejection_reason' => 'Alasan',
        ]);

        $response->assertStatus(404)
            ->assertJsonPath('success', false);
    }

    public function test_reject_requires_rejection_reason(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        $application = MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
            'status' => 'pending',
        ]);
        Sanctum::actingAs($admin);

        $response = $this->patchJson("/api/v1/admin/mentor-applications/{$application->id}/reject", []);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    public function test_non_admin_cannot_review(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        $application = MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
            'status' => 'pending',
        ]);
        Sanctum::actingAs($mentee);

        $response = $this->patchJson("/api/v1/admin/mentor-applications/{$application->id}/approve");

        $response->assertStatus(403)
            ->assertJsonPath('success', false);
    }
}
