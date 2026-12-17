<?php

namespace App\Data;

final readonly class StoreFeedbackData
{
    public function __construct(
        public int $rating,
        public ?string $comment = null,
    ) {}
}
