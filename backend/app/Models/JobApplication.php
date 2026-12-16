<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class JobApplication extends Model
{
    use HasFactory, SoftDeletes;
    use ValidatesInvariants;

    protected $fillable = [
        'job_id',
        'user_id',
        'full_name',
        'email',
        'phone',
        'cv_path',
        'cover_letter',
        'portfolio_url',
        'status',
        'applied_at',
    ];

    protected $casts = [
        'applied_at' => 'datetime',
    ];

    /**
     * Invariant domain: job_id dan user_id harus valid.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'job_id' => ['required', 'integer', 'min:1'],
            'user_id' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * Lamaran ini untuk pekerjaan apa?
     */
    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class);
    }

    /**
     * Lamaran ini dibuat oleh user siapa?
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
