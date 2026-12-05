package com.interviewpocket.admin;

import com.interviewpocket.admin.AdminDto.*;
import com.interviewpocket.model.*;
import com.interviewpocket.mysqlsandbox.MysqlQueryBoxService;
import com.interviewpocket.mysqlsandbox.MysqlQueryChallenge;
import com.interviewpocket.mysqlsandbox.MysqlQueryChallengeRepository;
import com.interviewpocket.repository.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class AdminPortalService {

    private final SubjectRepository subjectRepo;
    private final SubjectModuleRepository moduleRepo;
    private final TopicRepository topicRepo;
    private final NoteRepository noteRepo;
    private final InterviewQuestionRepository questionRepo;
    private final QuizRepository quizRepo;
    private final QuizQuestionRepository quizQuestionRepo;
    private final RagNoteChunkRepository ragChunkRepo;
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final MockInterviewRepository mockInterviewRepo;
    private final MysqlQueryChallengeRepository queryChallengeRepo;
    private final MysqlQueryBoxService queryBoxService;
    private final JdbcTemplate jdbcTemplate;

    public AdminPortalService(SubjectRepository subjectRepo,
                              SubjectModuleRepository moduleRepo,
                              TopicRepository topicRepo,
                              NoteRepository noteRepo,
                              InterviewQuestionRepository questionRepo,
                              QuizRepository quizRepo,
                              QuizQuestionRepository quizQuestionRepo,
                              RagNoteChunkRepository ragChunkRepo,
                              UserRepository userRepo,
                              RoleRepository roleRepo,
                              MockInterviewRepository mockInterviewRepo,
                              MysqlQueryChallengeRepository queryChallengeRepo,
                              MysqlQueryBoxService queryBoxService,
                              JdbcTemplate jdbcTemplate) {
        this.subjectRepo = subjectRepo;
        this.moduleRepo = moduleRepo;
        this.topicRepo = topicRepo;
        this.noteRepo = noteRepo;
        this.questionRepo = questionRepo;
        this.quizRepo = quizRepo;
        this.quizQuestionRepo = quizQuestionRepo;
        this.ragChunkRepo = ragChunkRepo;
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.mockInterviewRepo = mockInterviewRepo;
        this.queryChallengeRepo = queryChallengeRepo;
        this.queryBoxService = queryBoxService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        queryBoxService.seedDefaultChallengesIfEmpty();
        AdminOverviewResponse dto = new AdminOverviewResponse();
        List<Subject> allSubjects = subjectRepo.findAllByOrderByDisplayOrderAsc();
        dto.subjects = allSubjects.size();
        dto.activeSubjects = allSubjects.stream().filter(s -> Boolean.TRUE.equals(s.getIsActive())).count();
        dto.modules = moduleRepo.count();
        dto.topics = topicRepo.count();
        List<Note> allNotes = noteRepo.findAll();
        dto.notes = allNotes.size();
        dto.approvedNotes = allNotes.stream().filter(n -> n.getIsApproved() == null || n.getIsApproved()).count();
        dto.interviewQuestionsApproved = questionRepo.countByApprovalStatus("APPROVED");
        dto.interviewQuestionsPending = questionRepo.countByApprovalStatus("PENDING_REVIEW");
        dto.quizQuestionsApproved = quizQuestionRepo.countByApprovalStatus("APPROVED");
        dto.quizQuestionsPending = quizQuestionRepo.countByApprovalStatus("PENDING_REVIEW");
        dto.queryChallenges = queryChallengeRepo.count();
        dto.ragChunks = ragChunkRepo.count();
        dto.users = userRepo.count();
        dto.mockInterviews = mockInterviewRepo.count();
        return dto;
    }

    // --- SUBJECTS ---

    @Transactional(readOnly = true)
    public List<SubjectAdminView> listSubjects() {
        return subjectRepo.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::toSubjectView)
                .toList();
    }

    public SubjectAdminView createSubject(SubjectRequest req) {
        String name = requireText(req.name, "Subject name is required");
        String slug = resolveSlug(req.slug, name);
        if (subjectRepo.findBySlug(slug).isPresent()) {
            throw new IllegalArgumentException("Subject slug already exists: " + slug);
        }
        Subject s = new Subject();
        applySubjectFields(s, req, name, slug);
        return toSubjectView(subjectRepo.save(s));
    }

    public SubjectAdminView updateSubject(Long id, SubjectRequest req) {
        Subject s = subjectRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + id));
        String name = req.name != null && !req.name.isBlank() ? req.name.trim() : s.getName();
        String slug = req.slug != null && !req.slug.isBlank() ? slugify(req.slug) : s.getSlug();
        subjectRepo.findBySlug(slug).filter(other -> !other.getId().equals(id)).ifPresent(other -> {
            throw new IllegalArgumentException("Subject slug already in use: " + slug);
        });
        applySubjectFields(s, req, name, slug);
        return toSubjectView(subjectRepo.save(s));
    }

    public void deleteSubject(Long id) {
        if (!subjectRepo.existsById(id)) {
            throw new IllegalArgumentException("Subject not found: " + id);
        }
        List<Topic> subjectTopics = topicRepo.findBySubjectIdOrderByDisplayOrderAsc(id);
        for (Topic t : subjectTopics) {
            deleteTopic(t.getId());
        }
        jdbcTemplate.update("DELETE FROM user_question_status WHERE question_id IN (SELECT id FROM interview_questions WHERE subject_id = ?)", id);
        jdbcTemplate.update("DELETE FROM interview_questions WHERE subject_id = ?", id);
        jdbcTemplate.update("DELETE FROM quiz_options WHERE question_id IN (SELECT id FROM quiz_questions WHERE subject_id = ? OR quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?))", id, id);
        jdbcTemplate.update("DELETE FROM quiz_questions WHERE subject_id = ? OR quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)", id, id);
        jdbcTemplate.update("DELETE FROM quiz_attempts WHERE quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)", id);
        jdbcTemplate.update("DELETE FROM quizzes WHERE subject_id = ?", id);
        jdbcTemplate.update("DELETE FROM modules WHERE subject_id = ?", id);
        jdbcTemplate.update("DELETE FROM subjects WHERE id = ?", id);
    }

    private SubjectAdminView toSubjectView(Subject s) {
        SubjectAdminView v = new SubjectAdminView();
        v.id = s.getId();
        v.name = s.getName();
        v.slug = s.getSlug();
        v.description = s.getDescription();
        v.icon = s.getIcon();
        v.color = s.getColor();
        v.displayOrder = s.getDisplayOrder();
        v.isActive = s.getIsActive();
        return v;
    }

    private void applySubjectFields(Subject s, SubjectRequest req, String name, String slug) {
        s.setName(name);
        s.setSlug(slug);
        if (req.description != null) s.setDescription(req.description);
        if (req.icon != null) s.setIcon(req.icon);
        if (req.color != null) s.setColor(req.color);
        if (req.displayOrder != null) s.setDisplayOrder(req.displayOrder);
        if (req.isActive != null) s.setIsActive(req.isActive);
    }

    // --- MODULES ---

    @Transactional(readOnly = true)
    public List<ModuleAdminView> listModules(Long subjectId) {
        List<SubjectModule> list = subjectId != null
                ? moduleRepo.findBySubjectIdOrderByDisplayOrderAsc(subjectId)
                : moduleRepo.findAll();
        return list.stream().map(this::toModuleView).toList();
    }

    public ModuleAdminView createModule(ModuleRequest req) {
        if (req.subjectId == null) throw new IllegalArgumentException("subjectId is required");
        Subject subject = subjectRepo.findById(req.subjectId)
                .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + req.subjectId));
        String title = requireText(req.title, "Module title is required");
        String slug = resolveSlug(req.slug, title);
        if (moduleRepo.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }
        SubjectModule mod = new SubjectModule();
        mod.setSubject(subject);
        mod.setTitle(title);
        mod.setSlug(slug);
        mod.setDescription(req.description);
        mod.setPriority(req.priority != null && !req.priority.isBlank() ? req.priority : "High");
        mod.setDisplayOrder(req.displayOrder != null ? req.displayOrder : 1);
        return toModuleView(moduleRepo.save(mod));
    }

    public ModuleAdminView updateModule(Long id, ModuleRequest req) {
        SubjectModule mod = moduleRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Module not found: " + id));
        if (req.subjectId != null && (mod.getSubject() == null || !mod.getSubject().getId().equals(req.subjectId))) {
            Subject subject = subjectRepo.findById(req.subjectId)
                    .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + req.subjectId));
            mod.setSubject(subject);
        }
        if (req.title != null && !req.title.isBlank()) mod.setTitle(req.title.trim());
        if (req.slug != null && !req.slug.isBlank()) mod.setSlug(slugify(req.slug));
        if (req.description != null) mod.setDescription(req.description);
        if (req.priority != null && !req.priority.isBlank()) mod.setPriority(req.priority);
        if (req.displayOrder != null) mod.setDisplayOrder(req.displayOrder);
        return toModuleView(moduleRepo.save(mod));
    }

    public void deleteModule(Long id) {
        if (!moduleRepo.existsById(id)) throw new IllegalArgumentException("Module not found: " + id);
        List<Topic> modTopics = topicRepo.findByModuleIdOrderByDisplayOrderAsc(id);
        for (Topic t : modTopics) {
            deleteTopic(t.getId());
        }
        jdbcTemplate.update("DELETE FROM modules WHERE id = ?", id);
    }

    private ModuleAdminView toModuleView(SubjectModule m) {
        ModuleAdminView v = new ModuleAdminView();
        v.id = m.getId();
        v.subjectId = m.getSubject() != null ? m.getSubject().getId() : null;
        v.subjectName = m.getSubject() != null ? m.getSubject().getName() : null;
        v.title = m.getTitle();
        v.slug = m.getSlug();
        v.description = m.getDescription();
        v.priority = m.getPriority();
        v.displayOrder = m.getDisplayOrder();
        return v;
    }

    // --- TOPICS ---

    @Transactional(readOnly = true)
    public List<TopicAdminView> listTopics(Long subjectId, Long moduleId) {
        List<Topic> list;
        if (moduleId != null) list = topicRepo.findByModuleIdOrderByDisplayOrderAsc(moduleId);
        else if (subjectId != null) list = topicRepo.findBySubjectIdOrderByDisplayOrderAsc(subjectId);
        else list = topicRepo.findAll();
        return list.stream().map(this::toTopicView).toList();
    }

    public TopicAdminView createTopic(TopicRequest req) {
        if (req.subjectId == null) throw new IllegalArgumentException("subjectId is required");
        Subject subject = subjectRepo.findById(req.subjectId)
                .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + req.subjectId));
        SubjectModule module = null;
        if (req.moduleId != null) {
            module = moduleRepo.findById(req.moduleId)
                    .orElseThrow(() -> new IllegalArgumentException("Module not found: " + req.moduleId));
        }
        String title = requireText(req.title, "Topic title is required");
        String slug = resolveSlug(req.slug, subject.getSlug() + "-" + title);
        if (topicRepo.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }
        Topic topic = new Topic();
        topic.setSubject(subject);
        topic.setModule(module);
        topic.setTitle(title);
        topic.setSlug(slug);
        topic.setSummary(req.summary);
        topic.setDifficultyLevel(req.difficultyLevel != null && !req.difficultyLevel.isBlank() ? req.difficultyLevel : "Beginner");
        topic.setPriority(req.priority != null && !req.priority.isBlank() ? req.priority : "High");
        topic.setDisplayOrder(req.displayOrder != null ? req.displayOrder : 1);
        return toTopicView(topicRepo.save(topic));
    }

    public TopicAdminView updateTopic(Long id, TopicRequest req) {
        Topic topic = topicRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + id));
        if (req.subjectId != null && (topic.getSubject() == null || !topic.getSubject().getId().equals(req.subjectId))) {
            Subject subject = subjectRepo.findById(req.subjectId)
                    .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + req.subjectId));
            topic.setSubject(subject);
        }
        if (req.moduleId != null) {
            SubjectModule module = moduleRepo.findById(req.moduleId)
                    .orElseThrow(() -> new IllegalArgumentException("Module not found: " + req.moduleId));
            topic.setModule(module);
        }
        if (req.title != null && !req.title.isBlank()) topic.setTitle(req.title.trim());
        if (req.slug != null && !req.slug.isBlank()) topic.setSlug(slugify(req.slug));
        if (req.summary != null) topic.setSummary(req.summary);
        if (req.difficultyLevel != null && !req.difficultyLevel.isBlank()) topic.setDifficultyLevel(req.difficultyLevel);
        if (req.priority != null && !req.priority.isBlank()) topic.setPriority(req.priority);
        if (req.displayOrder != null) topic.setDisplayOrder(req.displayOrder);
        return toTopicView(topicRepo.save(topic));
    }

    public void deleteTopic(Long id) {
        if (!topicRepo.existsById(id)) throw new IllegalArgumentException("Topic not found: " + id);
        jdbcTemplate.update("DELETE FROM user_question_status WHERE question_id IN (SELECT id FROM interview_questions WHERE topic_id = ?)", id);
        jdbcTemplate.update("DELETE FROM bookmarks WHERE item_type = 'QUESTION' AND item_id IN (SELECT id FROM interview_questions WHERE topic_id = ?)", id);
        jdbcTemplate.update("DELETE FROM interview_questions WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM quiz_options WHERE question_id IN (SELECT id FROM quiz_questions WHERE topic_id = ? OR quiz_id IN (SELECT id FROM quizzes WHERE topic_id = ?))", id, id);
        jdbcTemplate.update("DELETE FROM quiz_questions WHERE topic_id = ? OR quiz_id IN (SELECT id FROM quizzes WHERE topic_id = ?)", id, id);
        jdbcTemplate.update("DELETE FROM quiz_attempts WHERE topic_id = ? OR quiz_id IN (SELECT id FROM quizzes WHERE topic_id = ?)", id, id);
        jdbcTemplate.update("DELETE FROM quizzes WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM topic_progress WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM bookmarks WHERE item_type = 'TOPIC' AND item_id = ?", id);
        jdbcTemplate.update("DELETE FROM rag_note_chunks WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM notes WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM visual_animations WHERE topic_id = ?", id);
        jdbcTemplate.update("DELETE FROM topics WHERE id = ?", id);
    }

    private TopicAdminView toTopicView(Topic t) {
        TopicAdminView v = new TopicAdminView();
        v.id = t.getId();
        v.subjectId = t.getSubject() != null ? t.getSubject().getId() : null;
        v.subjectName = t.getSubject() != null ? t.getSubject().getName() : null;
        v.moduleId = t.getModule() != null ? t.getModule().getId() : null;
        v.moduleTitle = t.getModule() != null ? t.getModule().getTitle() : null;
        v.title = t.getTitle();
        v.slug = t.getSlug();
        v.summary = t.getSummary();
        v.difficultyLevel = t.getDifficultyLevel();
        v.priority = t.getPriority();
        v.displayOrder = t.getDisplayOrder();
        return v;
    }

    // --- NOTES (UNFILTERED FOR ADMIN EDITING) ---

    @Transactional(readOnly = true)
    public Optional<Note> getNoteByTopicId(Long topicId) {
        return noteRepo.findByTopicId(topicId);
    }

    public Note upsertNoteForTopic(Long topicId, NoteUpsertRequest req) {
        Topic topic = topicRepo.findById(topicId)
                .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + topicId));
        Note note = noteRepo.findByTopicId(topicId).orElseGet(() -> {
            Note n = new Note();
            n.setTopic(topic);
            return n;
        });

        note.setTitle(req.title != null && !req.title.isBlank() ? req.title.trim() : topic.getTitle() + " Notes");
        note.setDefinition(req.definition);
        note.setSimpleExplanation(req.simpleExplanation);
        note.setWhyNeeded(req.whyNeeded);
        note.setHowItWorks(req.howItWorks);
        note.setImportantConcepts(req.importantConcepts);
        note.setRealWorldExamples(req.realWorldExamples);
        note.setJavaCodeExamples(req.javaCodeExamples);
        note.setInternalWorking(req.internalWorking);
        note.setAdvantagesDisadvantages(req.advantagesDisadvantages);
        note.setImportantDifferences(req.importantDifferences);
        note.setCommonTrickyQuestions(req.commonTrickyQuestions);
        note.setInterviewReadyAnswer(req.interviewReadyAnswer);
        note.setQuickRevisionPoints(req.quickRevisionPoints);
        note.setIsApproved(req.isApproved != null ? req.isApproved : true);

        // Sync legacy mirror columns used by Note model/reader
        note.setWhatIsIt(req.definition);
        note.setSimpleMeaning(req.simpleExplanation);
        note.setWhyUseIt(req.whyNeeded);
        note.setRealWorldExample(req.realWorldExamples);
        note.setPracticalCode(req.javaCodeExamples);
        note.setImportantPoints(req.importantConcepts);
        note.setComparisonTable(req.importantDifferences);
        note.setInterviewAnswer(req.interviewReadyAnswer);
        note.setMemoryTrick(req.quickRevisionPoints);
        note.setUpdatedAt(LocalDateTime.now());

        return noteRepo.save(note);
    }

    // --- INTERVIEW QUESTIONS CRUD & REVIEW ---

    @Transactional(readOnly = true)
    public List<QuestionAdminView> listQuestions(Long subjectId, Long topicId, String status) {
        List<InterviewQuestion> items;
        if (topicId != null) {
            items = questionRepo.findByTopicIdOrderByDisplayOrderAsc(topicId);
        } else if (subjectId != null) {
            items = questionRepo.findBySubjectIdOrderByDisplayOrderAsc(subjectId);
        } else if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            items = questionRepo.findByApprovalStatusOrderByIdDesc(status);
        } else {
            items = questionRepo.findAll();
        }

        return items.stream()
                .filter(q -> status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)
                        || status.equalsIgnoreCase(q.getApprovalStatus()))
                .limit(300)
                .map(this::toQuestionView)
                .toList();
    }

    public QuestionAdminView createQuestion(QuestionRequest req) {
        if (req.topicId == null) throw new IllegalArgumentException("topicId is required");
        Topic topic = topicRepo.findById(req.topicId)
                .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + req.topicId));
        Subject subject = req.subjectId != null
                ? subjectRepo.findById(req.subjectId).orElse(topic.getSubject())
                : topic.getSubject();

        InterviewQuestion q = new InterviewQuestion();
        q.setSubject(subject);
        q.setTopic(topic);
        applyQuestionFields(q, req);
        return toQuestionView(questionRepo.save(q));
    }

    public QuestionAdminView updateQuestion(Long id, QuestionRequest req) {
        InterviewQuestion q = questionRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Question not found: " + id));
        if (req.topicId != null && (q.getTopic() == null || !q.getTopic().getId().equals(req.topicId))) {
            Topic topic = topicRepo.findById(req.topicId)
                    .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + req.topicId));
            q.setTopic(topic);
            q.setSubject(topic.getSubject());
        }
        applyQuestionFields(q, req);
        return toQuestionView(questionRepo.save(q));
    }

    public QuestionAdminView updateQuestionStatus(Long id, String status, String reason) {
        InterviewQuestion q = questionRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Question not found: " + id));
        q.setApprovalStatus(status);
        q.setRejectionReason("REJECTED".equalsIgnoreCase(status) ? reason : null);
        return toQuestionView(questionRepo.save(q));
    }

    public void deleteQuestion(Long id) {
        if (!questionRepo.existsById(id)) throw new IllegalArgumentException("Question not found: " + id);
        questionRepo.deleteById(id);
    }

    private void applyQuestionFields(InterviewQuestion q, QuestionRequest req) {
        q.setQuestion(requireText(req.question, "Question text is required"));
        q.setSimpleAnswer(requireText(req.simpleAnswer, "Simple answer is required"));
        q.setDetailedExplanation(req.detailedExplanation);
        q.setRealWorldExample(req.realWorldExample);
        q.setMemoryTrick(req.memoryTrick);
        q.setInterviewAnswer(req.interviewAnswer != null && !req.interviewAnswer.isBlank()
                ? req.interviewAnswer
                : req.simpleAnswer);
        q.setDifficulty(req.difficulty != null && !req.difficulty.isBlank() ? req.difficulty.toUpperCase() : "BEGINNER");
        if (req.displayOrder != null) q.setDisplayOrder(req.displayOrder);
        if (req.isFrequentlyAsked != null) q.setIsFrequentlyAsked(req.isFrequentlyAsked);
        if (req.isImportant != null) q.setIsImportant(req.isImportant);
        if (req.approvalStatus != null && !req.approvalStatus.isBlank()) q.setApprovalStatus(req.approvalStatus);
        if (req.sourceReference != null) q.setSourceReference(req.sourceReference);
    }

    private QuestionAdminView toQuestionView(InterviewQuestion q) {
        QuestionAdminView v = new QuestionAdminView();
        v.id = q.getId();
        v.subjectId = q.getSubject() != null ? q.getSubject().getId() : null;
        v.subjectName = q.getSubject() != null ? q.getSubject().getName() : null;
        v.topicId = q.getTopic() != null ? q.getTopic().getId() : null;
        v.topicTitle = q.getTopic() != null ? q.getTopic().getTitle() : null;
        v.question = q.getQuestion();
        v.simpleAnswer = q.getSimpleAnswer();
        v.detailedExplanation = q.getDetailedExplanation();
        v.realWorldExample = q.getRealWorldExample();
        v.memoryTrick = q.getMemoryTrick();
        v.interviewAnswer = q.getInterviewAnswer();
        v.difficulty = q.getDifficulty();
        v.displayOrder = q.getDisplayOrder();
        v.isFrequentlyAsked = q.getIsFrequentlyAsked();
        v.isImportant = q.getIsImportant();
        v.approvalStatus = q.getApprovalStatus();
        v.rejectionReason = q.getRejectionReason();
        v.generatedByRag = q.getGeneratedByRag();
        v.sourceReference = q.getSourceReference();
        return v;
    }

    // --- QUIZ MCQS CRUD & REVIEW ---

    @Transactional(readOnly = true)
    public List<McqAdminView> listMcqs(Long subjectId, Long topicId, String status) {
        List<QuizQuestion> items;
        if (topicId != null) {
            items = quizQuestionRepo.findByTopicId(topicId);
        } else if (subjectId != null) {
            items = quizQuestionRepo.findBySubjectId(subjectId);
        } else if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            items = quizQuestionRepo.findByApprovalStatusOrderByIdDesc(status);
        } else {
            items = quizQuestionRepo.findAll();
        }

        return items.stream()
                .filter(q -> status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)
                        || status.equalsIgnoreCase(q.getApprovalStatus()))
                .limit(300)
                .map(this::toMcqView)
                .toList();
    }

    public McqAdminView createMcq(McqRequest req) {
        if (req.topicId == null) throw new IllegalArgumentException("topicId is required");
        Topic topic = topicRepo.findById(req.topicId)
                .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + req.topicId));
        Subject subject = topic.getSubject();

        Quiz quiz = quizRepo.findFirstByTopicId(topic.getId()).orElseGet(() -> {
            Quiz newQuiz = new Quiz();
            newQuiz.setSubject(subject);
            newQuiz.setTopic(topic);
            newQuiz.setTitle(topic.getTitle() + " Quiz");
            newQuiz.setDescription("Curated MCQs for " + topic.getTitle());
            newQuiz.setDifficulty(req.difficulty != null ? req.difficulty : "BEGINNER");
            return quizRepo.save(newQuiz);
        });

        QuizQuestion q = new QuizQuestion();
        q.setQuiz(quiz);
        q.setSubject(subject);
        q.setTopic(topic);
        applyMcqFields(q, req);
        return toMcqView(quizQuestionRepo.save(q));
    }

    public McqAdminView updateMcq(Long id, McqRequest req) {
        QuizQuestion q = quizQuestionRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("MCQ not found: " + id));
        if (req.topicId != null && (q.getTopic() == null || !q.getTopic().getId().equals(req.topicId))) {
            Topic topic = topicRepo.findById(req.topicId)
                    .orElseThrow(() -> new IllegalArgumentException("Topic not found: " + req.topicId));
            q.setTopic(topic);
            q.setSubject(topic.getSubject());
        }
        applyMcqFields(q, req);
        return toMcqView(quizQuestionRepo.save(q));
    }

    public McqAdminView updateMcqStatus(Long id, String status, String reason) {
        QuizQuestion q = quizQuestionRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("MCQ not found: " + id));
        q.setApprovalStatus(status);
        q.setRejectionReason("REJECTED".equalsIgnoreCase(status) ? reason : null);
        return toMcqView(quizQuestionRepo.save(q));
    }

    public void deleteMcq(Long id) {
        if (!quizQuestionRepo.existsById(id)) throw new IllegalArgumentException("MCQ not found: " + id);
        quizQuestionRepo.deleteById(id);
    }

    private void applyMcqFields(QuizQuestion q, McqRequest req) {
        q.setQuestionText(requireText(req.questionText, "MCQ question text is required"));
        q.setExplanation(requireText(req.explanation, "Explanation is required"));
        q.setCodeSnippet(req.codeSnippet);
        q.setHint(req.hint);
        q.setCategory(req.category != null && !req.category.isBlank() ? req.category : "CONCEPTUAL");
        q.setDifficulty(req.difficulty != null && !req.difficulty.isBlank() ? req.difficulty.toUpperCase() : "BEGINNER");
        if (req.approvalStatus != null && !req.approvalStatus.isBlank()) q.setApprovalStatus(req.approvalStatus);
        if (req.sourceReference != null) q.setSourceReference(req.sourceReference);

        if (req.options == null || req.options.size() != 4) {
            throw new IllegalArgumentException("Exactly 4 options (A, B, C, D) are required.");
        }
        long correctCount = req.options.stream().filter(o -> Boolean.TRUE.equals(o.isCorrect)).count();
        if (correctCount != 1) {
            throw new IllegalArgumentException("Exactly 1 option must be marked as correct.");
        }

        q.getOptions().clear();
        String[] labels = {"A", "B", "C", "D"};
        for (int i = 0; i < 4; i++) {
            McqOptionPayload payload = req.options.get(i);
            String label = (payload.optionLabel != null && !payload.optionLabel.isBlank())
                    ? payload.optionLabel.trim().toUpperCase()
                    : labels[i];
            String text = requireText(payload.optionText, "Option " + label + " text cannot be empty");
            QuizOption opt = new QuizOption(q, label, text, Boolean.TRUE.equals(payload.isCorrect));
            q.getOptions().add(opt);
        }
    }

    private McqAdminView toMcqView(QuizQuestion q) {
        McqAdminView v = new McqAdminView();
        v.id = q.getId();
        v.subjectId = q.getSubject() != null ? q.getSubject().getId() : null;
        v.subjectName = q.getSubject() != null ? q.getSubject().getName() : null;
        v.topicId = q.getTopic() != null ? q.getTopic().getId() : null;
        v.topicTitle = q.getTopic() != null ? q.getTopic().getTitle() : null;
        v.questionText = q.getQuestionText();
        v.codeSnippet = q.getCodeSnippet();
        v.explanation = q.getExplanation();
        v.hint = q.getHint();
        v.category = q.getCategory();
        v.difficulty = q.getDifficulty();
        v.approvalStatus = q.getApprovalStatus();
        v.rejectionReason = q.getRejectionReason();
        v.generatedByRag = q.getGeneratedByRag();
        v.sourceReference = q.getSourceReference();
        v.options = q.getOptions().stream().map(o -> {
            McqOptionPayload p = new McqOptionPayload();
            p.id = o.getId();
            p.optionLabel = o.getOptionLabel();
            p.optionText = o.getOptionText();
            p.isCorrect = o.getIsCorrect();
            return p;
        }).toList();
        return v;
    }

    // --- MYSQL QUERY BOX CHALLENGES CRUD ---

    @Transactional(readOnly = true)
    public List<MysqlQueryChallenge> listQueryChallenges() {
        queryBoxService.seedDefaultChallengesIfEmpty();
        return queryChallengeRepo.findAllByOrderByDisplayOrderAscIdAsc();
    }

    public MysqlQueryChallenge createQueryChallenge(QueryChallengeRequest req) {
        String title = requireText(req.title, "Challenge title is required");
        String slug = resolveSlug(req.slug, title);
        if (queryChallengeRepo.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }
        MysqlQueryChallenge c = new MysqlQueryChallenge();
        c.setSlug(slug);
        applyQueryChallengeFields(c, req, title);
        return queryChallengeRepo.save(c);
    }

    public MysqlQueryChallenge updateQueryChallenge(Long id, QueryChallengeRequest req) {
        MysqlQueryChallenge c = queryChallengeRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Query challenge not found: " + id));
        String title = req.title != null && !req.title.isBlank() ? req.title.trim() : c.getTitle();
        if (req.slug != null && !req.slug.isBlank()) {
            String nextSlug = slugify(req.slug);
            queryChallengeRepo.findBySlug(nextSlug).filter(o -> !o.getId().equals(id)).ifPresent(o -> {
                throw new IllegalArgumentException("Query challenge slug already exists: " + nextSlug);
            });
            c.setSlug(nextSlug);
        }
        applyQueryChallengeFields(c, req, title);
        return queryChallengeRepo.save(c);
    }

    public void deleteQueryChallenge(Long id) {
        if (!queryChallengeRepo.existsById(id)) {
            throw new IllegalArgumentException("Query challenge not found: " + id);
        }
        queryChallengeRepo.deleteById(id);
    }

    private void applyQueryChallengeFields(MysqlQueryChallenge c, QueryChallengeRequest req, String title) {
        c.setTitle(title);
        c.setCategory(requireText(req.category, "Category is required"));
        c.setDifficulty(req.difficulty != null && !req.difficulty.isBlank() ? req.difficulty : "Intermediate");
        c.setFrequencyTag(req.frequencyTag);
        c.setChallengeType("DML".equalsIgnoreCase(req.challengeType) ? "DML" : "QUERY");
        c.setOrderSensitive(req.orderSensitive != null ? req.orderSensitive : true);
        c.setPrompt(requireText(req.prompt, "Prompt is required"));
        c.setInvolvedTables(req.involvedTables != null && !req.involvedTables.isBlank() ? req.involvedTables : "employees");
        c.setExpectedOutputHint(req.expectedOutputHint);
        c.setStarterSql(req.starterSql);
        c.setReferenceSql(requireText(req.referenceSql, "Reference SQL is required"));
        c.setHint(req.hint);
        c.setExplanation(req.explanation);
        if (req.displayOrder != null) c.setDisplayOrder(req.displayOrder);
        if (req.isActive != null) c.setIsActive(req.isActive);
    }

    // --- USERS & ROLES ---

    @Transactional(readOnly = true)
    public List<AdminUserView> listUsers() {
        return userRepo.findAll().stream()
                .sorted(Comparator.comparing(User::getId))
                .map(this::toUserView)
                .toList();
    }

    public AdminUserView updateUserRole(Long userId, String nextRole, String currentAdminIdentifier) {
        String normalized = "ROLE_ADMIN".equalsIgnoreCase(nextRole) ? "ROLE_ADMIN" : "ROLE_USER";
        User target = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
        boolean isSelf = currentAdminIdentifier != null && (
                currentAdminIdentifier.equalsIgnoreCase(target.getEmail())
                || currentAdminIdentifier.equalsIgnoreCase(target.getUsername())
        );
        if (isSelf && !"ROLE_ADMIN".equals(normalized)) {
            throw new IllegalArgumentException("You cannot remove your own Administrator role.");
        }

        target.setRole(normalized);
        Role userRoleEntity = roleRepo.findByName("ROLE_USER")
                .orElseGet(() -> roleRepo.save(new Role("ROLE_USER")));
        Set<Role> updatedRoles = new HashSet<>();
        updatedRoles.add(userRoleEntity);
        if ("ROLE_ADMIN".equals(normalized)) {
            Role adminRoleEntity = roleRepo.findByName("ROLE_ADMIN")
                    .orElseGet(() -> roleRepo.save(new Role("ROLE_ADMIN")));
            updatedRoles.add(adminRoleEntity);
        }
        target.setRoles(updatedRoles);
        return toUserView(userRepo.save(target));
    }

    private AdminUserView toUserView(User u) {
        AdminUserView v = new AdminUserView();
        v.id = u.getId();
        v.fullName = u.getFullName();
        v.email = u.getEmail();
        v.username = u.getUsername();
        v.role = u.getRole();
        v.learningLevel = u.getLearningLevel();
        v.createdAt = u.getCreatedAt();
        return v;
    }

    private String requireText(String val, String errMsg) {
        if (val == null || val.isBlank()) throw new IllegalArgumentException(errMsg);
        return val.trim();
    }

    private String resolveSlug(String rawSlug, String fallbackSource) {
        if (rawSlug != null && !rawSlug.isBlank()) return slugify(rawSlug);
        return slugify(fallbackSource);
    }

    private String slugify(String input) {
        String s = input.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return s.isEmpty() ? "item-" + System.currentTimeMillis() : s;
    }
}
