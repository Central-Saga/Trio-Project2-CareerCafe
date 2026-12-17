<?php

namespace App\Data;

final readonly class AvailabilitySlotData
{
    public function __construct(
        public int $dayOfWeek,
        public string $startTime,
        public string $endTime,
    ) {}
}
