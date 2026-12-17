<?php

namespace App\Data;

use Illuminate\Http\UploadedFile;

final readonly class StoreJobApplicationData
{
    public function __construct(
        public UploadedFile $cv,
        public string $fullName,
        public string $email,
        public ?string $phone = null,
        public ?string $coverLetter = null,
        public ?string $portfolioUrl = null,
    ) {}
}
