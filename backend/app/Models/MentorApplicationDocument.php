<?php

namespace App\Models;

use App\Concerns\ValidatesInvariants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MentorApplicationDocument extends Model
{
    use HasFactory;
    use ValidatesInvariants;

    protected $fillable = [
        'mentor_application_id',
        'document_type',
        'original_name',
        'file_path',
        'mime_type',
        'file_size',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Invariant domain: ukuran file tidak boleh negatif.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function invariantRules(): array
    {
        return [
            'file_size' => ['required', 'integer', 'min:0'],
            'mentor_application_id' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * Relasi ke pengajuan mentor.
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(
            MentorApplication::class,
            'mentor_application_id'
        );
    }
}
