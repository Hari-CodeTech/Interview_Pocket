package com.interviewpocket.problemsolving;

import com.interviewpocket.model.User;
import com.interviewpocket.problemsolving.ProblemSolvingDto.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.Collectors;

@Service
public class ProblemSolvingService {

    private final ProblemCategoryRepository categoryRepo;
    private final CodingProblemRepository problemRepo;
    private final ProblemTestCaseRepository testCaseRepo;
    private final ProblemHintRepository hintRepo;
    private final ProblemSolutionRepository solutionRepo;
    private final UserProblemProgressRepository progressRepo;
    private final UserProblemSubmissionRepository submissionRepo;
    private final UserCodingBookmarkRepository bookmarkRepo;
    private final DailyCodingChallengeRepository dailyRepo;
    private final CodingAssessmentRepository assessmentRepo;
    private final CodingAssessmentProblemRepository assessmentProblemRepo;
    private final SandboxedCodeExecutorService executorService;

    public ProblemSolvingService(ProblemCategoryRepository categoryRepo,
                                 CodingProblemRepository problemRepo,
                                 ProblemTestCaseRepository testCaseRepo,
                                 ProblemHintRepository hintRepo,
                                 ProblemSolutionRepository solutionRepo,
                                 UserProblemProgressRepository progressRepo,
                                 UserProblemSubmissionRepository submissionRepo,
                                 UserCodingBookmarkRepository bookmarkRepo,
                                 DailyCodingChallengeRepository dailyRepo,
                                 CodingAssessmentRepository assessmentRepo,
                                 CodingAssessmentProblemRepository assessmentProblemRepo,
                                 SandboxedCodeExecutorService executorService) {
        this.categoryRepo = categoryRepo;
        this.problemRepo = problemRepo;
        this.testCaseRepo = testCaseRepo;
        this.hintRepo = hintRepo;
        this.solutionRepo = solutionRepo;
        this.progressRepo = progressRepo;
        this.submissionRepo = submissionRepo;
        this.bookmarkRepo = bookmarkRepo;
        this.dailyRepo = dailyRepo;
        this.assessmentRepo = assessmentRepo;
        this.assessmentProblemRepo = assessmentProblemRepo;
        this.executorService = executorService;
    }

    // ======================== CATEGORIES & LISTING ========================

