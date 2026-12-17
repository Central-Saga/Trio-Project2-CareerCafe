<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IdempotencyMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    public function test_idempotent_post_returns_cached_response_on_same_key(): void
    {
        $user = User::factory()->create(['role' => 'mentee']);
        $token = $user->createToken('test')->plainTextToken;

        $headers = [
            'Authorization' => "Bearer {$token}",
            'Idempotency-Key' => 'test-key-123',
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ];

        $payload = [
            'title' => 'Test Post',
            'content' => 'Content for test post here',
            'category' => 'Career Story',
        ];

        $first = $this->postJson('/api/v1/posts', $payload, $headers);
        $first->assertStatus(201);
        $firstData = $first->json('data');
        $firstId = $firstData['id'];

        $second = $this->postJson('/api/v1/posts', $payload, $headers);
        $second->assertStatus(201);
        $secondData = $second->json('data');
        $secondId = $secondData['id'];

        $this->assertSame($firstId, $secondId);
        $this->assertSame('true', $second->headers->get('Idempotency-Replayed'));
    }

    public function test_different_idempotency_key_creates_new_post(): void
    {
        $user = User::factory()->create(['role' => 'mentee']);
        $token = $user->createToken('test')->plainTextToken;

        $headers = [
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ];

        $first = $this->postJson('/api/v1/posts', [
            'title' => 'Post 1',
            'content' => 'Content number one',
            'category' => 'Career Story',
        ], ['Idempotency-Key' => 'key-1'] + $headers);

        $first->assertStatus(201);
        $firstId = $first->json('data.id');

        $second = $this->postJson('/api/v1/posts', [
            'title' => 'Post 2',
            'content' => 'Content number two',
            'category' => 'Career Story',
        ], ['Idempotency-Key' => 'key-2'] + $headers);

        $second->assertStatus(201);
        $secondId = $second->json('data.id');

        $this->assertNotSame($firstId, $secondId);
    }

    public function test_post_without_idempotency_key_works_normally(): void
    {
        $user = User::factory()->create(['role' => 'mentee']);
        $token = $user->createToken('test')->plainTextToken;

        $first = $this->postJson('/api/v1/posts', [
            'title' => 'Post without key',
            'content' => 'No idempotency key present',
            'category' => 'Career Story',
        ], [
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ]);

        $first->assertStatus(201);

        $second = $this->postJson('/api/v1/posts', [
            'title' => 'Another post without key',
            'content' => 'Still no key used here',
            'category' => 'Career Story',
        ], [
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ]);

        $second->assertStatus(201);
        $this->assertNotSame($first->json('data.id'), $second->json('data.id'));
    }
}