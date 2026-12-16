<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SlotControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_mentor_can_set_availability(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Sanctum::actingAs($mentor);

        $response = $this->postJson('/api/v1/availability', [
            'availabilities' => [
                [
                    'day_of_week' => 1,
                    'start_time' => '09:00',
                    'end_time' => '12:00',
                    'is_active' => true,
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Pola ketersediaan berhasil disimpan dan slot konkret telah dibuat.')
            ->assertJsonCount(1, 'data');

        $this->assertDatabaseHas('availabilities', [
            'mentor_id' => $mentor->id,
            'day_of_week' => 1,
        ]);
    }

    public function test_availability_replaces_existing_templates(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Availability::factory()->create(['mentor_id' => $mentor->id]);
        Sanctum::actingAs($mentor);

        $response = $this->postJson('/api/v1/availability', [
            'availabilities' => [
                [
                    'day_of_week' => 3,
                    'start_time' => '10:00',
                    'end_time' => '15:00',
                    'is_active' => true,
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data');

        $this->assertSame(1, Availability::query()->where('mentor_id', $mentor->id)->count());
        $this->assertDatabaseHas('availabilities', [
            'mentor_id' => $mentor->id,
            'day_of_week' => 3,
        ]);
    }

    public function test_non_mentor_cannot_set_availability(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($mentee);

        $response = $this->postJson('/api/v1/availability', [
            'availabilities' => [
                [
                    'day_of_week' => 1,
                    'start_time' => '09:00',
                    'end_time' => '12:00',
                    'is_active' => true,
                ],
            ],
        ]);

        $response->assertStatus(403)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Hanya mentor yang dapat mengatur ketersediaan.');
    }

    public function test_mentor_availability_requires_valid_payload(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Sanctum::actingAs($mentor);

        $response = $this->postJson('/api/v1/availability', [
            'availabilities' => [],
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }
}
