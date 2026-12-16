<?php

namespace App\Queries;

use App\Models\Industry;
use App\Models\Skill;
use Illuminate\Database\Eloquent\Collection;

class IndustrySkillQuery
{
    /**
     * Tabel referensi industry kecil. Batasi agar query tidak tumbuh tanpa batas.
     */
    public function industries(): Collection
    {
        return Industry::query()
            ->orderBy('name')
            ->limit(100)
            ->get();
    }

    /**
     * Tabel referensi skill kecil. Batasi agar query tidak tumbuh tanpa batas.
     */
    public function skills(): Collection
    {
        return Skill::query()
            ->orderBy('name')
            ->limit(500)
            ->get();
    }
}
