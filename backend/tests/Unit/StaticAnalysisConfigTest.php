<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

class StaticAnalysisConfigTest extends TestCase
{
    public function test_pint_configuration_exists(): void
    {
        $this->assertFileExists(base_path('vendor/bin/pint'));
        $composer = json_decode(file_get_contents(base_path('composer.json')), true);
        $this->assertArrayHasKey('laravel/pint', $composer['require-dev']);
    }

    public function test_phpstan_configuration_exists(): void
    {
        $this->assertFileExists(base_path('vendor/phpstan/phpstan/phpstan'));
        $composer = json_decode(file_get_contents(base_path('composer.json')), true);
        $this->assertArrayHasKey('phpstan/phpstan', $composer['require-dev']);
        $this->assertArrayHasKey('larastan/larastan', $composer['require-dev']);
    }

    public function test_phpstan_neon_exists_and_includes_larastan(): void
    {
        $this->assertFileExists(base_path('phpstan.neon'));
        $content = file_get_contents(base_path('phpstan.neon'));
        $this->assertStringContainsString('vendor/larastan/larastan/extension.neon', $content);
    }

    public function test_seed_password_config_exists(): void
    {
        $config = require base_path('config/app.php');
        $this->assertArrayHasKey('seed_password', $config);
    }
}
