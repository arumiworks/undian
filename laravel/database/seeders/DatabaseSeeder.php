<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => config('undian.admin.email')],
            [
                'name' => config('undian.admin.name'),
                'password' => config('undian.admin.password'),
                'email_verified_at' => now(),
            ],
        );
    }
}
