package com.interviewpocket.controller;

import com.interviewpocket.dto.mockinterview.*;
import com.interviewpocket.model.User;
import com.interviewpocket.repository.UserRepository;
import com.interviewpocket.service.MockInterviewEvaluationService;
import com.interviewpocket.service.MockInterviewService;
import com.interviewpocket.service.OllamaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/mock-interviews")
public class MockInterviewController {

    private final MockInterviewService mockInterviewService;
    private final MockInterviewEvaluationService evaluationService;
    private final OllamaService ollamaService;
    private final UserRepository userRepository;

    public MockInterviewController(
            MockInterviewService mockInterviewService,
            MockInterviewEvaluationService evaluationService,
            OllamaService ollamaService,
            UserRepository userRepository) {
        this.mockInterviewService = mockInterviewService;
        this.evaluationService = evaluationService;
        this.ollamaService = ollamaService;
        this.userRepository = userRepository;
    }

    /**
     * Checks Ollama local inference engine health and model configuration.
     * Accessible to inform the frontend of hardware & local AI status.
     */
    @GetMapping("/status")
    public ResponseEntity<OllamaStatusDto> getOllamaStatus() {
        return ResponseEntity.ok(ollamaService.checkOllamaStatus());
    }

    /**
     * Creates and starts a new virtual mock interview session for the authenticated student.
     * Strictly verifies student identity from Spring Security JWT context.
     */
    @PostMapping("/start")
    public ResponseEntity<?> startInterview(
            @Valid @RequestBody MockInterviewConfigRequest config,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Full authentication is required to start a mock interview."));
        }

        try {
            MockInterviewResponseDto response = mockInterviewService.createAndStartInterview(user, config);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to start mock interview: " + e.getMessage()));
        }
    }

    /**
     * Retrieves session details for an active or completed interview.
     * Enforces that students can only access their own interview sessions.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            MockInterviewResponseDto response = mockInterviewService.getInterviewDetails(user, id);
            return ResponseEntity.ok(response);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error retrieving interview session: " + e.getMessage()));
        }
    }

    /**
     * Submits a student's answer (via speech transcript or text fallback) for the current question.
     */
    @PostMapping("/{id}/answers")
    public ResponseEntity<?> submitAnswer(
            @PathVariable Long id,
            @Valid @RequestBody SubmitAnswerRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            MockInterviewResponseDto response = mockInterviewService.submitAnswer(user, id, request);
            return ResponseEntity.ok(response);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to record answer: " + e.getMessage()));
        }
    }

    /**
     * Updates interview session status (e.g. PAUSED, IN_PROGRESS, COMPLETED, TERMINATED).
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            MockInterviewResponseDto response = mockInterviewService.updateStatus(user, id, request.getStatus());
            return ResponseEntity.ok(response);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to update interview status: " + e.getMessage()));
        }
    }

    /**
     * Retrieves the authenticated student's history of past mock interviews.
     */
    @GetMapping("/history")
    public ResponseEntity<?> getHistory(@AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            List<MockInterviewResponseDto> history = mockInterviewService.getUserInterviewHistory(user);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to retrieve interview history: " + e.getMessage()));
        }
    }

    /**
     * Generates (or retrieves cached) detailed evaluation report for an interview session.
     */
    @GetMapping("/{id}/report")
    public ResponseEntity<?> getReport(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            MockInterviewReportDto report = evaluationService.generateOrGetReport(user, id, false);
            return ResponseEntity.ok(report);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to generate evaluation report: " + e.getMessage()));
        }
    }

    /**
     * Forces fresh evaluation generation (e.g. when Ollama becomes online after interview).
     */
    @PostMapping("/{id}/evaluate")
    public ResponseEntity<?> evaluateInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            MockInterviewReportDto report = evaluationService.generateOrGetReport(user, id, true);
            return ResponseEntity.ok(report);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to evaluate mock interview: " + e.getMessage()));
        }
    }

    /**
     * Retrieves aggregated mock interview performance analytics for the authenticated student.
     */
    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics(@AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveAuthenticatedUser(userDetails);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        try {
            return ResponseEntity.ok(evaluationService.getUserAnalytics(user));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to compute interview analytics: " + e.getMessage()));
        }
    }

    // Helper: Safely resolve User entity from Spring Security UserDetails principal
    private User resolveAuthenticatedUser(UserDetails userDetails) {
        if (userDetails == null) {
            return null;
        }
        String principal = userDetails.getUsername();
        return userRepository.findByUsername(principal)
                .or(() -> userRepository.findByEmail(principal))
                .orElse(null);
    }
}
