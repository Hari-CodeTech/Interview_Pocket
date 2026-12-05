package com.interviewpocket.admin;

import com.interviewpocket.admin.AdminDto.*;
import com.interviewpocket.model.*;
import com.interviewpocket.mysqlsandbox.MysqlQueryChallenge;
import com.interviewpocket.rag.RagVectorStoreService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminPortalController {

    private final AdminPortalService adminService;
    private final RagVectorStoreService ragVectorStoreService;

    public AdminPortalController(AdminPortalService adminService,
                                 RagVectorStoreService ragVectorStoreService) {
        this.adminService = adminService;
        this.ragVectorStoreService = ragVectorStoreService;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
    }

    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewResponse> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    // --- SUBJECTS ---

    @GetMapping("/subjects")
    public ResponseEntity<List<SubjectAdminView>> listSubjects() {
        return ResponseEntity.ok(adminService.listSubjects());
    }

    @PostMapping("/subjects")
    public ResponseEntity<SubjectAdminView> createSubject(@RequestBody SubjectRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createSubject(req));
    }

    @PutMapping("/subjects/{id}")
    public ResponseEntity<SubjectAdminView> updateSubject(@PathVariable Long id, @RequestBody SubjectRequest req) {
        return ResponseEntity.ok(adminService.updateSubject(id, req));
    }

    @DeleteMapping("/subjects/{id}")
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        adminService.deleteSubject(id);
        return ResponseEntity.noContent().build();
    }

    // --- MODULES ---

    @GetMapping("/modules")
    public ResponseEntity<List<ModuleAdminView>> listModules(@RequestParam(required = false) Long subjectId) {
        return ResponseEntity.ok(adminService.listModules(subjectId));
    }

    @PostMapping("/modules")
    public ResponseEntity<ModuleAdminView> createModule(@RequestBody ModuleRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createModule(req));
    }

    @PutMapping("/modules/{id}")
    public ResponseEntity<ModuleAdminView> updateModule(@PathVariable Long id, @RequestBody ModuleRequest req) {
        return ResponseEntity.ok(adminService.updateModule(id, req));
    }

    @DeleteMapping("/modules/{id}")
    public ResponseEntity<Void> deleteModule(@PathVariable Long id) {
        adminService.deleteModule(id);
        return ResponseEntity.noContent().build();
    }

    // --- TOPICS ---

    @GetMapping("/topics")
    public ResponseEntity<List<TopicAdminView>> listTopics(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) Long moduleId) {
        return ResponseEntity.ok(adminService.listTopics(subjectId, moduleId));
    }

    @PostMapping("/topics")
    public ResponseEntity<TopicAdminView> createTopic(@RequestBody TopicRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createTopic(req));
    }

    @PutMapping("/topics/{id}")
    public ResponseEntity<TopicAdminView> updateTopic(@PathVariable Long id, @RequestBody TopicRequest req) {
        return ResponseEntity.ok(adminService.updateTopic(id, req));
    }

    @DeleteMapping("/topics/{id}")
    public ResponseEntity<Void> deleteTopic(@PathVariable Long id) {
        adminService.deleteTopic(id);
        return ResponseEntity.noContent().build();
    }

    // --- NOTES & RAG INGESTION ---

    @GetMapping("/notes/topic/{topicId}")
    public ResponseEntity<?> getNoteByTopic(@PathVariable Long topicId) {
        return adminService.getNoteByTopicId(topicId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.ok(Map.of("exists", false, "topicId", topicId)));
    }

    @PutMapping("/notes/topic/{topicId}")
    public ResponseEntity<Note> upsertNote(@PathVariable Long topicId, @RequestBody NoteUpsertRequest req) {
        return ResponseEntity.ok(adminService.upsertNoteForTopic(topicId, req));
    }

    @PostMapping("/rag/ingest/{topicId}")
    public ResponseEntity<Map<String, Object>> ingestTopicNotes(@PathVariable Long topicId) {
        int chunks = ragVectorStoreService.ingestTopicNotes(topicId);
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "topicId", topicId,
                "chunksIngested", chunks
        ));
    }

    // --- INTERVIEW QUESTIONS ---

    @GetMapping("/questions")
    public ResponseEntity<List<QuestionAdminView>> listQuestions(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) Long topicId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.listQuestions(subjectId, topicId, status));
    }

    @PostMapping("/questions")
    public ResponseEntity<QuestionAdminView> createQuestion(@RequestBody QuestionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createQuestion(req));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<QuestionAdminView> updateQuestion(@PathVariable Long id, @RequestBody QuestionRequest req) {
        return ResponseEntity.ok(adminService.updateQuestion(id, req));
    }

    @PatchMapping("/questions/{id}/status")
    public ResponseEntity<QuestionAdminView> updateQuestionStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "APPROVED");
        String reason = body.get("reason");
        return ResponseEntity.ok(adminService.updateQuestionStatus(id, status, reason));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        adminService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    // --- QUIZ MCQS ---

    @GetMapping("/mcqs")
    public ResponseEntity<List<McqAdminView>> listMcqs(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) Long topicId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.listMcqs(subjectId, topicId, status));
    }

    @PostMapping("/mcqs")
    public ResponseEntity<McqAdminView> createMcq(@RequestBody McqRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createMcq(req));
    }

    @PutMapping("/mcqs/{id}")
    public ResponseEntity<McqAdminView> updateMcq(@PathVariable Long id, @RequestBody McqRequest req) {
        return ResponseEntity.ok(adminService.updateMcq(id, req));
    }

    @PatchMapping("/mcqs/{id}/status")
    public ResponseEntity<McqAdminView> updateMcqStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "APPROVED");
        String reason = body.get("reason");
        return ResponseEntity.ok(adminService.updateMcqStatus(id, status, reason));
    }

    @DeleteMapping("/mcqs/{id}")
    public ResponseEntity<Void> deleteMcq(@PathVariable Long id) {
        adminService.deleteMcq(id);
        return ResponseEntity.noContent().build();
    }

    // --- MYSQL QUERY BOX CHALLENGES ---

    @GetMapping("/query-challenges")
    public ResponseEntity<List<MysqlQueryChallenge>> listQueryChallenges() {
        return ResponseEntity.ok(adminService.listQueryChallenges());
    }

    @PostMapping("/query-challenges")
    public ResponseEntity<MysqlQueryChallenge> createQueryChallenge(@RequestBody QueryChallengeRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createQueryChallenge(req));
    }

    @PutMapping("/query-challenges/{id}")
    public ResponseEntity<MysqlQueryChallenge> updateQueryChallenge(
            @PathVariable Long id, @RequestBody QueryChallengeRequest req) {
        return ResponseEntity.ok(adminService.updateQueryChallenge(id, req));
    }

    @DeleteMapping("/query-challenges/{id}")
    public ResponseEntity<Void> deleteQueryChallenge(@PathVariable Long id) {
        adminService.deleteQueryChallenge(id);
        return ResponseEntity.noContent().build();
    }

    // --- USERS & ROLES ---

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserView>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<AdminUserView> updateUserRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        String role = body.getOrDefault("role", "ROLE_USER");
        String callerEmail = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(adminService.updateUserRole(id, role, callerEmail));
    }
}
