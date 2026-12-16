<?php

namespace Tests\Feature;

use Illuminate\Cache\ArrayStore;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_database_connection_is_working_in_test_environment(): void
    {
        $pdo = DB::connection()->getPdo();
        $this->assertNotNull($pdo);
        $this->assertEquals('pgsql', $pdo->getAttribute(\PDO::ATTR_DRIVER_NAME));
    }

    public function test_cache_driver_is_available_in_test_environment(): void
    {
        $driver = Cache::driver();
        $this->assertNotNull($driver);
        $this->assertInstanceOf(ArrayStore::class, $driver->getStore());
    }
}
