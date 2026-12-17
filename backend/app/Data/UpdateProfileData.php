<?php

namespace App\Data;

final readonly class UpdateProfileData
{
    /**
     * @param  list<string>|null  $skills
     */
    public function __construct(
        public ?string $name = null,
        public ?string $bio = null,
        public ?string $location = null,
        public ?string $linkedinUrl = null,
        public ?string $timezone = null,
        public ?string $jobTitle = null,
        public ?string $company = null,
        public ?int $industryId = null,
        public ?int $experienceYears = null,
        public ?string $education = null,
        public ?array $skills = null,
    ) {}
}
