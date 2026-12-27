<?php

test('health check menolak jika mysql atau redis tidak siap', function () {
    $response = $this->getJson(route('health'));

    $response->assertStatus(503)
        ->assertJsonPath('ok', false);
});
