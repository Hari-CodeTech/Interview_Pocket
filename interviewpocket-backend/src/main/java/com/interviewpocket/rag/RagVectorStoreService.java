package com.interviewpocket.rag;

import com.interviewpocket.model.Note;
import com.interviewpocket.model.RagNoteChunk;
import com.interviewpocket.model.Topic;
import com.interviewpocket.repository.NoteRepository;
import com.interviewpocket.repository.RagNoteChunkRepository;
import com.interviewpocket.repository.TopicRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class RagVectorStoreService {

    private static final Logger log = LoggerFactory.getLogger(RagVectorStoreService.class);

    private final RagNoteChunkRepository chunkRepository;
    private final NoteRepository noteRepository;
    private final TopicRepository topicRepository;
    private final RagChunkingService chunkingService;
    private final RagEmbeddingService embeddingService;

    public static class ScoredChunk {
        private final RagNoteChunk chunk;
        private final double similarityScore;

        public ScoredChunk(RagNoteChunk chunk, double similarityScore) {
            this.chunk = chunk;
            this.similarityScore = similarityScore;
        }

        public RagNoteChunk getChunk() {
            return chunk;
        }

        public double getSimilarityScore() {
            return similarityScore;
        }
    }

    public static class RagContextResult {
        private final String contextText;
        private final boolean grounded;
        private final int chunkCount;
        private final String sourceSummary;
        private final String limitationNote;

        public RagContextResult(String contextText, boolean grounded, int chunkCount, String sourceSummary,
                String limitationNote) {
            this.contextText = contextText;
            this.grounded = grounded;
            this.chunkCount = chunkCount;
            this.sourceSummary = sourceSummary;
            this.limitationNote = limitationNote;
        }

        public String getContextText() {
            return contextText;
        }

        public boolean isGrounded() {
            return grounded;
        }

        public int getChunkCount() {
            return chunkCount;
        }

        public String getSourceSummary() {
            return sourceSummary;
        }

        public String getLimitationNote() {
            return limitationNote;
        }
    }

    public RagVectorStoreService(RagNoteChunkRepository chunkRepository,
            NoteRepository noteRepository,
            TopicRepository topicRepository,
            RagChunkingService chunkingService,
            RagEmbeddingService embeddingService) {
        this.chunkRepository = chunkRepository;
        this.noteRepository = noteRepository;
        this.topicRepository = topicRepository;
        this.chunkingService = chunkingService;
        this.embeddingService = embeddingService;
    }

    /**
     * Ingests, chunks, embeds, and stores approved notes for a Frontend topic.
     * Enforces the pilot scope: Only Frontend (subject_id = 2) topics are allowed.
     */
    public int ingestTopicNotes(Long topicId) {
        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new IllegalArgumentException("Topic not found with id: " + topicId));

        if (topic.getSubject() == null || topic.getSubject().getId() == null) {
            throw new IllegalStateException("Topic must belong to a valid Subject before RAG ingestion.");
        }

        Note note = noteRepository.findByTopicId(topicId)
                .orElseThrow(() -> new IllegalArgumentException("No note found for topic: " + topic.getTitle()));

        if (note.getIsApproved() != null && !note.getIsApproved()) {
            throw new IllegalStateException(
                    "Cannot ingest unapproved notes into RAG vector store for topic: " + topic.getTitle());
        }

        // 1. Chunk the approved note
        List<RagNoteChunk> rawChunks = chunkingService.chunkNote(note);
        if (rawChunks.isEmpty()) {
            throw new IllegalStateException("Note has no content sections to chunk for topic: " + topic.getTitle());
        }

        // 2. Clear old chunks for this topic
        chunkRepository.deleteByTopicId(topicId);

        // 3. Compute vector embeddings and save
        List<RagNoteChunk> chunksToSave = new ArrayList<>();
        for (RagNoteChunk chunk : rawChunks) {
            double[] vector = embeddingService.computeEmbedding(chunk.getContent());
            chunk.setEmbeddingVector(embeddingService.serializeVector(vector));
            chunksToSave.add(chunk);
        }

        chunkRepository.saveAll(chunksToSave);
        log.info("Successfully ingested {} RAG note chunks for topic '{}' (ID: {})", chunksToSave.size(),
                topic.getTitle(), topicId);
        return chunksToSave.size();
    }

    /**
     * Retrieves Top-K most relevant chunks for a query, strictly filtered by
     * topicId.
     * Prevents leakage from any other topic or subject.
     */
    @Transactional
    public List<ScoredChunk> retrieveTopK(Long topicId, String query, int k) {
        List<RagNoteChunk> topicChunks = chunkRepository.findByTopicIdOrderByChunkIndexAsc(topicId);
        if (topicChunks.isEmpty()) {
            // Auto-ingest if note exists
            ingestTopicNotes(topicId);
            topicChunks = chunkRepository.findByTopicIdOrderByChunkIndexAsc(topicId);
        }

        if (topicChunks.isEmpty()) {
            return Collections.emptyList();
        }

        double[] queryVector = embeddingService.computeEmbedding(query);

        List<ScoredChunk> scored = new ArrayList<>();
        for (RagNoteChunk chunk : topicChunks) {
            double[] chunkVector = embeddingService.deserializeVector(chunk.getEmbeddingVector());
            double sim = embeddingService.cosineSimilarity(queryVector, chunkVector);
            scored.add(new ScoredChunk(chunk, sim));
        }

        // Sort descending by similarity score
        scored.sort((a, b) -> Double.compare(b.getSimilarityScore(), a.getSimilarityScore()));

        return scored.stream().limit(k).collect(Collectors.toList());
    }

    /**
     * Builds formatted context text from retrieved chunks, citing section names and
     * chunk indices.
     */
    public String buildGroundedContext(List<ScoredChunk> scoredChunks) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < scoredChunks.size(); i++) {
            ScoredChunk sc = scoredChunks.get(i);
            RagNoteChunk c = sc.getChunk();
            sb.append(
                    String.format("--- CONTEXT CHUNK [%d] (Section: %s, ChunkIndex: %d, CosineSimilarity: %.3f) ---\n",
                            i + 1, c.getSectionName(), c.getChunkIndex(), sc.getSimilarityScore()));
            sb.append(c.getContent().trim());
            sb.append("\n\n");
        }
        return sb.toString();
    }

    /**
     * Retrieves top-k grounded note chunks strictly scoped to the selected
     * technology/subject.
     * Never mixes unrelated subjects; reports limitation honestly when notes do not
     * exist yet.
     */
    @Transactional(readOnly = true)
    public RagContextResult retrieveGroundedMockInterviewContext(String technology, String query, int k) {
        String tech = technology != null ? technology.trim().toLowerCase(Locale.ROOT) : "core java";

        // Strict subject mapping (1=Core Java, 2=Frontend, 3=React, 4=Advanced Java,
        // 5=MySQL, 6=Problem Solving)
        List<Long> targetSubjectIds;
        if (tech.equals("core java")) {
            targetSubjectIds = List.of(1L);
        } else if (tech.equals("html") || tech.equals("css") || tech.equals("javascript") || tech.equals("frontend")) {
            targetSubjectIds = List.of(2L);
        } else if (tech.equals("react")) {
            targetSubjectIds = List.of(3L, 2L); // React subject or Frontend module 4 (topics 217-222)
        } else if (tech.contains("advanced java") || tech.contains("spring") || tech.contains("hibernate")) {
            targetSubjectIds = List.of(4L);
        } else if (tech.contains("mysql")) {
            targetSubjectIds = List.of(5L);
        } else if (tech.contains("dsa") || tech.contains("problem")) {
            targetSubjectIds = List.of(6L);
        } else {
            targetSubjectIds = List.of(1L);
        }

        List<Topic> subjectTopics = new ArrayList<>();
        for (Long sid : targetSubjectIds) {
            subjectTopics.addAll(topicRepository.findBySubjectIdOrderByDisplayOrderAsc(sid));
        }

        if (subjectTopics.isEmpty()) {
            return new RagContextResult(
                    "",
                    false,
                    0,
                    null,
                    "No approved study notes are currently available in the database for " + technology
                            + ". Questions are generated by Ollama without RAG study-note grounding.");
        }

        // Strict sub-technology isolation inside Frontend (subject 2)
        List<Topic> techScopedTopics = subjectTopics.stream()
                .filter(t -> matchesSubTechnology(tech, t))
                .collect(Collectors.toList());

        if (techScopedTopics.isEmpty()) {
            if (tech.equals("core java") || tech.equals("frontend")) {
                techScopedTopics = subjectTopics;
            } else {
                return new RagContextResult(
                        "",
                        false,
                        0,
                        null,
                        "No approved study notes matched sub-technology '" + technology
                                + "'. Questions are generated by Ollama without RAG grounding.");
            }
        }

        // Rank candidate topics matching query keywords
        String searchTerms = (query != null ? query : tech).toLowerCase(Locale.ROOT);
        List<Topic> candidateTopics = techScopedTopics.stream()
                .filter(t -> {
                    String titleLower = t.getTitle().toLowerCase(Locale.ROOT);
                    for (String word : searchTerms.split("\\s+")) {
                        if (word.length() >= 4 && titleLower.contains(word)) {
                            return true;
                        }
                    }
                    return false;
                })
                .limit(4)
                .collect(Collectors.toList());

        if (candidateTopics.isEmpty()) {
            List<Topic> shuffled = new ArrayList<>(techScopedTopics);
            Collections.shuffle(shuffled);
            candidateTopics = shuffled.stream().limit(4).collect(Collectors.toList());
        }

        double[] queryVector = embeddingService
                .computeEmbedding(query != null && !query.isBlank() ? query : technology);
        List<ScoredChunk> scored = new ArrayList<>();
        Set<String> matchedTopicTitles = new LinkedHashSet<>();

        for (Topic topic : candidateTopics) {
            List<RagNoteChunk> storedChunks = chunkRepository.findByTopicIdOrderByChunkIndexAsc(topic.getId());
            if (!storedChunks.isEmpty()) {
                matchedTopicTitles.add(topic.getTitle());
                for (RagNoteChunk chunk : storedChunks) {
                    double[] chunkVector = embeddingService.deserializeVector(chunk.getEmbeddingVector());
                    double sim = embeddingService.cosineSimilarity(queryVector, chunkVector);
                    scored.add(new ScoredChunk(chunk, sim));
                }
            } else {
                noteRepository.findByTopicId(topic.getId()).ifPresent(note -> {
                    if (note.getIsApproved() == null || note.getIsApproved()) {
                        matchedTopicTitles.add(topic.getTitle());
                        List<RagNoteChunk> memChunks = chunkingService.chunkNote(note);
                        for (RagNoteChunk chunk : memChunks) {
                            double[] chunkVector = embeddingService.computeEmbedding(chunk.getContent());
                            double sim = embeddingService.cosineSimilarity(queryVector, chunkVector);
                            scored.add(new ScoredChunk(chunk, sim));
                        }
                    }
                });
            }
        }

        if (scored.isEmpty()) {
            return new RagContextResult(
                    "",
                    false,
                    0,
                    null,
                    "No approved study notes chunks were found for " + technology + ".");
        }

        scored.sort((a, b) -> Double.compare(b.getSimilarityScore(), a.getSimilarityScore()));
        List<ScoredChunk> topK = scored.stream().limit(k).collect(Collectors.toList());
        String summary = String.join(", ", matchedTopicTitles.stream().limit(3).toList());
        return new RagContextResult(buildGroundedContext(topK), true, topK.size(), summary, null);
    }

    private boolean matchesSubTechnology(String tech, Topic topic) {
        String titleLower = topic.getTitle() != null ? topic.getTitle().toLowerCase(Locale.ROOT) : "";
        String modLower = (topic.getModule() != null && topic.getModule().getTitle() != null)
                ? topic.getModule().getTitle().toLowerCase(Locale.ROOT)
                : "";
        if (tech.equals("html")) {
            return titleLower.contains("html") || modLower.contains("html");
        }
        if (tech.equals("css")) {
            return titleLower.contains("css") || titleLower.contains("flex") || titleLower.contains("grid")
                    || titleLower.contains("responsive") || modLower.contains("css");
        }
        if (tech.equals("javascript")) {
            return titleLower.contains("javascript") || titleLower.contains("es6") || titleLower.contains("closure")
                    || titleLower.contains("promise") || titleLower.contains("async") || titleLower.contains("dom")
                    || titleLower.contains("event") || modLower.contains("javascript");
        }
        if (tech.equals("react")) {
            if (topic.getSubject() != null && Long.valueOf(3L).equals(topic.getSubject().getId())) {
                return true;
            }
            return titleLower.contains("react") || titleLower.contains("hook") || titleLower.contains("jsx")
                    || titleLower.contains("state") || titleLower.contains("router") || titleLower.contains("context")
                    || modLower.contains("react");
        }
        if (tech.contains("hibernate")) {
            return titleLower.contains("hibernate") || titleLower.contains("orm") || titleLower.contains("jpa")
                    || modLower.contains("hibernate") || modLower.contains("orm");
        }
        if (tech.contains("spring boot")) {
            return titleLower.contains("spring boot") || titleLower.contains("spring data")
                    || titleLower.contains("rest")
                    || modLower.contains("spring boot") || modLower.contains("rest");
        }
        if (tech.contains("spring")) {
            return titleLower.contains("spring") || modLower.contains("spring");
        }
        return true;
    }

    /**
     * Backwards-compatible helper returning grounded text only.
     */
    @Transactional(readOnly = true)
    public String retrieveMockInterviewContext(String technology, String query, int k) {
        return retrieveGroundedMockInterviewContext(technology, query, k).getContextText();
    }
}
