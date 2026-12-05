package com.interviewpocket.problemsolving;

import com.interviewpocket.model.User;
import com.interviewpocket.problemsolving.ProblemSolvingDto.*;
import com.interviewpocket.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/problem-solving")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProblemSolvingController {

    private final ProblemSolvingService psService;
    private final UserRepository userRepository;

    public ProblemSolvingController(ProblemSolvingService psService, UserRepository userRepository) {
        this.psService = psService;
        this.userRepository = userRepository;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoSuchElementException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleStateError(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", ex.getMessage()));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryView>> getCategories(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(psService.listCategories(resolveUser(ud)));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(@AuthenticationPrincipal UserDetails ud) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.getDashboardSummary(user));
    }

    @GetMapping("/problems")
    public ResponseEntity<Map<String, Object>> listProblems(
            @AuthenticationPrincipal UserDetails ud,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "order_asc") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(psService.listProblems(resolveUser(ud), category, difficulty, status, search, sort, page, size));
    }

    @GetMapping("/problems/{slug}")
    public ResponseEntity<ProblemDetailView> getProblemDetail(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug) {
        return ResponseEntity.ok(psService.getProblemDetail(resolveUser(ud), slug));
    }

    @GetMapping("/problems/{slug}/hints")
    public ResponseEntity<List<HintView>> getHints(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug,
            @RequestParam(defaultValue = "1") Integer level) {
        return ResponseEntity.ok(psService.getHintsForProblem(resolveUser(ud), slug, level));
    }

    @GetMapping("/problems/{slug}/solution")
    public ResponseEntity<?> getSolution(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug) {
        if (resolveUser(ud) == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Sign in to view official solution."));
        }
        return ResponseEntity.ok(psService.getOfficialSolution(slug));
    }

    @PostMapping("/problems/{slug}/run")
    public ResponseEntity<?> runCode(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug,
            @RequestBody ExecuteCodeRequest req) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Sign in to run code."));
        }
        return ResponseEntity.ok(psService.runSampleCode(user, slug, req));
    }

    @PostMapping("/problems/{slug}/submit")
    public ResponseEntity<?> submitCode(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug,
            @RequestBody ExecuteCodeRequest req) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Sign in to submit code."));
        }
        return ResponseEntity.ok(psService.submitCode(user, slug, req));
    }

    @GetMapping("/problems/{slug}/submissions")
    public ResponseEntity<?> getProblemSubmissions(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable String slug) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.listSubmissions(user, slug));
    }

    @GetMapping("/submissions")
    public ResponseEntity<?> getAllSubmissions(@AuthenticationPrincipal UserDetails ud) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.listSubmissions(user, null));
    }

    @GetMapping("/bookmarks")
    public ResponseEntity<?> getBookmarks(@AuthenticationPrincipal UserDetails ud) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.listBookmarkedProblems(user));
    }

    @PostMapping("/bookmarks/{problemId}")
    public ResponseEntity<?> addBookmark(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable Long problemId) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.toggleBookmark(user, problemId, true));
    }

    @DeleteMapping("/bookmarks/{problemId}")
    public ResponseEntity<?> removeBookmark(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable Long problemId) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.toggleBookmark(user, problemId, false));
    }

    @GetMapping("/daily-challenge")
    public ResponseEntity<DailyChallengeView> getDailyChallenge(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(psService.getOrCreateTodayChallenge(resolveUser(ud)));
    }

    @GetMapping("/daily-challenge/history")
    public ResponseEntity<List<DailyChallengeView>> getDailyChallengeHistory(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(psService.getDailyChallengeHistory(resolveUser(ud)));
    }

    @PostMapping("/assessments/start")
    public ResponseEntity<?> startAssessment(
            @AuthenticationPrincipal UserDetails ud,
            @RequestBody AssessmentStartRequest req) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(psService.startAssessment(user, req));
    }

    @GetMapping("/assessments")
    public ResponseEntity<?> listAssessments(@AuthenticationPrincipal UserDetails ud) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.listAssessments(user));
    }

    @GetMapping("/assessments/{id}")
    public ResponseEntity<?> getAssessment(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable Long id) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.getAssessment(user, id));
    }

    @PostMapping("/assessments/{id}/finish")
    public ResponseEntity<?> finishAssessment(
            @AuthenticationPrincipal UserDetails ud,
            @PathVariable Long id) {
        User user = resolveUser(ud);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(psService.finishAssessment(user, id));
    }

    private User resolveUser(UserDetails ud) {
        if (ud == null) return null;
        return userRepository.findByUsername(ud.getUsername())
                .or(() -> userRepository.findByEmail(ud.getUsername()))
                .orElse(null);
    }
}
