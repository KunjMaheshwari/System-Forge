package com.systemforge.api.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Per-IP sliding-window rate limiter protecting authentication and code-execution endpoints.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private final int authMaxPerMinute;
    private final int codeMaxPerMinute;
    private final ConcurrentHashMap<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter(
        @Value("${systemforge.ratelimit.auth-per-minute:20}") int authMaxPerMinute,
        @Value("${systemforge.ratelimit.code-per-minute:15}") int codeMaxPerMinute
    ) {
        this.authMaxPerMinute = authMaxPerMinute;
        this.codeMaxPerMinute = codeMaxPerMinute;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        int limit = 0;
        String scope = null;

        if ("POST".equalsIgnoreCase(request.getMethod())) {
            if (path.startsWith("/api/v1/auth/login") || path.startsWith("/api/v1/auth/register")) {
                limit = authMaxPerMinute;
                scope = "auth";
            } else if (path.startsWith("/api/v1/code/execute")) {
                limit = codeMaxPerMinute;
                scope = "code";
            }
        }

        if (limit > 0 && scope != null) {
            String clientIp = resolveClientIp(request);
            String key = scope + ":" + clientIp;
            if (!tryAcquire(key, limit)) {
                response.setStatus(429);
                response.setHeader("Retry-After", "60");
                response.setContentType("application/json");
                response.getWriter().write(
                    "{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Please retry in 60 seconds.\"}"
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean tryAcquire(String key, int maxPerMinute) {
        long now = Instant.now().toEpochMilli();
        long windowStart = now - 60_000L;
        Deque<Long> timestamps = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst() < windowStart) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxPerMinute) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
