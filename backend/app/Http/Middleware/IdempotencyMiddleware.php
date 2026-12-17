<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class IdempotencyMiddleware
{
    /**
     * Header name for idempotency key.
     */
    private const HEADER = 'Idempotency-Key';

    /**
     * Cache TTL for idempotency keys (24 hours).
     */
    private const TTL = 86400;

    /**
     * Maximum time waiting for another request with same key.
     */
    private const LOCK_SECONDS = 10;

    public function handle(Request $request, Closure $next): Response
    {
        // @phpstan-ignore-next-line generic response type
        $method = $request->method();

        if (! in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            return $next($request);
        }

        $key = trim((string) $request->header(self::HEADER, ''));

        if ($key === '') {
            return $next($request);
        }

        $user = $request->user();
        $cacheKey = sprintf(
            'idempotency:%s:%s:%s',
            $user?->getAuthIdentifier() ?? 'guest',
            $request->path(),
            hash('sha256', $key),
        );

        $cached = Cache::get($cacheKey);

        if (is_array($cached)) {
            return $this->replay($cached);
        }

        $lock = Cache::lock($cacheKey.':lock', self::LOCK_SECONDS);

        if (! $lock->get()) {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan identik sedang diproses. Coba lagi sebentar.',
            ], 409);
        }

        try {
            $response = $next($request);

            if ($response->isSuccessful()) {
                Cache::put($cacheKey, [
                    'content' => $response->getContent(),
                    'status' => $response->getStatusCode(),
                    'content_type' => $response->headers->get('Content-Type'),
                ], self::TTL);
            }

            return $response;
        } finally {
            $lock->release();
        }
    }

    /**
     * @param  array{content: string, status: int, content_type: string|null}  $cached
     */
    private function replay(array $cached): Response
    {
        $headers = ['Idempotency-Replayed' => 'true'];
        if ($cached['content_type']) {
            $headers['Content-Type'] = $cached['content_type'];
        }

        return response($cached['content'], $cached['status'], $headers);
    }
}
