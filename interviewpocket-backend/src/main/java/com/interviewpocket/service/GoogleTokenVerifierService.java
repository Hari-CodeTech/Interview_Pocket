package com.interviewpocket.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;

/**
 * Verifies Google Identity Services OIDC ID tokens against Google's tokeninfo endpoint.
 * Fails closed whenever app.google.client-id is unconfigured or any claim validation fails.
 */
@Service
public class GoogleTokenVerifierService {

    private static final Logger logger = LoggerFactory.getLogger(GoogleTokenVerifierService.class);
    private static final String TOKENINFO_ENDPOINT = "https://oauth2.googleapis.com/tokeninfo?id_token=";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    public GoogleTokenVerifierService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public boolean isConfigured() {
        return googleClientId != null && !googleClientId.trim().isEmpty();
    }

    public String getClientId() {
        return isConfigured() ? googleClientId.trim() : null;
    }

    public VerifiedGoogleProfile verifyIdToken(String idToken) {
        if (!isConfigured()) {
            throw new IllegalArgumentException(
                    "Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID)."
            );
        }
        if (idToken == null || idToken.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "A valid Google ID token is required for Google Authentication."
            );
        }

        try {
            String encodedToken = URLEncoder.encode(idToken.trim(), StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(TOKENINFO_ENDPOINT + encodedToken))
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                logger.warn("Google tokeninfo rejected token with HTTP {}", response.statusCode());
                throw new IllegalArgumentException("Invalid or expired Google credential. Please sign in with Google again.");
            }

            Map<String, Object> claims = objectMapper.readValue(
                    response.body(),
                    new TypeReference<Map<String, Object>>() {}
            );

            String expectedClientId = googleClientId.trim();
            String audience = asString(claims.get("aud"));
            if (!expectedClientId.equals(audience)) {
                logger.warn("Google token audience mismatch: expected={}, actual={}", expectedClientId, audience);
                throw new IllegalArgumentException("Google token was not issued for this application.");
            }

            String issuer = asString(claims.get("iss"));
            if (!"https://accounts.google.com".equals(issuer) && !"accounts.google.com".equals(issuer)) {
                throw new IllegalArgumentException("Untrusted Google token issuer.");
            }

            String emailVerified = asString(claims.get("email_verified"));
            if (!"true".equalsIgnoreCase(emailVerified)) {
                throw new IllegalArgumentException("Your Google account email is not verified.");
            }

            long expEpoch = parseLong(claims.get("exp"));
            if (expEpoch <= Instant.now().getEpochSecond()) {
                throw new IllegalArgumentException("Google credential has expired. Please try again.");
            }

            String email = asString(claims.get("email")).toLowerCase();
            String subject = asString(claims.get("sub"));
            if (email.isEmpty() || subject.isEmpty()) {
                throw new IllegalArgumentException("Google token did not include required account claims.");
            }

            String name = asString(claims.get("name"));
            if (name.isEmpty()) {
                name = email.split("@")[0];
            }
            String picture = asString(claims.get("picture"));

            return new VerifiedGoogleProfile(subject, email, name, picture);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Failed to verify Google ID token: {}", e.getMessage());
            throw new IllegalArgumentException("Unable to verify Google Sign-In credential right now. Please try again.");
        }
    }

    private String asString(Object val) {
        return val == null ? "" : String.valueOf(val).trim();
    }

    private long parseLong(Object val) {
        if (val == null) return 0L;
        try {
            return Long.parseLong(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return 0L;
        }
    }

    public record VerifiedGoogleProfile(String googleId, String email, String name, String picture) {}
}
