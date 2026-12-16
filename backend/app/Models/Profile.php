<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    use HasFactory;
    use ValidatesInvariants;

    protected $fillable = [
        'user_id',
        'industry_id',
        'profile_photo',
        'cover_photo',
        'bio',
        'location',
        'job_title',
        'company',
        'experience_years',
        'education',
        'linkedin_url',
        'timezone',
        'avg_rating',
        'total_reviews',
    ];

    protected $casts = [
        'avg_rating' => 'decimal:2',
        'total_reviews' => 'integer',
        'experience_years' => 'integer',
    ];

    /**
     * Invariant domain: pengalaman dan rating tidak boleh negatif.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:60'],
            'avg_rating' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'total_reviews' => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function industry(): BelongsTo
    {
        return $this->belongsTo(Industry::class, 'industry_id');
    }
}
