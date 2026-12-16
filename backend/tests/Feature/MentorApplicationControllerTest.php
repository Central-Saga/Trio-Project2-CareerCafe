<?php

namespace Tests\Feature;

use App\Models\Industry;
use App\Models\MentorApplication;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MentorApplicationControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_mentee_can_list_own_applications(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
        ]);
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/v1/mentor-applications/my');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Riwayat pengajuan mentor berhasil diambil.')
            ->assertJsonCount(1, 'data');
    }

    public function test_mentee_can_submit_application(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        $skill = Skill::factory()->create(['name' => 'Laravel']);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/mentor-applications', [
            'full_name' => 'Test Mentor',
            'job_title' => 'Software Engineer',
            'company' => 'Example Company',
            'location' => 'Denpasar',
            'experience_years' => 5,
            'education' => 'Bachelor Degree',
            'industry_id' => $industry->id,
            'bio' => 'Experienced software engineer.',
            'motivation' => 'I want to help other developers.',
            'linkedin_url' => 'https://www.linkedin.com/in/test-mentor',
            'skills' => [$skill->id],
            'documents' => [
                UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
            ],
            'document_types' => ['work_experience'],
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Pengajuan mentor berhasil dikirim dan sedang menunggu review admin.')
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('mentor_applications', [
            'user_id' => $user->id,
            'status' => 'pending',
        ]);
    }

    public function test_submit_rejects_mismatched_document_count(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/mentor-applications', [
            'full_name' => 'Test Mentor',
            'job_title' => 'Software Engineer',
            'company' => 'Example Company',
            'location' => 'Denpasar',
            'experience_years' => 5,
            'education' => 'Bachelor Degree',
            'industry_id' => $industry->id,
            'bio' => 'Experienced software engineer.',
            'motivation' => 'I want to help other developers.',
            'linkedin_url' => 'https://www.linkedin.com/in/test-mentor',
            'skills' => [],
            'documents' => [
                UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
            ],
            'document_types' => ['work_experience', 'portfolio'],
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Data jenis dokumen tidak sesuai dengan jumlah file yang diunggah.');
    }

    public function test_non_mentee_cannot_submit_application(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Sanctum::actingAs($mentor);

        $response = $this->postJson('/api/v1/mentor-applications', [
            'full_name' => 'Test Mentor',
            'job_title' => 'Software Engineer',
            'company' => 'Example Company',
            'location' => 'Denpasar',
            'experience_years' => 5,
            'education' => 'Bachelor Degree',
            'bio' => 'Experienced software engineer.',
            'motivation' => 'I want to help other developers.',
            'linkedin_url' => 'https://www.linkedin.com/in/test-mentor',
            'skills' => [],
            'documents' => [],
            'document_types' => [],
        ]);

        $response->assertStatus(403)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Hanya mentee yang dapat mengajukan diri sebagai mentor.');
    }

    public function test_mentee_with_pending_application_cannot_submit_again(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $industry = Industry::factory()->create();
        MentorApplication::factory()->create([
            'user_id' => $user->id,
            'industry_id' => $industry->id,
            'status' => 'pending',
        ]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/mentor-applications', [
            'full_name' => 'Test Mentor',
            'job_title' => 'Software Engineer',
            'company' => 'Example Company',
            'location' => 'Denpasar',
            'experience_years' => 5,
            'education' => 'Bachelor Degree',
            'bio' => 'Experienced software engineer.',
            'motivation' => 'I want to help other developers.',
            'linkedin_url' => 'https://www.linkedin.com/in/test-mentor',
            'skills' => [],
            'documents' => [
                UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
            ],
            'document_types' => ['work_experience'],
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Kamu masih memiliki pengajuan mentor yang sedang menunggu review admin.');
    }
}
