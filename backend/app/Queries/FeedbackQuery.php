<?php

namespace App\Queries;

use App\Models\Feedback;
use App\Support\ApiPagination;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;

class FeedbackQuery
{
    /**
     * Ambil ulasan mentor beserta nama dan foto profil pemberi ulasan.
     */
    public function paginateForMentor(Request $request, int|string $mentorId): LengthAwarePaginator
    {
        return Feedback::with([
            'mentee:id,name',
            'mentee.profile:id,user_id,profile_photo',
        ])
            ->where('mentor_id', $mentorId)
            ->latest('id')
            ->paginate(ApiPagination::perPage($request));
    }
}
