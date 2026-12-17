<?php

namespace App\Services;

use App\Data\StorePostData;
use App\Data\UpdatePostData;
use App\Models\Post;
use App\Models\User;

class PostService
{
    public function create(User $user, StorePostData $data): Post
    {
        $post = Post::query()->create([
            'user_id' => $user->id,
            'title' => $data->title,
            'content' => $data->content,
            'category' => $data->category,
            'status' => 'published',
        ]);

        return $post->load([
            'user:id,name,role',
            'user.profile:id,user_id,profile_photo,job_title,company',
        ]);
    }

    public function update(Post $post, UpdatePostData $data): Post
    {
        $changes = array_filter([
            'title' => $data->title,
            'content' => $data->content,
            'category' => $data->category,
        ], static fn (?string $value): bool => $value !== null);

        if ($changes !== []) {
            $post->update($changes);
        }

        return $post->fresh([
            'user:id,name,role',
            'user.profile',
        ]);
    }

    public function delete(Post $post): void
    {
        $post->delete();
    }
}
