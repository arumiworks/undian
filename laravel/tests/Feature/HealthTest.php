<?php

test('health check mengembalikan status mysql redis dan gotenberg', function () {
    $response = $this->getJson(route('health'));

    $response->assertJsonStructure(['ok', 'mysql', 'redis', 'gotenberg']);

    $siap = $response->json('mysql') === true && $response->json('redis') === true;

    $response->assertStatus($siap ? 200 : 503)
        ->assertJsonPath('ok', $siap);
});
