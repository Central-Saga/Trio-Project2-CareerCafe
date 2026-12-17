<?php

namespace App\Http\Controllers\Api\V1;

use App\Data\UpdateProfileData;
use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\ProfileOverviewResource;
use App\Http\Resources\UserResource;
use App\Services\ProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __construct(
        private readonly ProfileService $profileService
    ) {}

    public function getProfile(Request $request): JsonResponse
    {
        $user = $this->profileService->getProfile($request->user());

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diambil.',
            'data' => ProfileOverviewResource::make($user)->resolve($request),
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $data = new UpdateProfileData(
            name: $request->validated('name'),
            bio: $request->validated('bio'),
            location: $request->validated('location'),
            linkedinUrl: $request->validated('linkedin_url'),
            timezone: $request->validated('timezone'),
            jobTitle: $request->validated('job_title'),
            company: $request->validated('company'),
            industryId: $request->validated('industry_id'),
            experienceYears: $request->validated('experience_years'),
            education: $request->validated('education'),
            skills: $request->validated('skills'),
        );

        $user = $this->profileService->updateProfile(
            $request->user(),
            $data
        );

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui.',
            'data' => UserResource::make($user)->resolve($request),
        ]);
    }
}
