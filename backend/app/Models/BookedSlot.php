<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BookedSlot extends Model
{
    use HasFactory;
    use ValidatesInvariants;

    protected $fillable = [
        'mentor_id',
        'date',
        'start_time',
        'end_time',
        'status',
        'availability_id',
    ];

    protected $casts = [
        'date' => 'date:Y-m-d',
    ];

    /**
     * Invariant domain: slot harus punya mentor dan waktu valid.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'mentor_id' => ['required', 'integer', 'min:1'],
            'date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i:s'],
            'end_time' => ['required', 'date_format:H:i:s', 'after:start_time'],
            'status' => ['required', 'in:available,pending,booked'],
        ];
    }

    public function mentor()
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    public function availability()
    {
        return $this->belongsTo(Availability::class, 'availability_id');
    }

    public function session()
    {
        return $this->hasOne(Session::class, 'booked_slot_id');
    }
}
