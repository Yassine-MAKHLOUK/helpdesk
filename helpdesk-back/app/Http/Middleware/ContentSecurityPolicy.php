<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ContentSecurityPolicy
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Allow dev tools & Angular dev server on localhost:4200
        $csp = "
            default-src 'self';
            script-src 'self' 'unsafe-inline' http://localhost:4200;
            style-src 'self' 'unsafe-inline' http://localhost:4200;
            connect-src 'self' http://localhost:4200 ws://localhost:4200;
            img-src 'self' data:;
            font-src 'self';
        ";

        $response->headers->set('Content-Security-Policy', trim(preg_replace('/\s+/', ' ', $csp)));

        return $response;
    }
}
