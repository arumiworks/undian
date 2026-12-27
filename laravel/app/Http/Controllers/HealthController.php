<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Redis;
use Throwable;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $mysql = $this->cekMysql();
        $redis = $this->cekRedis();
        $gotenberg = $this->cekGotenberg();
        $ok = $mysql && $redis;

        return response()->json([
            'ok' => $ok,
            'mysql' => $mysql,
            'redis' => $redis,
            'gotenberg' => $gotenberg,
        ], $ok ? 200 : 503);
    }

    private function cekMysql(): bool
    {
        try {
            DB::connection()->getPdo();

            return true;
        } catch (Throwable) {
            return false;
        }
    }

    private function cekRedis(): bool
    {
        try {
            return Redis::connection()->ping() !== false;
        } catch (Throwable) {
            return false;
        }
    }

    private function cekGotenberg(): bool
    {
        $url = rtrim((string) config('laravel-pdf.gotenberg.url'), '/').'/health';

        try {
            return Http::timeout(2)->get($url)->successful();
        } catch (Throwable) {
            return false;
        }
    }
}
