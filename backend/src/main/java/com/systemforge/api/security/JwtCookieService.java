package com.systemforge.api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class JwtCookieService {
    public static final String COOKIE_NAME = "systemforge_session";

    private final SecretKey key;
    private final long expirationSeconds;
    private final boolean cookieSecure;
    private final String cookieDomain;
    private final String sameSite;

    public JwtCookieService(
        @Value("${systemforge.jwt.secret}") String secret,
        @Value("${systemforge.jwt.expiration-seconds:604800}") long expirationSeconds,
        @Value("${systemforge.jwt.cookie-secure:false}") boolean cookieSecure,
        @Value("${systemforge.jwt.cookie-domain:}") String cookieDomain,
        @Value("${systemforge.jwt.cookie-same-site:Lax}") String sameSite
    ) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("systemforge.jwt.secret must be at least 32 bytes long");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationSeconds = expirationSeconds;
        this.cookieSecure = cookieSecure;
        this.cookieDomain = cookieDomain != null ? cookieDomain.trim() : "";
        this.sameSite = sameSite != null && !sameSite.isBlank() ? sameSite.trim() : "Lax";
    }

    public String createToken(UUID userId, String email) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(userId.toString())
            .claim("email", email)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusSeconds(expirationSeconds)))
            .signWith(key)
            .compact();
    }

    public Optional<UUID> parseUserId(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return Optional.of(UUID.fromString(claims.getSubject()));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    public Optional<String> extractCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return Optional.empty();
        for (Cookie c : cookies) {
            if (COOKIE_NAME.equals(c.getName()) && c.getValue() != null && !c.getValue().isBlank()) {
                return Optional.of(c.getValue());
            }
        }
        return Optional.empty();
    }

    public void attachSessionCookie(HttpServletResponse response, String token) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(COOKIE_NAME, token)
            .httpOnly(true)
            .secure(cookieSecure)
            .sameSite(sameSite)
            .path("/")
            .maxAge(Duration.ofSeconds(expirationSeconds));
        if (!cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }
        response.addHeader(HttpHeaders.SET_COOKIE, builder.build().toString());
    }

    public void clearSessionCookie(HttpServletResponse response) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(COOKIE_NAME, "")
            .httpOnly(true)
            .secure(cookieSecure)
            .sameSite(sameSite)
            .path("/")
            .maxAge(Duration.ZERO);
        if (!cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }
        response.addHeader(HttpHeaders.SET_COOKIE, builder.build().toString());
    }
}
