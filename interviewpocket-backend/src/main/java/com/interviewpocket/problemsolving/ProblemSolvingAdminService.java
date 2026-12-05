package com.interviewpocket.problemsolving;

import com.interviewpocket.problemsolving.ProblemSolvingDto.*;
import com.interviewpocket.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@Transactional
public class ProblemSolvingAdminService {

    private final ProblemCategoryRepository categoryRepo;
    private final CodingProblemRepository problemRepo;
    private final ProblemTestCaseRepository testCaseRepo;
    private final ProblemHintRepository hintRepo;
    private final ProblemSolutionRepository solutionRepo;
    private final UserProblemProgressRepository progressRepo;
    private final UserProblemSubmissionRepository submissionRepo;
    private final UserCodingBookmarkRepository bookmarkRepo;
    private final DailyCodingChallengeRepository dailyRepo;
    private final CodingAssessmentProblemRepository assessmentProblemRepo;
    private final UserRepository userRepo;

    public ProblemSolvingAdminService(ProblemCategoryRepository categoryRepo,
                                      CodingProblemRepository problemRepo,
                                      ProblemTestCaseRepository testCaseRepo,
                                      ProblemHintRepository hintRepo,
                                      ProblemSolutionRepository solutionRepo,
                                      UserProblemProgressRepository progressRepo,
                                      UserProblemSubmissionRepository submissionRepo,
                                      UserCodingBookmarkRepository bookmarkRepo,
                                      DailyCodingChallengeRepository dailyRepo,
                                      CodingAssessmentProblemRepository assessmentProblemRepo,
                                      UserRepository userRepo) {
        this.categoryRepo = categoryRepo;
        this.problemRepo = problemRepo;
        this.testCaseRepo = testCaseRepo;
        this.hintRepo = hintRepo;
        this.solutionRepo = solutionRepo;
        this.progressRepo = progressRepo;
        this.submissionRepo = submissionRepo;
        this.bookmarkRepo = bookmarkRepo;
        this.dailyRepo = dailyRepo;
        this.assessmentProblemRepo = assessmentProblemRepo;
        this.userRepo = userRepo;
    }

    // --- CATEGORIES CRUD ---

    @Transactional(readOnly = true)
    public List<CategoryView> listAllCategories() {
        return categoryRepo.findAllByOrderByDisplayOrderAscNameAsc().stream().map(c -> {
            CategoryView v = new CategoryView();
            v.id = c.getId();
            v.name = c.getName();
            v.slug = c.getSlug();
            v.description = c.getDescription();
            v.displayOrder = c.getDisplayOrder();
            v.isActive = c.getIsActive();
            v.problemCount = problemRepo.countByCategoryIdAndIsActiveTrue(c.getId());
            return v;
        }).toList();
    }

    public ProblemCategory createCategory(CategoryView req) {
        if (req.name == null || req.name.isBlank()) throw new IllegalArgumentException("Category name is required.");
        String slug = (req.slug != null && !req.slug.isBlank()) ? slugify(req.slug) : slugify(req.name);
        if (categoryRepo.findBySlug(slug).isPresent()) {
            throw new IllegalArgumentException("Category slug already exists: " + slug);
        }
        ProblemCategory c = new ProblemCategory();
        c.setName(req.name.trim());
        c.setSlug(slug);
        c.setDescription(req.description);
        c.setDisplayOrder(req.displayOrder != null ? req.displayOrder : 1);
        c.setIsActive(req.isActive != null ? req.isActive : true);
        return categoryRepo.save(c);
    }

    public ProblemCategory updateCategory(Long id, CategoryView req) {
        ProblemCategory c = categoryRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found: " + id));
        if (req.name != null && !req.name.isBlank()) c.setName(req.name.trim());
        if (req.slug != null && !req.slug.isBlank()) c.setSlug(slugify(req.slug));
        if (req.description != null) c.setDescription(req.description);
        if (req.displayOrder != null) c.setDisplayOrder(req.displayOrder);
        if (req.isActive != null) c.setIsActive(req.isActive);
        return categoryRepo.save(c);
    }

