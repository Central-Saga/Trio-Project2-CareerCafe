<?php

namespace App\Queries;

use App\Models\Job;
use App\Support\ApiPagination;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;

class JobQuery
{
    public function paginate(Request $request): LengthAwarePaginator
    {
        $query = Job::query()
            ->where('is_active', true);

        if ($request->filled('search')) {
            $search = '%'.$request->input('search').'%';
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', $search)
                    ->orWhere('company', 'ilike', $search);
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        return $query
            ->orderByDesc('posted_at')
            ->orderByDesc('id')
            ->paginate(ApiPagination::perPage($request));
    }

    public function findActive(int $id): ?Job
    {
        return Job::query()
            ->where('is_active', true)
            ->find($id);
    }
}
