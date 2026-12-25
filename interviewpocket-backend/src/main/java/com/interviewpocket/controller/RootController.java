package com.interviewpocket.controller;

import com.interviewpocket.service.EmailOtpService;
import com.interviewpocket.service.GoogleTokenVerifierService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Root status endpoint for the Spring Boot backend API server.
 * Kept on port 8080 without redirecting to the frontend dev server.
 */
@RestController
public class RootController {

    private final EmailOtpService emailOtpService;
    private final GoogleTokenVerifierService googleTokenVerifierService;

    @Value("${server.port:8080}")
    private String serverPort;

    public RootController(EmailOtpService emailOtpService,
                          GoogleTokenVerifierService googleTokenVerifierService) {
        this.emailOtpService = emailOtpService;
        this.googleTokenVerifierService = googleTokenVerifierService;
    }

    @GetMapping({"/", "/api/health"})
    public ResponseEntity<Map<String, Object>> backendStatus() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("service", "InterviewPocket Backend API");
        body.put("status", "UP");
        body.put("port", serverPort);
        body.put("timestamp", Instant.now().toString());
        body.put("emailOtpConfigured", emailOtpService.isSmtpConfigured());
        body.put("googleConfigured", googleTokenVerifierService.isConfigured());
        body.put("endpoints", Map.of(
                "providersStatus", "/api/auth/providers-status",
                "subjects", "/api/subjects",
                "problemCategories", "/api/problem-solving/categories"
        ));
        return ResponseEntity.ok(body);
    }
}
