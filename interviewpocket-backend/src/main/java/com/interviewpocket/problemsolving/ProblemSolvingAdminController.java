package com.interviewpocket.problemsolving;

import com.interviewpocket.problemsolving.ProblemSolvingDto.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/admin/problem-solving")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProblemSolvingAdminController {

    private final ProblemSolvingAdminService adminService;

    public ProblemSolvingAdminController(ProblemSolvingAdminService adminService) {
        this.adminService = adminService;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoSuchElementException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminAnalyticsView> getAnalytics() {
        return ResponseEntity.ok(adminService.getAdminAnalytics());
    }

    // Categories CRUD
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryView>> listCategories() {
        return ResponseEntity.ok(adminService.listAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<ProblemCategory> createCategory(@RequestBody CategoryView req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCategory(req));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ProblemCategory> updateCategory(@PathVariable Long id, @RequestBody CategoryView req) {
        return ResponseEntity.ok(adminService.updateCategory(id, req));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // Problems CRUD
    @GetMapping("/problems")
    public ResponseEntity<List<ProblemListItemView>> listProblems() {
        return ResponseEntity.ok(adminService.listAllProblems());
    }

    @GetMapping("/problems/{id}")
    public ResponseEntity<AdminProblemDetailView> getProblemDetail(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getAdminProblemDetail(id));
    }

    @PostMapping("/problems")
    public ResponseEntity<AdminProblemDetailView> createProblem(@RequestBody AdminProblemRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createProblem(req));
    }

    @PutMapping("/problems/{id}")
    public ResponseEntity<AdminProblemDetailView> updateProblem(@PathVariable Long id, @RequestBody AdminProblemRequest req) {
        return ResponseEntity.ok(adminService.updateProblem(id, req));
    }

    @DeleteMapping("/problems/{id}")
    public ResponseEntity<Void> deleteProblem(@PathVariable Long id) {
        adminService.deleteProblem(id);
        return ResponseEntity.noContent().build();
    }
}
