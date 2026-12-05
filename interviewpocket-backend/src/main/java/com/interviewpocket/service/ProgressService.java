package com.interviewpocket.service;

import com.interviewpocket.model.QuizAttempt;
import com.interviewpocket.model.Subject;
import com.interviewpocket.model.SubjectModule;
import com.interviewpocket.model.Topic;
import com.interviewpocket.model.TopicProgress;
import com.interviewpocket.model.User;
import com.interviewpocket.model.UserQuestionStatus;
import com.interviewpocket.repository.InterviewQuestionRepository;
import com.interviewpocket.repository.QuizAttemptRepository;
import com.interviewpocket.repository.TopicProgressRepository;
import com.interviewpocket.repository.TopicRepository;
import com.interviewpocket.repository.UserQuestionStatusRepository;
import com.interviewpocket.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class ProgressService {

    private final TopicProgressRepository topicProgressRepository;
    private final UserQuestionStatusRepository userQuestionStatusRepository;
    private final TopicRepository topicRepository;
    private final InterviewQuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public ProgressService(
            TopicProgressRepository topicProgressRepository,
            UserQuestionStatusRepository userQuestionStatusRepository,
            TopicRepository topicRepository,
            InterviewQuestionRepository questionRepository,
            UserRepository userRepository,
            QuizAttemptRepository quizAttemptRepository) {
        this.topicProgressRepository = topicProgressRepository;
        this.userQuestionStatusRepository = userQuestionStatusRepository;
        this.topicRepository = topicRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getUserProgress(Long userId) {
        Map<String, Object> progress = new HashMap<>();
        List<Topic> allTopics = topicRepository.findAll();
        List<TopicProgress> allUserProgress = topicProgressRepository.findByUserId(userId);
        List<UserQuestionStatus> allQuestionStatuses = userQuestionStatusRepository.findByUserId(userId);
        List<QuizAttempt> quizAttempts = quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId);

        Set<Long> completedTopicIds = new HashSet<>();
        for (TopicProgress tp : allUserProgress) {
            if (Boolean.TRUE.equals(tp.getIsCompleted()) && tp.getTopic() != null) {
                completedTopicIds.add(tp.getTopic().getId());
            }
        }

        long completedTopics = completedTopicIds.size();
        long totalTopics = allTopics.size();

        long understoodCount = 0;
        long revisionCount = 0;
        for (UserQuestionStatus status : allQuestionStatuses) {
            if ("UNDERSTOOD".equalsIgnoreCase(status.getStatus())) {
                understoodCount++;
            } else if ("NEEDS_REVISION".equalsIgnoreCase(status.getStatus())) {
                revisionCount++;
            }
        }

        long totalQuizQuestions = 0;
        long totalCorrectAnswers = 0;
        double scorePercentageSum = 0.0;
        for (QuizAttempt attempt : quizAttempts) {
            int attemptTotal = attempt.getTotalQuestions() != null ? attempt.getTotalQuestions() : 0;
            int attemptCorrect = attempt.getCorrectAnswers() != null ? attempt.getCorrectAnswers() : 0;
            totalQuizQuestions += attemptTotal;
            totalCorrectAnswers += attemptCorrect;
            if (attempt.getScorePercentage() != null) {
                scorePercentageSum += attempt.getScorePercentage();
            }
        }
        double quizAccuracy = 0.0;
        if (totalQuizQuestions > 0) {
            quizAccuracy = Math.round(((totalCorrectAnswers * 100.0) / totalQuizQuestions) * 10.0) / 10.0;
        } else if (!quizAttempts.isEmpty()) {
            quizAccuracy = Math.round((scorePercentageSum / quizAttempts.size()) * 10.0) / 10.0;
        }

        // Per-subject & per-module progress breakdown
        Map<String, int[]> subjectCounts = new LinkedHashMap<>();
        Map<String, int[]> moduleCounts = new LinkedHashMap<>();
        for (Topic t : allTopics) {
            boolean done = completedTopicIds.contains(t.getId());
            Subject sub = t.getSubject();
            if (sub != null && sub.getSlug() != null) {
                int[] counts = subjectCounts.computeIfAbsent(sub.getSlug(), k -> new int[2]);
                counts[1]++;
                if (done) counts[0]++;
            }
            SubjectModule mod = t.getModule();
            if (mod != null && mod.getSlug() != null) {
                int[] mCounts = moduleCounts.computeIfAbsent(mod.getSlug(), k -> new int[2]);
                mCounts[1]++;
                if (done) mCounts[0]++;
            }
        }

        Map<String, Map<String, Object>> subjectProgress = new LinkedHashMap<>();
        for (Map.Entry<String, int[]> entry : subjectCounts.entrySet()) {
            int done = entry.getValue()[0];
            int total = entry.getValue()[1];
            int pct = total > 0 ? (int) Math.round((done * 100.0) / total) : 0;
            Map<String, Object> item = new HashMap<>();
            item.put("completedTopics", done);
            item.put("totalTopics", total);
            item.put("percentage", pct);
            subjectProgress.put(entry.getKey(), item);
        }

        Map<String, Map<String, Object>> moduleProgress = new LinkedHashMap<>();
        for (Map.Entry<String, int[]> entry : moduleCounts.entrySet()) {
            int done = entry.getValue()[0];
            int total = entry.getValue()[1];
            int pct = total > 0 ? (int) Math.round((done * 100.0) / total) : 0;
            Map<String, Object> item = new HashMap<>();
            item.put("completedTopics", done);
            item.put("totalTopics", total);
            item.put("percentage", pct);
            moduleProgress.put(entry.getKey(), item);
        }

        // Recently accessed topics (up to 6)
        List<TopicProgress> recentProgressList = topicProgressRepository.findTop6ByUserIdOrderByLastReviewedAtDesc(userId);
        List<Map<String, Object>> recentTopics = new ArrayList<>();
        for (TopicProgress tp : recentProgressList) {
            Topic topic = tp.getTopic();
            if (topic == null) continue;
            Subject sub = topic.getSubject();
            int cardsDone = 0;
            if (Boolean.TRUE.equals(tp.getNotesCompleted())) cardsDone++;
            if (Boolean.TRUE.equals(tp.getQuestionsCompleted())) cardsDone++;
            if (Boolean.TRUE.equals(tp.getQuizCompleted())) cardsDone++;
            int topicPct = Boolean.TRUE.equals(tp.getIsCompleted())
                    ? 100
                    : (int) Math.round((cardsDone * 100.0) / 3.0);

            Map<String, Object> recentItem = new LinkedHashMap<>();
            recentItem.put("topicId", topic.getId());
            recentItem.put("topicTitle", topic.getTitle());
            recentItem.put("topicSlug", topic.getSlug());
            recentItem.put("subjectId", sub != null ? sub.getId() : null);
            recentItem.put("subjectName", sub != null ? sub.getName() : "General");
            recentItem.put("subjectSlug", sub != null ? sub.getSlug() : "");
            recentItem.put("moduleTitle", topic.getModule() != null ? topic.getModule().getTitle() : "");
            recentItem.put("progressPercentage", topicPct);
            recentItem.put("isCompleted", Boolean.TRUE.equals(tp.getIsCompleted()));
            recentItem.put("lastReviewedAt", tp.getLastReviewedAt() != null ? tp.getLastReviewedAt().toString() : null);
            recentTopics.add(recentItem);
        }

        progress.put("completedTopicsCount", completedTopics);
        progress.put("totalTopicsCount", totalTopics);
        progress.put("topicCompletionPercentage", totalTopics > 0 ? (double) (completedTopics * 100) / totalTopics : 0);
        progress.put("understoodQuestionsCount", understoodCount);
        progress.put("revisionQuestionsCount", revisionCount);
        progress.put("practisedQuestionsCount", allQuestionStatuses.size());
        progress.put("quizAttemptsCount", quizAttempts.size());
        progress.put("quizAccuracyPercentage", quizAccuracy);
        progress.put("recentTopics", recentTopics);
        progress.put("subjectProgress", subjectProgress);
        progress.put("moduleProgress", moduleProgress);

        return progress;
    }

    public TopicProgress toggleTopicCompleted(Long userId, Long topicId, Boolean isCompleted) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Topic topic = topicRepository.findById(topicId).orElseThrow(() -> new RuntimeException("Topic not found"));

        TopicProgress progress = topicProgressRepository.findByUserIdAndTopicId(userId, topicId)
                .orElse(new TopicProgress(user, topic, isCompleted));
        progress.setIsCompleted(isCompleted);
        return topicProgressRepository.save(progress);
    }

    public TopicProgress updateCardProgress(Long userId, Long topicId, String cardType, Boolean completed, Integer score) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Topic topic = topicRepository.findById(topicId).orElseThrow(() -> new RuntimeException("Topic not found"));

        TopicProgress progress = topicProgressRepository.findByUserIdAndTopicId(userId, topicId)
                .orElse(new TopicProgress(user, topic, false));

        if ("notes".equalsIgnoreCase(cardType)) {
            progress.setNotesCompleted(completed);
        } else if ("questions".equalsIgnoreCase(cardType)) {
            progress.setQuestionsCompleted(completed);
        } else if ("quiz".equalsIgnoreCase(cardType)) {
            progress.setQuizCompleted(completed);
            if (score != null) {
                progress.setQuizScore(Math.max(progress.getQuizScore() != null ? progress.getQuizScore() : 0, score));
            }
        } else if ("visit".equalsIgnoreCase(cardType)) {
            progress.setLastReviewedAt(LocalDateTime.now());
        }

        // Mark entire topic completed if notes and questions or quiz are finished
        if (Boolean.TRUE.equals(progress.getNotesCompleted()) &&
            (Boolean.TRUE.equals(progress.getQuestionsCompleted()) || Boolean.TRUE.equals(progress.getQuizCompleted()))) {
            progress.setIsCompleted(true);
        }

        return topicProgressRepository.save(progress);
    }

    public TopicProgress getTopicProgress(Long userId, Long topicId) {
        return topicProgressRepository.findByUserIdAndTopicId(userId, topicId).orElse(null);
    }
}

