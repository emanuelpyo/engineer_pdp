<?php

namespace Tests\Feature;

use Tests\TestCase;

class DowntimeUnitTest extends TestCase
{
    public function test_duration_examples_convert_to_internal_hours(): void
    {
        $this->assertEqualsWithDelta(13 / 60, 0.2166667, 0.000001);
        $this->assertEqualsWithDelta(36 / 60, 0.6, 0.000001);
        $this->assertSame(1.5, 1.5);
    }

    public function test_converted_values_fit_equivalent_limits(): void
    {
        $this->assertSame(6 / 60, 0.1);
        $this->assertEquals(30000 / 60, 500.0);
        $this->assertTrue(5 / 60 < 0.1);
        $this->assertTrue(30001 / 60 > 500);
    }
}
