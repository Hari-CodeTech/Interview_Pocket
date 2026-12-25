package com.interviewpocket.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long jwtExpirationMs;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(Authentication authentication) {
        String username = authentication.getName();
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(username)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public String generateTokenFromUsername(String username) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(username)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public String generateGoogleSetupToken(String email, String name, String googleId, String picture) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + 10 * 60 * 1000L);

        return Jwts.builder()
                .subject(email)
                .claim("purpose", "google_setup")
                .claim("name", name != null ? name : "")
                .claim("googleId", googleId != null ? googleId : "")
                .claim("picture", picture != null ? picture : "")
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public Claims parseGoogleSetupToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        if (!"google_setup".equals(claims.get("purpose", String.class))) {
            throw new IllegalArgumentException("Invalid Google setup token.");
        }
        return claims;
    }

    public String generateEmailVerificationToken(String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + 15 * 60 * 1000L);

        return Jwts.builder()
                .subject(email.trim().toLowerCase())
                .claim("purpose", "email_register")
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public String parseEmailVerificationToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        if (!"email_register".equals(claims.get("purpose", String.class))) {
            throw new IllegalArgumentException("Invalid email verification token.");
        }
        return claims.getSubject();
    }

    public String generateLoginTwoStepToken(String username, String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + 10 * 60 * 1000L);

        return Jwts.builder()
                .subject(username)
                .claim("purpose", "login_2fa")
                .claim("email", email)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public Claims parseLoginTwoStepToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        if (!"login_2fa".equals(claims.get("purpose", String.class))) {
            throw new IllegalArgumentException("Invalid two-step login token.");
        }
        return claims;
    }

    public String getUsernameFromJwt(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.getSubject();
    }

    public boolean validateToken(String authToken) {
        try {
            Claims claims = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(authToken).getPayload();
            String purpose = claims.get("purpose", String.class);
            return !"google_setup".equals(purpose)
                    && !"email_register".equals(purpose)
                    && !"login_2fa".equals(purpose);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}

