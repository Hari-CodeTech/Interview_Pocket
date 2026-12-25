package com.interviewpocket.controller;

import com.interviewpocket.dto.AuthRequest;
import com.interviewpocket.dto.AuthResponse;
import com.interviewpocket.dto.GoogleAuthRequest;
import com.interviewpocket.dto.LoginTwoStepRequest;
import com.interviewpocket.dto.RegisterRequest;
import com.interviewpocket.dto.SendOtpRequest;
import com.interviewpocket.dto.UserDto;
import com.interviewpocket.dto.VerifyOtpRequest;
import com.interviewpocket.service.AuthService;
import com.interviewpocket.service.EmailOtpService;
import com.interviewpocket.service.GoogleTokenVerifierService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final GoogleTokenVerifierService googleTokenVerifierService;
    private final EmailOtpService emailOtpService;

    public AuthController(AuthService authService,
                          GoogleTokenVerifierService googleTokenVerifierService,
                          EmailOtpService emailOtpService) {
        this.authService = authService;
        this.googleTokenVerifierService = googleTokenVerifierService;
        this.emailOtpService = emailOtpService;
    }

    /**
     * GET /api/auth/google-status
     * Returns auth provider configuration status (Google OAuth + SMTP Email Two-Step).
     */
    @GetMapping({"/google-status", "/providers-status"})
    public ResponseEntity<Map<String, Object>> getGoogleStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        boolean googleConfigured = googleTokenVerifierService.isConfigured();
        boolean emailOtpConfigured = emailOtpService.isSmtpConfigured();
        status.put("configured", googleConfigured);
        status.put("googleConfigured", googleConfigured);
        status.put("clientId", googleConfigured ? googleTokenVerifierService.getClientId() : null);
        status.put("emailOtpConfigured", emailOtpConfigured);
        status.put("cooldownSeconds", EmailOtpService.RESEND_COOLDOWN_SECONDS);
        return ResponseEntity.ok(status);
    }

    /**
     * POST /api/auth/send-otp
     * Sends a real 6-digit verification code via SMTP to the student's email before registration.
     */
    @PostMapping("/send-otp")
    public ResponseEntity<?> sendRegistrationOtp(@Valid @RequestBody SendOtpRequest request) {
        try {
            return ResponseEntity.ok(authService.sendRegistrationOtp(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Could not send verification code: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/verify-otp
     * Validates the 6-digit code sent to the student's email and returns a short-lived verificationToken.
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyRegistrationOtp(@Valid @RequestBody VerifyOtpRequest request) {
        try {
            return ResponseEntity.ok(authService.verifyRegistrationOtp(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "OTP verification failed: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/verify-login-otp
     * Verifies the 6-digit two-step code sent during sign-in and issues the real session JWT.
     */
    @PostMapping("/verify-login-otp")
    public ResponseEntity<?> verifyLoginOtp(@Valid @RequestBody LoginTwoStepRequest request) {
        try {
            return ResponseEntity.ok(authService.verifyLoginTwoStepOtp(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Two-step verification failed: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/resend-login-otp
     * Resends the two-step login verification code using the active twoStepToken.
     */
    @PostMapping("/resend-login-otp")
    public ResponseEntity<?> resendLoginOtp(@RequestBody Map<String, String> payload) {
        try {
            return ResponseEntity.ok(authService.resendLoginTwoStepOtp(payload.get("twoStepToken")));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Could not resend verification code: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/register
     * Register a new user with full name, email and password.
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest signUpRequest) {
        try {
            AuthResponse response = authService.register(signUpRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Registration failed: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/google
     * Sign in or Sign up with Google OAuth.
     */
    @PostMapping("/google")
    public ResponseEntity<?> googleAuth(@RequestBody GoogleAuthRequest googleRequest) {
        try {
            Object response = authService.googleAuth(googleRequest);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Google Authentication failed: " + e.getMessage()));
        }
    }

    /**
     * POST /api/auth/login
     * Authenticate user using email and password (or trigger two-step email OTP challenge).
     */
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody AuthRequest authRequest) {
        try {
            Object response = authService.login(authRequest);
            return ResponseEntity.ok(response);
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Authentication service error: " + e.getMessage()));
        }
    }

    /**
     * GET /api/auth/me
     * Returns the currently authenticated user's profile details.
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Full authentication is required to access this resource"));
        }
        try {
            UserDto userDto = authService.getUserProfile(userDetails.getUsername());
            return ResponseEntity.ok(userDto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Failed to retrieve user profile: " + e.getMessage()));
        }
    }
}
