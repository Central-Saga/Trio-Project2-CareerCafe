<?php

namespace Tests\Feature;

use App\Models\Job;
use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class JobApplicationControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_mentee_can_list_own_applications(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $job = Job::factory()->create();
        JobApplication::factory()->create([
            'user_id' => $user->id,
            'job_id' => $job->id,
        ]);
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/v1/applications');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Daftar lamaran berhasil diambil.')
            ->assertJsonCount(1, 'data');
    }

    public function test_mentee_can_apply_to_job(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $job = Job::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson("/api/v1/jobs/{$job->id}/apply", [
            'full_name' => 'Test Applicant',
            'email' => 'applicant@example.test',
            'cv' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
            'cover_letter' => 'I am interested in this role.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Lamaran berhasil dikirim.')
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('job_applications', [
            'user_id' => $user->id,
            'job_id' => $job->id,
        ]);
    }

    public function test_non_mentee_cannot_list_applications(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Sanctum::actingAs($mentor);

        $response = $this->getJson('/api/v1/applications');

        $response->assertStatus(403)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Hanya mentee yang dapat melihat daftar lamaran pekerjaan.');
    }

    public function test_apply_returns_404_for_missing_job(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/jobs/999999/apply', [
            'full_name' => 'Test Applicant',
            'email' => 'applicant@example.test',
            'cv' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
        ]);

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Lowongan pekerjaan tidak ditemukan.');
    }

    public function test_duplicate_application_is_rejected(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $job = Job::factory()->create();
        JobApplication::factory()->create([
            'user_id' => $user->id,
            'job_id' => $job->id,
        ]);
        Sanctum::actingAs($user);

        $response = $this->postJson("/api/v1/jobs/{$job->id}/apply", [
            'full_name' => 'Test Applicant',
            'email' => 'applicant@example.test',
            'cv' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Kamu sudah pernah melamar pekerjaan ini.');
    }

    public function test_apply_requires_cv(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $job = Job::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson("/api/v1/jobs/{$job->id}/apply", [
            'full_name' => 'Test Applicant',
            'email' => 'applicant@example.test',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Validasi gagal.')
            ->assertJsonPath('errors.cv.0', 'CV wajib diunggah.');
    }
}
