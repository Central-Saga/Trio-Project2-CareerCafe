<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Feedback extends Model
{
    use HasFactory;
    use HasFactory, SoftDeletes;
    use ValidatesInvariants;

    protected $table = 'feedbacks';

    protected $fillable = [
        'session_id',
        'mentor_id',
        'mentee_id',
        'rating',
        'comment',
    ];

    protected $casts = [
        'rating' => 'integer',
    ];

    /**
     * Invariant domain: rating harus di rentang 1..5.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'rating' => ['required', 'integer', 'between:1,5'],
            'session_id' => ['required', 'integer', 'min:1'],
            'mentor_id' => ['required', 'integer', 'min:1'],
            'mentee_id' => ['required', 'integer', 'min:1'],
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(Session::class, 'session_id');
    }

    public function mentor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    public function mentee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentee_id');
    }
}
