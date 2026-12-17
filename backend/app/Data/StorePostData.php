<?php

namespace App\Data;

final readonly class StorePostData
{
    public function __construct(
        public string $title,
        public string $content,
        public string $category,
    ) {}
}
