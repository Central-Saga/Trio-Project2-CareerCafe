<?php

namespace App\Data;

final readonly class UpdatePostData
{
    public function __construct(
        public ?string $title = null,
        public ?string $content = null,
        public ?string $category = null,
    ) {}
}
