<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminMenteeControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_mentees(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        User::factory()->count(5)->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/admin/mentees');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Daftar mentee berhasil diambil.')
            ->assertJsonStructure([
                'data',
                'pagination' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);
    }

    public function test_admin_can_show_mentee_detail(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->getJson("/api/v1/admin/mentees/{$mentee->id}");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Detail mentee berhasil diambil.')
            ->assertJsonPath('data.id', $mentee->id);
    }

    public function test_admin_show_returns_404_for_missing_mentee(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/admin/mentees/999999');

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Mentee tidak ditemukan.');
    }

    public function test_non_admin_cannot_access_mentees(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($mentee);

        $response = $this->getJson('/api/v1/admin/mentees');

        $response->assertStatus(403)
            ->assertJsonPath('success', false);
    }
}
