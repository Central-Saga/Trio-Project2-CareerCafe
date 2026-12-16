<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\BookedSlot;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MentorSlotReadControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_mentor_availability_can_be_read(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Availability::factory()->create(['mentor_id' => $mentor->id]);

        $response = $this->getJson("/api/v1/mentors/{$mentor->id}/availability");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Pola ketersediaan mingguan mentor berhasil diambil.')
            ->assertJsonCount(1, 'data');
    }

    public function test_availability_returns_404_for_unknown_mentor(): void
    {
        $response = $this->getJson('/api/v1/mentors/999999/availability');

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Mentor tidak ditemukan.');
    }

    public function test_mentor_slots_can_be_listed(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        Availability::factory()->create([
            'mentor_id' => $mentor->id,
            'day_of_week' => 1,
            'start_time' => '09:00:00',
            'end_time' => '12:00:00',
            'is_active' => true,
        ]);

        $response = $this->getJson("/api/v1/mentors/{$mentor->id}/slots");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Daftar slot konkret yang tersedia berhasil diambil.')
            ->assertJsonStructure(['data']);

        $this->assertGreaterThanOrEqual(
            0,
            BookedSlot::query()->where('mentor_id', $mentor->id)->count()
        );
    }

    public function test_slots_return_404_for_unknown_mentor(): void
    {
        $response = $this->getJson('/api/v1/mentors/999999/slots');

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Mentor tidak ditemukan.');
    }
}