    public void deleteCategory(Long id) {
        if (problemRepo.countByCategoryIdAndIsActiveTrue(id) > 0) {
            throw new IllegalStateException("Cannot delete a category that still has active coding problems.");
        }
        categoryRepo.deleteById(id);
    }

    // --- PROBLEMS CRUD ---

    @Transactional(readOnly = true)
    public List<ProblemListItemView> listAllProblems() {
        return problemRepo.findAllByOrderByDisplayOrderAscIdAsc().stream().map(p -> {
            ProblemListItemView v = new ProblemListItemView();
            v.id = p.getId();
            v.title = p.getTitle();
            v.slug = p.getSlug();
            v.difficulty = p.getDifficulty();
            v.categoryId = p.getCategory().getId();
            v.categoryName = p.getCategory().getName();
            v.categorySlug = p.getCategory().getSlug();
            v.displayOrder = p.getDisplayOrder();
            v.isActive = p.getIsActive();
            return v;
        }).toList();
    }

    @Transactional(readOnly = true)
    public AdminProblemDetailView getAdminProblemDetail(Long id) {
        CodingProblem p = problemRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Problem not found: " + id));

        AdminProblemDetailView v = new AdminProblemDetailView();
        v.id = p.getId();
        v.categoryId = p.getCategory().getId();
        v.categoryName = p.getCategory().getName();
        v.title = p.getTitle();
        v.slug = p.getSlug();
        v.difficulty = p.getDifficulty();
        v.description = p.getDescription();
        v.inputFormat = p.getInputFormat();
        v.outputFormat = p.getOutputFormat();
        v.constraints = p.getConstraints();
        v.expectedTimeComplexity = p.getExpectedTimeComplexity();
        v.expectedSpaceComplexity = p.getExpectedSpaceComplexity();
        v.supportedLanguages = p.getSupportedLanguages();
        v.starterCodeJava = p.getStarterCodeJava();
        v.starterCodePython = p.getStarterCodePython();
        v.starterCodeJs = p.getStarterCodeJs();
        v.displayOrder = p.getDisplayOrder();
        v.isActive = p.getIsActive();

        v.testCases = testCaseRepo.findByProblemIdOrderByDisplayOrderAscIdAsc(p.getId()).stream().map(tc -> {
            TestCaseView tv = new TestCaseView();
            tv.id = tc.getId();
            tv.inputData = tc.getInputData();
            tv.expectedOutput = tc.getExpectedOutput();
            tv.isSample = tc.getIsSample();
            tv.explanation = tc.getExplanation();
            tv.displayOrder = tc.getDisplayOrder();
            return tv;
        }).toList();

        v.hints = hintRepo.findByProblemIdOrderByHintLevelAsc(p.getId()).stream().map(h -> {
            HintView hv = new HintView();
            hv.id = h.getId();
            hv.hintLevel = h.getHintLevel();
            hv.title = h.getTitle();
            hv.content = h.getContent();
            return hv;
        }).toList();

        solutionRepo.findByProblemId(p.getId()).ifPresent(s -> {
            SolutionView sv = new SolutionView();
            sv.problemId = p.getId();
            sv.bruteForceApproach = s.getBruteForceApproach();
            sv.optimizedApproach = s.getOptimizedApproach();
            sv.javaSolution = s.getJavaSolution();
            sv.pythonSolution = s.getPythonSolution();
            sv.javascriptSolution = s.getJavascriptSolution();
            sv.timeComplexity = s.getTimeComplexity();
            sv.spaceComplexity = s.getSpaceComplexity();
            sv.dryRun = s.getDryRun();
            v.solution = sv;
        });
        return v;
    }

