<?php

namespace App\Data;

final readonly class StoreSessionData
{
    public function __construct(
        public int $bookedSlotId,
        public string $topic,
        public string $message,
        public int $duration,
        public string $meetingType,
        public ?string $meetingLink = null,
        public ?string $meetingLocation = null,
    ) {}
}
