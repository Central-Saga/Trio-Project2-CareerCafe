<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobResource;
use App\Queries\JobQuery;
use App\Support\ApiPagination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    public function __construct(
        private readonly JobQuery $jobQuery
    ) {}

    public function index(Request $request): JsonResponse
    {
        $jobs = $this->jobQuery->paginate($request);

        return response()->json([
            'success' => true,
            'message' => 'Daftar lowongan berhasil diambil.',
            'data' => JobResource::collection($jobs->getCollection())
                ->resolve($request),
            'pagination' => ApiPagination::metadata($jobs),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $job = $this->jobQuery->findActive($id);

        if (! $job) {
            return response()->json([
                'success' => false,
                'message' => 'Lowongan tidak ditemukan.',
                'data' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail lowongan berhasil diambil.',
            'data' => JobResource::make($job)->resolve(request()),
        ]);
    }
}
