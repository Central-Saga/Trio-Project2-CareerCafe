<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileMediaControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_upload_profile_photo(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/profile/photo', [
            'photo' => UploadedFile::fake()->create('avatar.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Foto profil berhasil diunggah.')
            ->assertJsonPath('data.profile_photo', $response->json('data.profile_photo'));

        $this->assertNotNull($response->json('data.profile_photo'));
        $this->assertDatabaseHas('profiles', ['user_id' => $user->id]);
    }

    public function test_user_can_delete_profile_photo(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $user->profile()->create([
            'profile_photo' => 'avatars/avatar.jpg',
            'cover_photo' => null,
        ]);
        Sanctum::actingAs($user);

        $response = $this->deleteJson('/api/v1/profile/photo');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Foto profil berhasil dihapus.')
            ->assertJsonPath('data.profile_photo', null);

        $this->assertDatabaseHas('profiles', [
            'user_id' => $user->id,
            'profile_photo' => null,
        ]);
    }

    public function test_user_can_upload_profile_cover(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/profile/cover', [
            'cover' => UploadedFile::fake()->create('cover.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Background profil berhasil diunggah.')
            ->assertJsonPath('data.cover_photo', $response->json('data.cover_photo'));

        $this->assertNotNull($response->json('data.cover_photo'));
    }

    public function test_user_can_delete_profile_cover(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        $user->profile()->create([
            'profile_photo' => null,
            'cover_photo' => 'covers/cover.jpg',
        ]);
        Sanctum::actingAs($user);

        $response = $this->deleteJson('/api/v1/profile/cover');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Background profil berhasil dihapus.')
            ->assertJsonPath('data.cover_photo', null);

        $this->assertDatabaseHas('profiles', [
            'user_id' => $user->id,
            'cover_photo' => null,
        ]);
    }

    public function test_upload_photo_requires_image_mime_type(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'mentee', 'status' => 'active']);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/profile/photo', [
            'photo' => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }
}