    @Transactional(readOnly = true)
    public List<CategoryView> listCategories(User user) {
        List<ProblemCategory> categories = categoryRepo.findByIsActiveTrueOrderByDisplayOrderAscNameAsc();
        List<CodingProblem> activeProblems = problemRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
        Set<Long> solvedIds = getSolvedProblemIds(user);

        Map<Long, List<CodingProblem>> byCat = activeProblems.stream()
                .collect(Collectors.groupingBy(p -> p.getCategory().getId()));

        List<CategoryView> out = new ArrayList<>();
        for (ProblemCategory c : categories) {
            List<CodingProblem> list = byCat.getOrDefault(c.getId(), List.of());
            CategoryView v = new CategoryView();
            v.id = c.getId();
            v.name = c.getName();
            v.slug = c.getSlug();
            v.description = c.getDescription();
            v.displayOrder = c.getDisplayOrder();
            v.isActive = c.getIsActive();
            v.problemCount = list.size();
            v.solvedCount = list.stream().filter(p -> solvedIds.contains(p.getId())).count();
            out.add(v);
        }
        return out;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listProblems(User user, String categorySlug, String difficulty,
                                            String statusFilter, String search, String sort,
                                            int page, int size) {
        List<CodingProblem> matched = problemRepo.findFilteredActive(
                blankToNull(categorySlug),
                blankToNull(difficulty),
                blankToNull(search)
        );

        Map<Long, String> statusMap = getUserStatusMap(user);
        Set<Long> bookmarkedIds = getBookmarkedProblemIds(user);
        Map<Long, Double> acceptanceMap = getProblemAcceptanceRates();

        List<ProblemListItemView> views = new ArrayList<>();
        for (CodingProblem p : matched) {
            String userSt = statusMap.getOrDefault(p.getId(), "UNSOLVED");
            boolean isBm = bookmarkedIds.contains(p.getId());

            if (statusFilter != null && !statusFilter.isBlank() && !"ALL".equalsIgnoreCase(statusFilter)) {
                if ("BOOKMARKED".equalsIgnoreCase(statusFilter)) {
                    if (!isBm) continue;
                } else if (!userSt.equalsIgnoreCase(statusFilter)) {
                    continue;
                }
            }

            ProblemListItemView item = toListItem(p, userSt, isBm, acceptanceMap.getOrDefault(p.getId(), 0.0));
            views.add(item);
        }

        Comparator<ProblemListItemView> cmp = switch (sort != null ? sort : "order_asc") {
            case "title_asc" -> Comparator.comparing(v -> v.title.toLowerCase(Locale.ROOT));
            case "difficulty_asc" -> Comparator.comparingInt(v -> diffRank(v.difficulty));
            case "difficulty_desc" -> Comparator.comparingInt((ProblemListItemView v) -> diffRank(v.difficulty)).reversed();
            case "acceptance_desc" -> Comparator.comparingDouble((ProblemListItemView v) -> v.acceptanceRate).reversed();
            default -> Comparator.comparingInt(v -> v.displayOrder != null ? v.displayOrder : 0);
        };
        views.sort(cmp);

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = views.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("items", views.subList(from, to));
        result.put("page", safePage);
        result.put("size", safeSize);
        result.put("totalItems", totalItems);
        result.put("totalPages", totalPages);
        return result;
    }

    @Transactional(readOnly = true)
    public ProblemDetailView getProblemDetail(User user, String slug) {
        CodingProblem p = problemRepo.findBySlug(slug)
                .filter(CodingProblem::getIsActive)
                .orElseThrow(() -> new NoSuchElementException("Coding problem not found: " + slug));

        List<ProblemTestCase> samples = testCaseRepo.findByProblemIdAndIsSampleTrueOrderByDisplayOrderAscIdAsc(p.getId());
        long totalTests = testCaseRepo.countByProblemId(p.getId());
        int hintCount = hintRepo.findByProblemIdOrderByHintLevelAsc(p.getId()).size();

        String status = "UNSOLVED";
        int hintsUnlocked = 0;
        boolean bookmarked = false;
        if (user != null) {
            Optional<UserProblemProgress> prog = progressRepo.findByUserIdAndProblemId(user.getId(), p.getId());
            if (prog.isPresent()) {
                status = prog.get().getStatus();
                hintsUnlocked = prog.get().getHintsUnlocked();
            }
            bookmarked = bookmarkRepo.existsByUserIdAndProblemId(user.getId(), p.getId());
        }

        ProblemDetailView d = new ProblemDetailView();
        d.id = p.getId();
        d.title = p.getTitle();
        d.slug = p.getSlug();
        d.difficulty = p.getDifficulty();
        d.categoryId = p.getCategory().getId();
        d.categoryName = p.getCategory().getName();
        d.categorySlug = p.getCategory().getSlug();
        d.description = p.getDescription();
        d.inputFormat = p.getInputFormat();
        d.outputFormat = p.getOutputFormat();
        d.constraints = p.getConstraints();
        d.expectedTimeComplexity = p.getExpectedTimeComplexity();
        d.expectedSpaceComplexity = p.getExpectedSpaceComplexity();
        d.supportedLanguages = p.getSupportedLanguages();
        d.starterCodeJava = p.getStarterCodeJava();
        d.starterCodePython = p.getStarterCodePython();
        d.starterCodeJs = p.getStarterCodeJs();
        d.sampleTestCases = samples.stream().map(tc -> {
            TestCaseView tv = new TestCaseView();
            tv.id = tc.getId();
            tv.inputData = tc.getInputData();
            tv.expectedOutput = tc.getExpectedOutput();
            tv.isSample = true;
            tv.explanation = tc.getExplanation();
            tv.displayOrder = tc.getDisplayOrder();
            return tv;
        }).toList();
        d.totalTestCasesCount = totalTests;
        d.totalHintsCount = hintCount;
        d.userStatus = status;
        d.bookmarked = bookmarked;
        d.hintsUnlocked = hintsUnlocked;
        return d;
    }

    // ======================== HINTS & SOLUTIONS ========================

    @Transactional
    public List<HintView> getHintsForProblem(User user, String slug, Integer maxLevel) {
        CodingProblem p = findProblemBySlugOrThrow(slug);
        int requestedLevel = maxLevel != null ? Math.max(1, Math.min(3, maxLevel)) : 1;

        if (user != null) {
            UserProblemProgress prog = progressRepo.findByUserIdAndProblemId(user.getId(), p.getId())
                    .orElseGet(() -> {
                        UserProblemProgress np = new UserProblemProgress();
                        np.setUser(user);
                        np.setProblem(p);
                        np.setStatus("ATTEMPTED");
                        np.setAttemptsCount(0);
                        return np;
                    });
            if (requestedLevel > prog.getHintsUnlocked()) {
                prog.setHintsUnlocked(requestedLevel);
                progressRepo.save(prog);
            }
        }

        return hintRepo.findByProblemIdOrderByHintLevelAsc(p.getId()).stream()
                .filter(h -> h.getHintLevel() <= requestedLevel)
                .map(h -> {
                    HintView v = new HintView();
                    v.id = h.getId();
                    v.hintLevel = h.getHintLevel();
                    v.title = h.getTitle();
                    v.content = h.getContent();
                    return v;
                }).toList();
    }

    @Transactional(readOnly = true)
    public SolutionView getOfficialSolution(String slug) {
        CodingProblem p = findProblemBySlugOrThrow(slug);
        ProblemSolution sol = solutionRepo.findByProblemId(p.getId())
                .orElseThrow(() -> new NoSuchElementException("Official solution not available yet for: " + slug));

        SolutionView v = new SolutionView();
        v.problemId = p.getId();
        v.bruteForceApproach = sol.getBruteForceApproach();
        v.optimizedApproach = sol.getOptimizedApproach();
        v.javaSolution = sol.getJavaSolution();
        v.pythonSolution = sol.getPythonSolution();
        v.javascriptSolution = sol.getJavascriptSolution();
        v.timeComplexity = sol.getTimeComplexity();
        v.spaceComplexity = sol.getSpaceComplexity();
        v.dryRun = sol.getDryRun();
        return v;
    }

    // ======================== RUN & SUBMIT CODE (ISOLATED SANDBOX) ========================

    public CodeExecutionResponse runSampleCode(User user, String slug, ExecuteCodeRequest req) {
        CodingProblem p = findProblemBySlugOrThrow(slug);
        String lang = executorService.normalizeLanguage(req.language);
        validateSupportedLanguage(p, lang);

        List<ProblemTestCase> runCases;
        boolean usingCustomInput = req.customInput != null && !req.customInput.isBlank();
        if (usingCustomInput) {
            ProblemTestCase custom = new ProblemTestCase();
            custom.setInputData(req.customInput);
            custom.setExpectedOutput(null);
            custom.setIsSample(true);
            runCases = List.of(custom);
        } else {
            runCases = testCaseRepo.findByProblemIdAndIsSampleTrueOrderByDisplayOrderAscIdAsc(p.getId());
            if (runCases.isEmpty()) {
                throw new IllegalStateException("No sample test cases configured for this problem.");
            }
        }

        List<TestCaseResultView> results = executeTestCasesInParallel(lang, req.code, runCases, true);
        return buildExecutionResponse("RUN", results, usingCustomInput, null);
    }

    @Transactional
    public CodeExecutionResponse submitCode(User user, String slug, ExecuteCodeRequest req) {
        if (user == null) {
            throw new IllegalStateException("Authentication required to submit code.");
        }
        CodingProblem p = findProblemBySlugOrThrow(slug);
        String lang = executorService.normalizeLanguage(req.language);
        validateSupportedLanguage(p, lang);

        List<ProblemTestCase> allCases = testCaseRepo.findByProblemIdOrderByDisplayOrderAscIdAsc(p.getId());
        if (allCases.isEmpty()) {
            throw new IllegalStateException("No test cases configured for problem grading.");
        }

        // Execute against ALL test cases (Sample + Hidden) inside remote isolated containers
        List<TestCaseResultView> results = executeTestCasesInParallel(lang, req.code, allCases, false);
        CodeExecutionResponse resp = buildExecutionResponse("SUBMIT", results, false, null);

        // Persist submission record in MySQL
        UserProblemSubmission sub = new UserProblemSubmission();
        sub.setUser(user);
        sub.setProblem(p);
        sub.setLanguage(lang);
        sub.setSubmittedCode(req.code);
        sub.setVerdict(resp.verdict);
        sub.setPassedTestCases(resp.passedTestCases);
        sub.setTotalTestCases(resp.totalTestCases);
        sub.setExecutionTimeMs(resp.executionTimeMs);
        sub.setMemoryUsageKb(resp.memoryUsageKb);
        sub.setDiagnosticMessage(resp.diagnosticMessage);
        UserProblemSubmission saved = submissionRepo.save(sub);
        resp.submissionId = saved.getId();

        // Update UserProblemProgress
        UserProblemProgress prog = progressRepo.findByUserIdAndProblemId(user.getId(), p.getId())
                .orElseGet(() -> {
                    UserProblemProgress np = new UserProblemProgress();
                    np.setUser(user);
                    np.setProblem(p);
                    np.setStatus("ATTEMPTED");
                    np.setAttemptsCount(0);
                    return np;
                });
        prog.setAttemptsCount(prog.getAttemptsCount() + 1);
        prog.setLastAttemptedAt(LocalDateTime.now());
        if ("ACCEPTED".equals(resp.verdict)) {
            prog.setStatus("SOLVED");
            if (prog.getSolvedAt() == null) {
                prog.setSolvedAt(LocalDateTime.now());
            }
            if (prog.getBestRuntimeMs() == null || resp.executionTimeMs < prog.getBestRuntimeMs()) {
                prog.setBestRuntimeMs(resp.executionTimeMs);
            }
        }
        progressRepo.save(prog);

        // If submitted inside an active Timed Assessment / Interview Mode, update assessment score
        if (req.assessmentId != null) {
            updateAssessmentProblemAfterSubmit(user, req.assessmentId, p.getId(), resp.verdict);
        }

        return resp;
    }

    private List<TestCaseResultView> executeTestCasesInParallel(
            String lang, String code, List<ProblemTestCase> cases, boolean exposeAllDetails) {

        List<TestCaseResultView> out = new ArrayList<>(cases.size());
        for (int i = 0; i < cases.size(); i++) {
            final int testNum = i + 1;
            final ProblemTestCase tc = cases.get(i);
            SandboxedCodeExecutorService.SandboxRunResult run =
                    executorService.executeIsolated(lang, code, tc.getInputData());

            TestCaseResultView res = new TestCaseResultView();
            res.testNumber = testNum;
            res.isSample = Boolean.TRUE.equals(tc.getIsSample());
            res.executionTimeMs = run.executionTimeMs;

            boolean execOk = "EXECUTED_OK".equals(run.verdict);
            String actualNorm = normalizeOutput(run.stdout);
            String expectedNorm = tc.getExpectedOutput() != null ? normalizeOutput(tc.getExpectedOutput()) : null;

            if (!execOk) {
                res.passed = false;
                res.errorMessage = buildCaseError(run);
            } else if (expectedNorm == null) {
                res.passed = true;
            } else {
                res.passed = actualNorm.equals(expectedNorm);
                if (!res.passed) {
                    res.errorMessage = "Output mismatch";
                }
            }

            // CRITICAL: NEVER expose hidden test case input/expected/actual details to frontend
            if (exposeAllDetails || res.isSample) {
                res.input = tc.getInputData();
                res.expectedOutput = tc.getExpectedOutput();
                res.actualOutput = run.stdout;
            } else {
                res.input = null;
                res.expectedOutput = null;
                res.actualOutput = res.passed ? null : "[Hidden Test Case]";
            }
            out.add(res);

            // Fast-fail remaining test cases immediately on Compilation Error
            if ("COMPILATION_ERROR".equals(run.verdict)) {
                break;
            }
        }
        return out;
    }

    private CodeExecutionResponse buildExecutionResponse(
            String mode, List<TestCaseResultView> results, boolean customInputOnly, Long subId) {
        int passed = (int) results.stream().filter(r -> r.passed).count();
        long maxTime = results.stream().mapToLong(r -> r.executionTimeMs).max().orElse(0L);

        String finalVerdict = "ACCEPTED";
        String diag = "Passed " + passed + " / " + results.size() + " test case(s).";

        if (customInputOnly && passed == results.size()) {
            diag = "Executed cleanly on custom input in " + maxTime + " ms.";
        } else {
            for (TestCaseResultView r : results) {
                if (!r.passed && r.errorMessage != null) {
                    String err = r.errorMessage;
                    if (err.startsWith("COMPILATION_ERROR:")) {
                        finalVerdict = "COMPILATION_ERROR";
                        diag = err.substring("COMPILATION_ERROR:".length()).trim();
                        break;
                    } else if (err.startsWith("TIME_LIMIT_EXCEEDED:")) {
                        finalVerdict = "TIME_LIMIT_EXCEEDED";
                        diag = "Test #" + r.testNumber + " exceeded time limit.";
                        break;
                    } else if (err.startsWith("MEMORY_LIMIT_EXCEEDED:")) {
                        finalVerdict = "MEMORY_LIMIT_EXCEEDED";
                        diag = "Test #" + r.testNumber + " exceeded memory limit.";
                        break;
                    } else if (err.startsWith("RUNTIME_ERROR:")) {
                        finalVerdict = "RUNTIME_ERROR";
                        diag = err.substring("RUNTIME_ERROR:".length()).trim();
                        break;
                    } else {
                        finalVerdict = "WRONG_ANSWER";
                    }
                } else if (!r.passed) {
                    finalVerdict = "WRONG_ANSWER";
                }
            }
            if ("WRONG_ANSWER".equals(finalVerdict)) {
                diag = "Passed " + passed + " / " + results.size() + " test case(s). Check output formatting or edge cases.";
            }
        }

        CodeExecutionResponse resp = new CodeExecutionResponse();
        resp.mode = mode;
        resp.verdict = finalVerdict;
        resp.passedTestCases = passed;
        resp.totalTestCases = results.size();
        resp.executionTimeMs = maxTime;
        resp.memoryUsageKb = 16384L;
        resp.diagnosticMessage = diag;
        resp.testResults = results;
        resp.submissionId = subId;
        return resp;
    }

    private String buildCaseError(SandboxedCodeExecutorService.SandboxRunResult run) {
        return switch (run.verdict) {
            case "COMPILATION_ERROR" -> "COMPILATION_ERROR: " + (run.compileError != null ? run.compileError : "Compile error");
            case "TIME_LIMIT_EXCEEDED" -> "TIME_LIMIT_EXCEEDED: " + (run.stderr != null ? run.stderr : "Timed out");
            case "MEMORY_LIMIT_EXCEEDED" -> "MEMORY_LIMIT_EXCEEDED: " + (run.stderr != null ? run.stderr : "Out of memory");
            default -> "RUNTIME_ERROR: " + (run.stderr != null && !run.stderr.isBlank() ? run.stderr : "Non-zero exit");
        };
    }

    // ======================== SUBMISSIONS, BOOKMARKS & DAILY CHALLENGE ========================

    @Transactional(readOnly = true)
    public List<SubmissionHistoryView> listSubmissions(User user, String slug) {
        if (user == null) return List.of();
        List<UserProblemSubmission> list;
        if (slug != null && !slug.isBlank()) {
            CodingProblem p = findProblemBySlugOrThrow(slug);
            list = submissionRepo.findByUserIdAndProblemIdOrderBySubmittedAtDesc(user.getId(), p.getId());
        } else {
            list = submissionRepo.findByUserIdOrderBySubmittedAtDesc(user.getId());
        }
        return list.stream().limit(50).map(s -> {
            SubmissionHistoryView v = new SubmissionHistoryView();
            v.id = s.getId();
            v.problemId = s.getProblem().getId();
            v.problemTitle = s.getProblem().getTitle();
            v.problemSlug = s.getProblem().getSlug();
            v.language = s.getLanguage();
            v.submittedCode = s.getSubmittedCode();
            v.verdict = s.getVerdict();
            v.passedTestCases = s.getPassedTestCases();
            v.totalTestCases = s.getTotalTestCases();
            v.executionTimeMs = s.getExecutionTimeMs();
            v.memoryUsageKb = s.getMemoryUsageKb();
            v.diagnosticMessage = s.getDiagnosticMessage();
            v.submittedAt = s.getSubmittedAt();
            return v;
        }).toList();
    }

    @Transactional
    public Map<String, Object> toggleBookmark(User user, Long problemId, boolean add) {
        if (user == null) throw new IllegalStateException("Authentication required.");
        CodingProblem p = problemRepo.findById(problemId)
                .orElseThrow(() -> new NoSuchElementException("Problem not found: " + problemId));
        if (add) {
            if (!bookmarkRepo.existsByUserIdAndProblemId(user.getId(), problemId)) {
                UserCodingBookmark bm = new UserCodingBookmark();
                bm.setUser(user);
                bm.setProblem(p);
                bookmarkRepo.save(bm);
            }
        } else {
            bookmarkRepo.deleteByUserIdAndProblemId(user.getId(), problemId);
        }
        return Map.of("problemId", problemId, "bookmarked", add);
    }

    @Transactional(readOnly = true)
    public List<ProblemListItemView> listBookmarkedProblems(User user) {
        if (user == null) return List.of();
        Map<Long, String> statusMap = getUserStatusMap(user);
        Map<Long, Double> accMap = getProblemAcceptanceRates();
        return bookmarkRepo.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(b -> toListItem(
                        b.getProblem(),
                        statusMap.getOrDefault(b.getProblem().getId(), "UNSOLVED"),
                        true,
                        accMap.getOrDefault(b.getProblem().getId(), 0.0)))
                .toList();
    }

    @Transactional
    public DailyChallengeView getOrCreateTodayChallenge(User user) {
        LocalDate today = LocalDate.now();
        DailyCodingChallenge dcc = dailyRepo.findByChallengeDate(today).orElseGet(() -> {
            List<CodingProblem> all = problemRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
            if (all.isEmpty()) return null;
            int idx = Math.floorMod(today.toEpochDay(), all.size());
            DailyCodingChallenge created = new DailyCodingChallenge();
            created.setChallengeDate(today);
            created.setProblem(all.get(idx));
            return dailyRepo.save(created);
        });
        if (dcc == null) return null;
        Set<Long> solvedIds = getSolvedProblemIds(user);
        return toDailyView(dcc, solvedIds.contains(dcc.getProblem().getId()));
    }

    @Transactional(readOnly = true)
    public List<DailyChallengeView> getDailyChallengeHistory(User user) {
        Set<Long> solvedIds = getSolvedProblemIds(user);
        return dailyRepo.findTop14ByOrderByChallengeDateDesc().stream()
                .map(d -> toDailyView(d, solvedIds.contains(d.getProblem().getId())))
                .toList();
    }

    // ======================== DASHBOARD & ANALYTICS ========================

    @Transactional
    public DashboardSummaryView getDashboardSummary(User user) {
        List<CodingProblem> activeProblems = problemRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
        List<ProblemCategory> categories = categoryRepo.findByIsActiveTrueOrderByDisplayOrderAscNameAsc();
        DailyChallengeView todayChallenge = getOrCreateTodayChallenge(user);

        Map<Long, String> statusMap = getUserStatusMap(user);
        Set<Long> solvedIds = statusMap.entrySet().stream()
                .filter(e -> "SOLVED".equals(e.getValue()))
                .map(Map.Entry::getKey)
                .collect(Collectors.toSet());
        long solvedCount = solvedIds.size();
        long attemptedOnlyCount = statusMap.values().stream().filter(s -> "ATTEMPTED".equals(s)).count();
        long totalProblems = activeProblems.size();

        List<UserProblemSubmission> userSubs = user != null
                ? submissionRepo.findByUserIdOrderBySubmittedAtDesc(user.getId())
                : List.of();
        long totalSubs = userSubs.size();
        long acceptedSubs = userSubs.stream().filter(s -> "ACCEPTED".equals(s.getVerdict())).count();
        double accuracy = totalSubs == 0 ? 0.0 : Math.round((acceptedSubs * 1000.0) / totalSubs) / 10.0;
        long avgRuntime = (long) userSubs.stream()
                .filter(s -> s.getExecutionTimeMs() != null && "ACCEPTED".equals(s.getVerdict()))
                .mapToLong(UserProblemSubmission::getExecutionTimeMs)
                .average()
                .orElse(0.0);

        int streak = computeUserStreak(userSubs);

        // Difficulty breakdown
        long easyTotal = 0, easySolved = 0, medTotal = 0, medSolved = 0, hardTotal = 0, hardSolved = 0;
        for (CodingProblem p : activeProblems) {
            boolean s = solvedIds.contains(p.getId());
            if ("Easy".equalsIgnoreCase(p.getDifficulty())) { easyTotal++; if (s) easySolved++; }
            else if ("Medium".equalsIgnoreCase(p.getDifficulty())) { medTotal++; if (s) medSolved++; }
            else { hardTotal++; if (s) hardSolved++; }
        }

        // Topic-wise progress + strongest/weakest topics
        Map<Long, List<CodingProblem>> probsByCat = activeProblems.stream()
                .collect(Collectors.groupingBy(p -> p.getCategory().getId()));
        List<TopicProgressView> topicProgress = new ArrayList<>();
        for (ProblemCategory c : categories) {
            List<CodingProblem> catList = probsByCat.getOrDefault(c.getId(), List.of());
            long cSolved = catList.stream().filter(p -> solvedIds.contains(p.getId())).count();
            long cAttempted = catList.stream().filter(p -> statusMap.containsKey(p.getId())).count();
            TopicProgressView tp = new TopicProgressView();
            tp.categoryId = c.getId();
            tp.categoryName = c.getName();
            tp.categorySlug = c.getSlug();
            tp.total = catList.size();
            tp.solved = cSolved;
            tp.attempted = cAttempted;
            tp.accuracyPercentage = catList.isEmpty() ? 0.0 : Math.round((cSolved * 1000.0) / catList.size()) / 10.0;
            topicProgress.add(tp);
        }

        List<String> strongest = topicProgress.stream()
                .filter(t -> t.solved > 0)
                .sorted(Comparator.comparingDouble((TopicProgressView t) -> t.accuracyPercentage).reversed())
                .limit(3)
                .map(t -> t.categoryName)
                .toList();

        List<String> weakest = topicProgress.stream()
                .filter(t -> t.total > 0 && t.solved < t.total)
                .sorted(Comparator.comparingDouble(t -> t.accuracyPercentage))
                .limit(3)
                .map(t -> t.categoryName)
                .toList();

        // Recently solved
        Set<Long> bookmarkedIds = getBookmarkedProblemIds(user);
        Map<Long, Double> acceptanceMap = getProblemAcceptanceRates();
        List<ProblemListItemView> recentlySolved = user != null
                ? progressRepo.findTop5ByUserIdAndStatusOrderBySolvedAtDesc(user.getId(), "SOLVED").stream()
                        .map(pr -> toListItem(pr.getProblem(), "SOLVED",
                                bookmarkedIds.contains(pr.getProblem().getId()),
                                acceptanceMap.getOrDefault(pr.getProblem().getId(), 0.0)))
                        .toList()
                : List.of();

        // Recommended problems (prioritize unsolved problems from weakest categories + Easy/Medium first)
        Set<String> weakNames = new HashSet<>(weakest);
        List<ProblemListItemView> recommended = activeProblems.stream()
                .filter(p -> !solvedIds.contains(p.getId()))
                .sorted(Comparator
                        .comparingInt((CodingProblem p) -> "ATTEMPTED".equals(statusMap.get(p.getId())) ? 0 : 1)
                        .thenComparingInt(p -> weakNames.contains(p.getCategory().getName()) ? 0 : 1)
                        .thenComparingInt(p -> diffRank(p.getDifficulty())))
                .limit(5)
                .map(p -> toListItem(p, statusMap.getOrDefault(p.getId(), "UNSOLVED"),
                        bookmarkedIds.contains(p.getId()),
                        acceptanceMap.getOrDefault(p.getId(), 0.0)))
                .toList();

        DashboardSummaryView dash = new DashboardSummaryView();
        dash.totalProblems = totalProblems;
        dash.solvedProblems = solvedCount;
        dash.attemptedProblems = attemptedOnlyCount;
        dash.unsolvedProblems = Math.max(0, totalProblems - solvedCount - attemptedOnlyCount);
        dash.totalSubmissions = totalSubs;
        dash.acceptedSubmissions = acceptedSubs;
        dash.accuracyPercentage = accuracy;
        dash.currentStreak = streak;
        dash.averageRuntimeMs = avgRuntime;
        dash.dailyChallenge = todayChallenge;
        dash.previousDailyChallenges = getDailyChallengeHistory(user);
        dash.recentlySolved = recentlySolved;
        dash.recommendedProblems = recommended;
        dash.topicProgress = topicProgress;
        dash.easyTotal = easyTotal;
        dash.easySolved = easySolved;
        dash.mediumTotal = medTotal;
        dash.mediumSolved = medSolved;
        dash.hardTotal = hardTotal;
        dash.hardSolved = hardSolved;
        dash.strongestTopics = strongest;
        dash.weakestTopics = weakest;
        dash.weeklyActivity = buildActivitySeries(userSubs, 7);
        dash.monthlyActivity = buildActivitySeries(userSubs, 30);
        return dash;
    }

    // ======================== INTERVIEW MODE & TOPIC ASSESSMENTS ========================

    @Transactional
    public AssessmentView startAssessment(User user, AssessmentStartRequest req) {
        if (user == null) throw new IllegalStateException("Authentication required to start an assessment.");
        String type = req.assessmentType != null ? req.assessmentType.toUpperCase(Locale.ROOT) : "INTERVIEW_MODE";
        int duration = req.durationMinutes != null && req.durationMinutes > 0 ? req.durationMinutes : 30;
        int easyTarget = req.easyCount != null ? Math.max(0, req.easyCount) : 1;
        int medTarget = req.mediumCount != null ? Math.max(0, req.mediumCount) : 2;
        int hardTarget = req.hardCount != null ? Math.max(0, req.hardCount) : 0;

        List<CodingProblem> pool = problemRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
        if (req.topicSlug != null && !req.topicSlug.isBlank() && !"dsa".equalsIgnoreCase(req.topicSlug) && !"java-coding".equalsIgnoreCase(req.topicSlug)) {
            pool = pool.stream()
                    .filter(p -> p.getCategory().getSlug().equalsIgnoreCase(req.topicSlug))
                    .toList();
        }
        if (pool.isEmpty()) {
            pool = problemRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc();
        }

        List<CodingProblem> picked = new ArrayList<>();
        Set<Long> usedIds = new HashSet<>();
        pickByDifficulty(pool, "Easy", easyTarget, picked, usedIds);
        pickByDifficulty(pool, "Medium", medTarget, picked, usedIds);
        pickByDifficulty(pool, "Hard", hardTarget, picked, usedIds);

        int desiredTotal = Math.max(1, easyTarget + medTarget + hardTarget);
        List<CodingProblem> remaining = new ArrayList<>(pool.stream().filter(p -> !usedIds.contains(p.getId())).toList());
        Collections.shuffle(remaining);
        for (CodingProblem p : remaining) {
            if (picked.size() >= desiredTotal) break;
            picked.add(p);
            usedIds.add(p.getId());
        }

        CodingAssessment ca = new CodingAssessment();
        ca.setUser(user);
        ca.setAssessmentType(type);
        ca.setTopicFilter(req.topicSlug);
        ca.setTitle(req.title != null && !req.title.isBlank()
                ? req.title.trim()
                : ("TOPIC_ASSESSMENT".equals(type) ? "Topic Coding Assessment" : "Timed Coding Interview"));
        ca.setDurationMinutes(duration);
        ca.setHintsDisabled(true);
        ca.setStatus("IN_PROGRESS");
        ca.setTotalQuestions(picked.size());
        ca.setSolvedQuestions(0);
        ca.setScorePercentage(0.0);
        ca.setExpiresAt(LocalDateTime.now().plusMinutes(duration));
        ca = assessmentRepo.save(ca);

        for (int i = 0; i < picked.size(); i++) {
            CodingAssessmentProblem cap = new CodingAssessmentProblem();
            cap.setAssessment(ca);
            cap.setProblem(picked.get(i));
            cap.setQuestionOrder(i + 1);
            cap.setSolved(false);
            assessmentProblemRepo.save(cap);
        }

        return toAssessmentView(ca);
    }

    @Transactional
    public List<AssessmentView> listAssessments(User user) {
        if (user == null) return List.of();
        return assessmentRepo.findByUserIdOrderByStartedAtDesc(user.getId()).stream()
                .map(this::toAssessmentView)
                .toList();
    }

    @Transactional
    public AssessmentView getAssessment(User user, Long assessmentId) {
        if (user == null) throw new IllegalStateException("Authentication required.");
        CodingAssessment ca = assessmentRepo.findByIdAndUserId(assessmentId, user.getId())
                .orElseThrow(() -> new NoSuchElementException("Assessment not found: " + assessmentId));
        refreshExpirationIfNeeded(ca);
        return toAssessmentView(ca);
    }

    @Transactional
    public AssessmentView finishAssessment(User user, Long assessmentId) {
        if (user == null) throw new IllegalStateException("Authentication required.");
        CodingAssessment ca = assessmentRepo.findByIdAndUserId(assessmentId, user.getId())
                .orElseThrow(() -> new NoSuchElementException("Assessment not found: " + assessmentId));
        if ("IN_PROGRESS".equals(ca.getStatus())) {
            ca.setStatus("COMPLETED");
            ca.setCompletedAt(LocalDateTime.now());
            recomputeAssessmentScore(ca);
        }
        return toAssessmentView(ca);
    }

    private void updateAssessmentProblemAfterSubmit(User user, Long assessmentId, Long problemId, String verdict) {
        assessmentRepo.findByIdAndUserId(assessmentId, user.getId()).ifPresent(ca -> {
            refreshExpirationIfNeeded(ca);
            if (!"IN_PROGRESS".equals(ca.getStatus())) return;
            List<CodingAssessmentProblem> items = assessmentProblemRepo.findByAssessmentIdOrderByQuestionOrderAsc(ca.getId());
            for (CodingAssessmentProblem item : items) {
                if (item.getProblem().getId().equals(problemId)) {
                    item.setBestVerdict(verdict);
                    if ("ACCEPTED".equals(verdict)) {
                        item.setSolved(true);
                    }
                    assessmentProblemRepo.save(item);
                    break;
                }
            }
            recomputeAssessmentScore(ca);
        });
    }

    private void refreshExpirationIfNeeded(CodingAssessment ca) {
        if ("IN_PROGRESS".equals(ca.getStatus()) && ca.getExpiresAt() != null && LocalDateTime.now().isAfter(ca.getExpiresAt())) {
            ca.setStatus("EXPIRED");
            ca.setCompletedAt(ca.getExpiresAt());
            recomputeAssessmentScore(ca);
        }
    }

    private void recomputeAssessmentScore(CodingAssessment ca) {
        List<CodingAssessmentProblem> items = assessmentProblemRepo.findByAssessmentIdOrderByQuestionOrderAsc(ca.getId());
        int solved = (int) items.stream().filter(CodingAssessmentProblem::getSolved).count();
        int total = items.size();
        ca.setSolvedQuestions(solved);
        ca.setTotalQuestions(total);
        ca.setScorePercentage(total == 0 ? 0.0 : Math.round((solved * 1000.0) / total) / 10.0);
        assessmentRepo.save(ca);
    }

    private void pickByDifficulty(List<CodingProblem> pool, String diff, int count,
                                  List<CodingProblem> picked, Set<Long> used) {
        if (count <= 0) return;
        List<CodingProblem> candidates = new ArrayList<>(pool.stream()
                .filter(p -> p.getDifficulty().equalsIgnoreCase(diff) && !used.contains(p.getId()))
                .toList());
        Collections.shuffle(candidates);
        for (int i = 0; i < Math.min(count, candidates.size()); i++) {
            picked.add(candidates.get(i));
            used.add(candidates.get(i).getId());
        }
    }

    private AssessmentView toAssessmentView(CodingAssessment ca) {
        refreshExpirationIfNeeded(ca);
        List<CodingAssessmentProblem> caps = assessmentProblemRepo.findByAssessmentIdOrderByQuestionOrderAsc(ca.getId());
        AssessmentView v = new AssessmentView();
        v.id = ca.getId();
        v.title = ca.getTitle();
        v.assessmentType = ca.getAssessmentType();
        v.topicFilter = ca.getTopicFilter();
        v.durationMinutes = ca.getDurationMinutes();
        v.hintsDisabled = ca.getHintsDisabled();
        v.status = ca.getStatus();
        v.totalQuestions = ca.getTotalQuestions();
        v.solvedQuestions = ca.getSolvedQuestions();
        v.scorePercentage = ca.getScorePercentage();
        v.startedAt = ca.getStartedAt();
        v.expiresAt = ca.getExpiresAt();
        v.completedAt = ca.getCompletedAt();
        v.problems = caps.stream().map(cap -> {
            AssessmentProblemItemView item = new AssessmentProblemItemView();
            item.problemId = cap.getProblem().getId();
            item.title = cap.getProblem().getTitle();
            item.slug = cap.getProblem().getSlug();
            item.difficulty = cap.getProblem().getDifficulty();
            item.categoryName = cap.getProblem().getCategory().getName();
            item.questionOrder = cap.getQuestionOrder();
            item.solved = cap.getSolved();
            item.bestVerdict = cap.getBestVerdict();
            return item;
        }).toList();
        return v;
    }

    // ======================== INTERNAL HELPERS ========================

    private CodingProblem findProblemBySlugOrThrow(String slug) {
        return problemRepo.findBySlug(slug)
                .filter(CodingProblem::getIsActive)
                .orElseThrow(() -> new NoSuchElementException("Problem not found: " + slug));
    }

    private void validateSupportedLanguage(CodingProblem p, String lang) {
        String allowed = p.getSupportedLanguages() != null ? p.getSupportedLanguages().toUpperCase(Locale.ROOT) : "JAVA,PYTHON,JAVASCRIPT";
        if (!allowed.contains(lang)) {
            throw new IllegalArgumentException("Language " + lang + " is not enabled for this problem.");
        }
    }

    private String normalizeOutput(String raw) {
        if (raw == null) return "";
        String[] lines = raw.replace("\r\n", "\n").replace('\r', '\n').split("\n");
        List<String> trimmed = new ArrayList<>();
        for (String line : lines) {
            trimmed.add(line.replaceAll("\\s+$", ""));
        }
        while (!trimmed.isEmpty() && trimmed.get(trimmed.size() - 1).isEmpty()) {
            trimmed.remove(trimmed.size() - 1);
        }
        return String.join("\n", trimmed).trim();
    }

    private Map<Long, String> getUserStatusMap(User user) {
        if (user == null) return Map.of();
        return progressRepo.findByUserId(user.getId()).stream()
                .collect(Collectors.toMap(p -> p.getProblem().getId(), UserProblemProgress::getStatus, (a, b) -> a));
    }

    private Set<Long> getSolvedProblemIds(User user) {
        if (user == null) return Set.of();
        return progressRepo.findByUserId(user.getId()).stream()
                .filter(p -> "SOLVED".equals(p.getStatus()))
                .map(p -> p.getProblem().getId())
                .collect(Collectors.toSet());
    }

    private Set<Long> getBookmarkedProblemIds(User user) {
        if (user == null) return Set.of();
        return bookmarkRepo.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(b -> b.getProblem().getId())
                .collect(Collectors.toSet());
    }

    private Map<Long, Double> getProblemAcceptanceRates() {
        Map<Long, Double> rates = new HashMap<>();
        for (Object[] row : submissionRepo.aggregateProblemSubmissionStats()) {
            Long pid = ((Number) row[0]).longValue();
            long total = ((Number) row[3]).longValue();
            long acc = ((Number) row[4]).longValue();
            rates.put(pid, total == 0 ? 0.0 : Math.round((acc * 1000.0) / total) / 10.0);
        }
        return rates;
    }

    private ProblemListItemView toListItem(CodingProblem p, String status, boolean bookmarked, double accRate) {
        ProblemListItemView v = new ProblemListItemView();
        v.id = p.getId();
        v.title = p.getTitle();
        v.slug = p.getSlug();
        v.difficulty = p.getDifficulty();
        v.categoryId = p.getCategory().getId();
        v.categoryName = p.getCategory().getName();
        v.categorySlug = p.getCategory().getSlug();
        v.status = status;
        v.bookmarked = bookmarked;
        v.acceptanceRate = accRate;
        v.displayOrder = p.getDisplayOrder();
        v.isActive = p.getIsActive();
        return v;
    }

    private DailyChallengeView toDailyView(DailyCodingChallenge d, boolean solvedToday) {
        DailyChallengeView v = new DailyChallengeView();
        v.challengeDate = d.getChallengeDate();
        v.problemId = d.getProblem().getId();
        v.slug = d.getProblem().getSlug();
        v.title = d.getProblem().getTitle();
        v.difficulty = d.getProblem().getDifficulty();
        v.categoryName = d.getProblem().getCategory().getName();
        v.solvedToday = solvedToday;
        return v;
    }

    private int computeUserStreak(List<UserProblemSubmission> subs) {
        Set<LocalDate> acceptedDays = subs.stream()
                .filter(s -> "ACCEPTED".equals(s.getVerdict()) && s.getSubmittedAt() != null)
                .map(s -> s.getSubmittedAt().toLocalDate())
                .collect(Collectors.toSet());
        if (acceptedDays.isEmpty()) return 0;

        LocalDate cursor = acceptedDays.contains(LocalDate.now())
                ? LocalDate.now()
                : (acceptedDays.contains(LocalDate.now().minusDays(1)) ? LocalDate.now().minusDays(1) : null);
        if (cursor == null) return 0;
        int streak = 0;
        while (acceptedDays.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }
        return streak;
    }

    private List<ActivityDayView> buildActivitySeries(List<UserProblemSubmission> subs, int days) {
        Map<LocalDate, long[]> counts = new HashMap<>();
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(days - 1L);
        for (UserProblemSubmission s : subs) {
            if (s.getSubmittedAt() == null) continue;
            LocalDate d = s.getSubmittedAt().toLocalDate();
            if (d.isBefore(start) || d.isAfter(end)) continue;
            long[] pair = counts.computeIfAbsent(d, k -> new long[2]);
            pair[0]++;
            if ("ACCEPTED".equals(s.getVerdict())) pair[1]++;
        }
        List<ActivityDayView> list = new ArrayList<>();
        for (int i = days - 1; i >= 0; i--) {
            LocalDate d = end.minusDays(i);
            long[] pair = counts.getOrDefault(d, new long[]{0L, 0L});
            ActivityDayView a = new ActivityDayView();
            a.date = d.toString();
            a.submissions = pair[0];
            a.accepted = pair[1];
            list.add(a);
        }
        return list;
    }

    private int diffRank(String d) {
        if ("Easy".equalsIgnoreCase(d)) return 1;
        if ("Medium".equalsIgnoreCase(d)) return 2;
        return 3;
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank() || "ALL".equalsIgnoreCase(s)) ? null : s.trim();
    }
}