    public AdminProblemDetailView createProblem(AdminProblemRequest req) {
        ProblemCategory cat = categoryRepo.findById(req.categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found: " + req.categoryId));
        if (req.title == null || req.title.isBlank()) throw new IllegalArgumentException("Problem title is required.");

        String slug = (req.slug != null && !req.slug.isBlank()) ? slugify(req.slug) : slugify(req.title);
        if (problemRepo.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }

        CodingProblem p = new CodingProblem();
        p.setCategory(cat);
        p.setSlug(slug);
        applyProblemFields(p, req);
        p = problemRepo.save(p);

        saveProblemChildren(p, req);
        return getAdminProblemDetail(p.getId());
    }

    public AdminProblemDetailView updateProblem(Long id, AdminProblemRequest req) {
        CodingProblem p = problemRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Problem not found: " + id));
        if (req.categoryId != null && !p.getCategory().getId().equals(req.categoryId)) {
            ProblemCategory cat = categoryRepo.findById(req.categoryId)
                    .orElseThrow(() -> new IllegalArgumentException("Category not found: " + req.categoryId));
            p.setCategory(cat);
        }
        if (req.slug != null && !req.slug.isBlank()) {
            String nextSlug = slugify(req.slug);
            problemRepo.findBySlug(nextSlug).filter(o -> !o.getId().equals(id)).ifPresent(o -> {
                throw new IllegalArgumentException("Problem slug already exists: " + nextSlug);
            });
            p.setSlug(nextSlug);
        }
        applyProblemFields(p, req);
        p = problemRepo.save(p);

        saveProblemChildren(p, req);
        return getAdminProblemDetail(p.getId());
    }

    public void deleteProblem(Long id) {
        if (!problemRepo.existsById(id)) throw new IllegalArgumentException("Problem not found: " + id);
        assessmentProblemRepo.deleteByProblemId(id);
        dailyRepo.deleteByProblemId(id);
        bookmarkRepo.deleteByProblemId(id);
        submissionRepo.deleteByProblemId(id);
        progressRepo.deleteByProblemId(id);
        solutionRepo.deleteByProblemId(id);
        hintRepo.deleteByProblemId(id);
        testCaseRepo.deleteByProblemId(id);
        problemRepo.deleteById(id);
    }

    private void applyProblemFields(CodingProblem p, AdminProblemRequest req) {
        if (req.title != null && !req.title.isBlank()) p.setTitle(req.title.trim());
        p.setDifficulty(req.difficulty != null && !req.difficulty.isBlank() ? req.difficulty : "Easy");
        p.setDescription(requireNonBlank(req.description, "Description is required"));
        p.setInputFormat(requireNonBlank(req.inputFormat, "Input format is required"));
        p.setOutputFormat(requireNonBlank(req.outputFormat, "Output format is required"));
        p.setConstraints(requireNonBlank(req.constraints, "Constraints are required"));
        p.setExpectedTimeComplexity(req.expectedTimeComplexity);
        p.setExpectedSpaceComplexity(req.expectedSpaceComplexity);
        p.setSupportedLanguages(req.supportedLanguages != null && !req.supportedLanguages.isBlank()
                ? req.supportedLanguages.toUpperCase(Locale.ROOT)
                : "JAVA,PYTHON,JAVASCRIPT");
        p.setStarterCodeJava(req.starterCodeJava);
        p.setStarterCodePython(req.starterCodePython);
        p.setStarterCodeJs(req.starterCodeJs);
        if (req.displayOrder != null) p.setDisplayOrder(req.displayOrder);
        if (req.isActive != null) p.setIsActive(req.isActive);
    }

    private void saveProblemChildren(CodingProblem p, AdminProblemRequest req) {
        if (req.testCases != null) {
            testCaseRepo.deleteByProblemId(p.getId());
            int idx = 1;
            for (TestCaseView tv : req.testCases) {
                if (tv.inputData == null || tv.expectedOutput == null) continue;
                ProblemTestCase tc = new ProblemTestCase();
                tc.setProblem(p);
                tc.setInputData(tv.inputData);
                tc.setExpectedOutput(tv.expectedOutput);
                tc.setIsSample(Boolean.TRUE.equals(tv.isSample));
                tc.setExplanation(tv.explanation);
                tc.setDisplayOrder(tv.displayOrder != null ? tv.displayOrder : idx);
                testCaseRepo.save(tc);
                idx++;
            }
        }

        if (req.hints != null) {
            hintRepo.deleteByProblemId(p.getId());
            int lvl = 1;
            for (HintView hv : req.hints) {
                if (hv.content == null || hv.content.isBlank()) continue;
                ProblemHint h = new ProblemHint();
                h.setProblem(p);
                h.setHintLevel(hv.hintLevel != null ? hv.hintLevel : lvl);
                h.setTitle(hv.title != null && !hv.title.isBlank() ? hv.title.trim() : "Hint " + lvl);
                h.setContent(hv.content.trim());
                hintRepo.save(h);
                lvl++;
            }
        }

        if (req.solution != null && req.solution.optimizedApproach != null && !req.solution.optimizedApproach.isBlank()) {
            ProblemSolution s = solutionRepo.findByProblemId(p.getId()).orElseGet(() -> {
                ProblemSolution ns = new ProblemSolution();
                ns.setProblem(p);
                return ns;
            });
            s.setBruteForceApproach(defaultStr(req.solution.bruteForceApproach));
            s.setOptimizedApproach(defaultStr(req.solution.optimizedApproach));
            s.setJavaSolution(defaultStr(req.solution.javaSolution));
            s.setPythonSolution(defaultStr(req.solution.pythonSolution));
            s.setJavascriptSolution(defaultStr(req.solution.javascriptSolution));
            s.setTimeComplexity(req.solution.timeComplexity != null && !req.solution.timeComplexity.isBlank() ? req.solution.timeComplexity : "O(N)");
            s.setSpaceComplexity(req.solution.spaceComplexity != null && !req.solution.spaceComplexity.isBlank() ? req.solution.spaceComplexity : "O(1)");
            s.setDryRun(defaultStr(req.solution.dryRun));
            solutionRepo.save(s);
        }
    }

    // --- ADMIN ANALYTICS ---

    @Transactional(readOnly = true)
    public AdminAnalyticsView getAdminAnalytics() {
        AdminAnalyticsView v = new AdminAnalyticsView();
        v.totalStudents = userRepo.count();
        v.totalProblems = problemRepo.count();
        v.totalSubmissions = submissionRepo.count();
        v.acceptedSubmissions = submissionRepo.countByVerdict("ACCEPTED");
        v.acceptanceRate = v.totalSubmissions == 0
                ? 0.0
                : Math.round((v.acceptedSubmissions * 1000.0) / v.totalSubmissions) / 10.0;

        List<ProblemStatRow> stats = new ArrayList<>();
        for (Object[] row : submissionRepo.aggregateProblemSubmissionStats()) {
            ProblemStatRow r = new ProblemStatRow();
            r.problemId = ((Number) row[0]).longValue();
            r.title = String.valueOf(row[1]);
            r.difficulty = String.valueOf(row[2]);
            r.totalAttempts = ((Number) row[3]).longValue();
            r.acceptedAttempts = ((Number) row[4]).longValue();
            r.acceptanceRate = r.totalAttempts == 0 ? 0.0 : Math.round((r.acceptedAttempts * 1000.0) / r.totalAttempts) / 10.0;
            stats.add(r);
        }

        v.mostAttemptedProblems = stats.stream().limit(5).toList();
        v.mostDifficultProblems = stats.stream()
                .sorted(Comparator.comparingDouble(r -> r.acceptanceRate))
                .limit(5)
                .toList();
        return v;
    }

    private String requireNonBlank(String val, String msg) {
        if (val == null || val.isBlank()) throw new IllegalArgumentException(msg);
        return val.trim();
    }

    private String defaultStr(String val) {
        return val != null ? val : "";
    }

    private String slugify(String s) {
        String clean = s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
        return clean.isEmpty() ? "problem-" + System.currentTimeMillis() : clean;
    }
}
