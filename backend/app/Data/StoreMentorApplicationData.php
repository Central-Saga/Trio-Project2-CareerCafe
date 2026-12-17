<?php

namespace App\Data;

use Illuminate\Http\UploadedFile;

final readonly class StoreMentorApplicationData
{
    /**
     * @param  list<UploadedFile>  $documents
     * @param  list<string>  $documentTypes
     * @param  list<int>  $skills
     */
    public function __construct(
        public string $fullName,
        public string $jobTitle,
        public ?string $company,
        public ?string $location,
        public int $experienceYears,
        public ?string $education,
        public ?int $industryId,
        public string $bio,
        public string $motivation,
        public ?string $linkedinUrl,
        public array $skills,
        public array $documentTypes,
        public array $documents,
    ) {}
}
