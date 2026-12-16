<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Session extends Model
{
    protected $table = 'mentoring_sessions';

    use HasFactory, SoftDeletes;
    use ValidatesInvariants;

    protected $fillable = [
        'mentor_id',
        'mentee_id',
        'booked_slot_id',
        'topic',
        'message',
        'duration',
        'meeting_type',
        'meeting_link',
        'meeting_location',
        'status',
    ];

    protected $casts = [
        'duration' => 'integer',
    ];

    /**
     * Invariant domain: durasi sesi positif dan tipe meeting valid.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'duration' => ['required', 'integer', 'min:15', 'max:120'],
            'meeting_type' => ['required', 'in:online,offline'],
            'mentor_id' => ['required', 'integer', 'min:1'],
            'mentee_id' => ['required', 'integer', 'min:1'],
            'booked_slot_id' => ['required', 'integer', 'min:1'],
        ];
    }

    public function mentor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    public function mentee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentee_id');
    }

    public function bookedSlot(): BelongsTo
    {
        return $this->belongsTo(BookedSlot::class, 'booked_slot_id');
    }

    public function feedback(): HasOne
    {
        return $this->hasOne(Feedback::class, 'session_id');
    }
}
