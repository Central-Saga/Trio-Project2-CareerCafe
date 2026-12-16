<?php

namespace Tests\Feature;

use App\Models\Session;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminSessionControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_sessions(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Session::factory()->count(3)->create();
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/admin/sessions');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Daftar session admin berhasil diambil.')
            ->assertJsonStructure([
                'data',
                'stats',
                'pagination' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);
    }

    public function test_admin_can_show_session_detail(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $session = Session::factory()->create(['status' => 'pending']);
        Sanctum::actingAs($admin);

        $response = $this->getJson("/api/v1/admin/sessions/{$session->id}");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Detail session berhasil diambil.')
            ->assertJsonPath('data.id', $session->id);
    }

    public function test_admin_show_returns_404_for_missing_session(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/admin/sessions/999999');

        $response->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Session tidak ditemukan.');
    }

    public function test_admin_can_complete_session(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $session = Session::factory()->create(['status' => 'approved']);
        Sanctum::actingAs($admin);

        $response = $this->patchJson("/api/v1/admin/sessions/{$session->id}/complete");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Session berhasil ditandai sebagai selesai.')
            ->assertJsonPath('data.status', 'completed');

        $this->assertDatabaseHas('mentoring_sessions', ['id' => $session->id, 'status' => 'completed']);
    }

    public function test_admin_complete_returns_404_for_missing(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        Sanctum::actingAs($admin);

        $response = $this->patchJson('/api/v1/admin/sessions/999999/complete');

        $response->assertStatus(404)
            ->assertJsonPath('success', false);
    }

    public function test_non_admin_cannot_access_sessions(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($mentee);

        $response = $this->getJson('/api/v1/admin/sessions');

        $response->assertStatus(403)
            ->assertJsonPath('success', false);
    }
}
