<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Availability extends Model
{
    use HasFactory;
    use ValidatesInvariants;

    protected $fillable = [
        'mentor_id',
        'day_of_week',
        'start_time',
        'end_time',
        'is_active',
    ];

    protected $casts = [
        'day_of_week' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * Invariant domain: hari dan jam kerja harus valid.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'mentor_id' => ['required', 'integer', 'min:1'],
            'day_of_week' => ['required', 'integer', 'between:0,6'],
            'start_time' => ['required', 'regex:/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/'],
            'end_time' => ['required', 'regex:/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/', 'after:start_time'],
        ];
    }

    public function mentor()
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    public function bookedSlots()
    {
        return $this->hasMany(BookedSlot::class, 'availability_id');
    }
}
