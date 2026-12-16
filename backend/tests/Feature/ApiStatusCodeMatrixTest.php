<?php

namespace Tests\Feature;

use App\Models\BookedSlot;
use App\Models\Job;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiStatusCodeMatrixTest extends TestCase
{
    use RefreshDatabase;

    public function test_matrix_get_list_returns_200(): void
    {
        $this->getJson('/api/v1/jobs')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data', 'pagination']);
    }

    public function test_matrix_get_missing_returns_404(): void
    {
        $this->getJson('/api/v1/jobs/999999')
            ->assertNotFound()
            ->assertJsonPath('success', false);
    }

    public function test_matrix_post_invalid_returns_422(): void
    {
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $job = Job::factory()->create(['is_active' => true]);

        Sanctum::actingAs($mentee);

        $this->postJson("/api/v1/jobs/{$job->id}/apply", [
            'full_name' => '',
            'email' => 'invalid',
            'phone' => '',
            'cover_letter' => '',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors']);
    }

    public function test_matrix_get_unauth_returns_401(): void
    {
        $this->getJson('/api/v1/me')
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_matrix_delete_missing_returns_404(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $this->deleteJson('/api/v1/posts/999999')
            ->assertNotFound()
            ->assertJsonPath('success', false);
    }

    public function test_matrix_post_create_returns_201(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/posts', [
            'title' => 'Test Post',
            'content' => 'This is a test post with sufficient length for validation.',
            'category' => 'Career Story',
        ])
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', 'Test Post');
    }

    public function test_matrix_delete_returns_204(): void
    {
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $post = Post::factory()->create([
            'user_id' => $user->id,
            'status' => 'published',
        ]);

        Sanctum::actingAs($user);

        $this->deleteJson("/api/v1/posts/{$post->id}")
            ->assertNoContent();

        $this->assertSoftDeleted('posts', ['id' => $post->id]);
    }

    public function test_matrix_slot_conflict_returns_409(): void
    {
        $mentor = User::factory()->create(['role' => 'mentor', 'status' => 'active']);
        $mentee = User::factory()->create(['role' => 'mentee', 'status' => 'active']);

        $slot = BookedSlot::factory()->create([
            'mentor_id' => $mentor->id,
            'status' => 'available',
            'date' => now()->addDay()->toDateString(),
            'start_time' => '10:00:00',
            'end_time' => '10:45:00',
        ]);

        Sanctum::actingAs($mentee);

        $this->postJson('/api/v1/sessions', [
            'booked_slot_id' => $slot->id,
            'topic' => 'Test',
            'message' => 'Message',
            'duration' => 45,
            'meeting_type' => 'online',
            'meeting_link' => 'https://meet.google.com',
        ])->assertCreated();

        $this->postJson('/api/v1/sessions', [
            'booked_slot_id' => $slot->id,
            'topic' => 'Test 2',
            'message' => 'Message 2',
            'duration' => 45,
            'meeting_type' => 'online',
            'meeting_link' => 'https://meet.google.com',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);
    }

    public function test_matrix_throttle_returns_429(): void
    {
        RateLimiter::clear('127.0.0.1');

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/login', [])
                ->assertStatus(422);
        }

        $this->postJson('/api/v1/login', [])
            ->assertStatus(429)
            ->assertJsonPath('success', false);
    }

    public function test_matrix_pagination_limits_result_size(): void
    {
        Job::factory()->count(25)->create(['is_active' => true]);

        $response = $this->getJson('/api/v1/jobs?per_page=10');

        $response
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(10, 'data')
            ->assertJsonStructure([
                'pagination' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);

        $this->assertSame(1, $response->json('pagination.current_page'));
        $this->assertSame(3, $response->json('pagination.last_page'));
        $this->assertSame(10, $response->json('pagination.per_page'));
        $this->assertSame(25, $response->json('pagination.total'));
    }

    public function test_matrix_filter_narrows_result_set(): void
    {
        Job::factory()->create([
            'is_active' => true,
            'title' => 'Laravel Developer',
            'company' => 'TechCorp',
        ]);
        Job::factory()->create([
            'is_active' => true,
            'title' => 'React Engineer',
            'company' => 'StartupXYZ',
        ]);

        $this->getJson('/api/v1/jobs?search=Laravel')
            ->assertOk()
            ->assertJsonPath('pagination.total', 1)
            ->assertJsonPath('data.0.title', 'Laravel Developer');
    }

    public function test_matrix_per_page_is_capped_at_100(): void
    {
        Job::factory()->count(3)->create(['is_active' => true]);

        $this->getJson('/api/v1/jobs?per_page=9999')
            ->assertOk()
            ->assertJsonPath('pagination.per_page', 100);
    }
}
