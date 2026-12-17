<?php

namespace App\Data;

final readonly class RegisterData
{
    public function __construct(
        public string $name,
        public string $email,
        public string $password,
        public string $role = 'mentee',
    ) {}
}
