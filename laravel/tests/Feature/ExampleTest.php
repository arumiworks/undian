<?php

test('beranda mengarahkan tamu ke halaman masuk', function () {
    $this->get(route('home'))->assertRedirect('/masuk');
});
