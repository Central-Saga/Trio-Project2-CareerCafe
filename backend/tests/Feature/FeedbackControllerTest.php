<?php

namespace Tests\Feature;

use App\Models\Feedback;
use App\Models\Session;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FeedbackControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_mentee_can_store_feedback(): void
    {
        $session = Session::factory()->create(['status' => 'completed']);
        Sanctum::actingAs($session->mentee);

        $response = $this->postJson("/api/v1/sessions/{$session->id}/feedback", [
            'rating' => 5,
            'comment' => 'Mantor sangat membantu.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Terima kasih, ulasan dan rating berhasil disimpan.')
            ->assertJsonPath('data.rating', 5);

        $this->assertDatabaseHas('feedbacks', [
            'session_id' => $session->id,
            'rating' => 5,
        ]);
    }

    public function test_store_feedback_returns_404_for_missing_session(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($mentee);

        $response = $this->postJson('/api/v1/sessions/999999/feedback', [
            'rating' => 5,
            'comment' => 'Ulasan.',
        ]);

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Sesi tidak ditemukan.');
    }

    public function test_store_feedback_rejects_invalid_rating(): void
    {
        $session = Session::factory()->create(['status' => 'completed']);
        Sanctum::actingAs($session->mentee);

        $response = $this->postJson("/api/v1/sessions/{$session->id}/feedback", [
            'rating' => 9,
            'comment' => 'Rating di luar batas.',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    public function test_mentor_feedbacks_can_be_listed(): void
    {
        $session = Session::factory()->create(['status' => 'completed']);
        Feedback::factory()->create([
            'session_id' => $session->id,
            'mentor_id' => $session->mentor_id,
            'mentee_id' => $session->mentee_id,
            'rating' => 4,
        ]);

        $response = $this->getJson("/api/v1/mentors/{$session->mentor_id}/feedbacks");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Daftar ulasan mentor berhasil diambil.')
            ->assertJsonCount(1, 'data');
    }
}
