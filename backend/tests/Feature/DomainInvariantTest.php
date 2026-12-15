<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\BookedSlot;
use App\Models\Feedback;
use App\Models\Profile;
use App\Models\Session;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class DomainInvariantTest extends TestCase
{
    use RefreshDatabase;

    public function test_feedback_rejects_negative_rating(): void
    {
        $session = Session::factory()->create();

        $this->expectException(ValidationException::class);

        Feedback::create([
            'session_id' => $session->id,
            'mentor_id' => $session->mentor_id,
            'mentee_id' => $session->mentee_id,
            'rating' => -1,
            'comment' => 'Rating negatif harus ditolak.',
        ]);
    }

    public function test_feedback_rejects_rating_above_five(): void
    {
        $session = Session::factory()->create();

        $this->expectException(ValidationException::class);

        Feedback::create([
            'session_id' => $session->id,
            'mentor_id' => $session->mentor_id,
            'mentee_id' => $session->mentee_id,
            'rating' => 6,
            'comment' => 'Rating di atas 5 harus ditolak.',
        ]);
    }

    public function test_session_rejects_non_positive_duration(): void
    {
        $session = Session::factory()->create();
        $slot = BookedSlot::factory()->create();

        $this->expectException(ValidationException::class);

        Session::create([
            'mentor_id' => $session->mentor_id,
            'mentee_id' => $session->mentee_id,
            'booked_slot_id' => $slot->id,
            'topic' => 'Topik',
            'message' => 'Pesan',
            'duration' => -45,
            'meeting_type' => 'online',
            'status' => 'pending',
        ]);
    }

    public function test_profile_rejects_negative_experience_years(): void
    {
        $profile = Profile::factory()->create();

        $this->expectException(ValidationException::class);

        $profile->update(['experience_years' => -5]);
    }

    public function test_profile_rejects_negative_total_reviews(): void
    {
        $profile = Profile::factory()->create();

        $this->expectException(ValidationException::class);

        $profile->update(['total_reviews' => -1]);
    }

    public function test_profile_rejects_rating_above_five(): void
    {
        $profile = Profile::factory()->create();

        $this->expectException(ValidationException::class);

        $profile->update(['avg_rating' => 9]);
    }

    public function test_booked_slot_rejects_end_time_before_start_time(): void
    {
        $slot = BookedSlot::factory()->create();

        $this->expectException(ValidationException::class);

        BookedSlot::create([
            'mentor_id' => $slot->mentor_id,
            'date' => '2030-02-01',
            'start_time' => '15:00:00',
            'end_time' => '14:00:00',
            'status' => 'available',
        ]);
    }

    public function test_availability_rejects_invalid_day_of_week(): void
    {
        $availability = Availability::factory()->create();

        $this->expectException(ValidationException::class);

        Availability::create([
            'mentor_id' => $availability->mentor_id,
            'day_of_week' => -1,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'is_active' => true,
        ]);
    }

    public function test_invalid_domain_value_returns_422_on_api_boundary(): void
    {
        $session = Session::factory()->create();

        $response = $this->actingAs($session->mentee)->postJson(
            "/api/v1/sessions/{$session->id}/feedback",
            [
                'rating' => -1,
                'comment' => 'Rating negatif.',
            ],
        );

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['message', 'errors']);
    }
}
