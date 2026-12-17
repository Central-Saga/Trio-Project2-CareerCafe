<?php

namespace App\Data;

final readonly class SetAvailabilityData
{
    /**
     * @param  list<AvailabilitySlotData>  $availabilities
     */
    public function __construct(
        public array $availabilities,
    ) {}
}
