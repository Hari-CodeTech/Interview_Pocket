package com.interviewpocket.problemsolving;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.Semaphore;

/**
 * Isolated Remote Sandbox Code Executor (Judge0 or Wandbox container API).
 * Guarantees untrusted user code is NEVER executed inside the Spring Boot JVM or host OS.
 */
@Service
public class SandboxedCodeExecutorService {

    private static final Logger log = LoggerFactory.getLogger(SandboxedCodeExecutorService.class);
    private static final int MAX_CODE_BYTES = 60_000;

    @Value("${interviewpocket.execution.provider:wandbox}")
    private String provider;

    @Value("${interviewpocket.judge0.base-url:}")
    private String judge0BaseUrl;

    @Value("${interviewpocket.judge0.api-key:}")
    private String judge0ApiKey;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final Semaphore wandboxPermit = new Semaphore(1, true);
    private volatile long lastWandboxRequestAtMs = 0L;

    public SandboxedCodeExecutorService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public static class SandboxRunResult {
        public String verdict; // EXECUTED_OK, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED
        public String stdout;
        public String stderr;
        public String compileError;
        public long executionTimeMs;
        public long memoryUsageKb;
    }

    public SandboxRunResult executeIsolated(String language, String sourceCode, String stdinInput) {
        String lang = normalizeLanguage(language);
        if (sourceCode == null || sourceCode.isBlank()) {
            SandboxRunResult r = new SandboxRunResult();
            r.verdict = "COMPILATION_ERROR";
            r.compileError = "Source code cannot be empty.";
            return r;
        }
        if (sourceCode.getBytes(StandardCharsets.UTF_8).length > MAX_CODE_BYTES) {
            SandboxRunResult r = new SandboxRunResult();
            r.verdict = "COMPILATION_ERROR";
            r.compileError = "Source code exceeds 60 KB limit.";
            return r;
        }

        if ("judge0".equalsIgnoreCase(provider) && judge0BaseUrl != null && !judge0BaseUrl.isBlank()) {
            return executeViaJudge0(lang, sourceCode, stdinInput);
        }
        return executeViaWandbox(lang, sourceCode, stdinInput);
    }

    private SandboxRunResult executeViaWandbox(String language, String sourceCode, String stdinInput) {
        String compiler;
        String preparedCode = sourceCode;
        switch (language) {
            case "JAVA" -> {
                compiler = "openjdk-jdk-21+35";
                // Wandbox compiles as prog.java; rewrite `public class Main` cleanly so JDK 21 accepts it
                preparedCode = sourceCode.replaceFirst("\\bpublic\\s+(final\\s+)?class\\s+([A-Za-z_][A-Za-z0-9_]*)", "$1class $2");
            }
            case "PYTHON" -> compiler = "cpython-3.13.18";
            case "JAVASCRIPT" -> compiler = "nodejs-20.17.0";
            default -> throw new IllegalArgumentException("Unsupported language: " + language);
        }

        long startNs = System.nanoTime();
        boolean acquired = false;
        try {
            wandboxPermit.acquire();
            acquired = true;

            // Respect public Wandbox per-IP burst rate limits smoothly
            long sinceLastMs = System.currentTimeMillis() - lastWandboxRequestAtMs;
            if (sinceLastMs < 1500L) {
                Thread.sleep(1500L - sinceLastMs);
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("compiler", compiler);
            payload.put("code", preparedCode);
            payload.put("stdin", stdinInput != null ? stdinInput : "");
            String jsonBody = objectMapper.writeValueAsString(payload);

            HttpResponse<String> resp = null;
            long[] backoffs = {3000L, 5000L, 8000L, 12000L, 15000L};
            for (int attempt = 0; attempt <= backoffs.length; attempt++) {
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://wandbox.org/api/compile.json"))
                        .timeout(Duration.ofSeconds(60))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();

                lastWandboxRequestAtMs = System.currentTimeMillis();
                resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                boolean transientStatus = resp.statusCode() == 429 || resp.statusCode() == 503;
                boolean transientOci = resp.statusCode() == 200
                        && (resp.body().contains("OCI runtime error") || resp.body().contains("Resource temporarily unavailable"));
                if ((!transientStatus && !transientOci) || attempt == backoffs.length) {
                    break;
                }
                long backoffMs = backoffs[attempt];
                log.debug("Wandbox transient response (status={}, oci={}) — backing off {} ms (attempt {}/{})",
                        resp.statusCode(), transientOci, backoffMs, attempt + 1, backoffs.length);
                Thread.sleep(backoffMs);
            }
            long elapsedMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);

            if (resp == null || resp.statusCode() < 200 || resp.statusCode() >= 300) {
                SandboxRunResult err = new SandboxRunResult();
                err.verdict = "RUNTIME_ERROR";
                int sc = resp != null ? resp.statusCode() : 500;
                err.stderr = sc == 429
                        ? "Isolated sandbox temporarily rate-limited (HTTP 429) — submission recorded safely; please retry in a few seconds."
                        : "Isolated sandbox HTTP " + sc;
                err.executionTimeMs = elapsedMs;
                return err;
            }

            JsonNode root = objectMapper.readTree(resp.body());
            String statusStr = root.path("status").asText("");
            String signal = root.path("signal").asText("");
            String compErr = root.path("compiler_error").asText("");
            String progOut = root.path("program_output").asText("");
            String progErr = root.path("program_error").asText("");

            SandboxRunResult out = new SandboxRunResult();
            out.stdout = progOut;
            out.stderr = progErr;
            out.compileError = compErr;
            out.executionTimeMs = elapsedMs;
            out.memoryUsageKb = 16384L; // Wandbox container does not report RSS KB directly

            if (!compErr.isBlank()) {
                out.verdict = "COMPILATION_ERROR";
            } else if ("SIGXCPU".equalsIgnoreCase(signal) || "SIGTERM".equalsIgnoreCase(signal)
                    || (signal != null && signal.toUpperCase(Locale.ROOT).contains("KILL") && progErr.isBlank())) {
                out.verdict = "TIME_LIMIT_EXCEEDED";
                out.stderr = "Time Limit Exceeded in isolated sandbox.";
            } else if (progErr.contains("OutOfMemoryError") || progErr.contains("MemoryError")
                    || progErr.contains("JavaScript heap out of memory")) {
                out.verdict = "MEMORY_LIMIT_EXCEEDED";
            } else if (!"0".equals(statusStr) && !statusStr.isBlank()) {
                out.verdict = "RUNTIME_ERROR";
                if (out.stderr.isBlank() && !signal.isBlank()) {
                    out.stderr = "Process terminated with signal " + signal;
                }
            } else if (!signal.isBlank()) {
                out.verdict = "RUNTIME_ERROR";
            } else {
                out.verdict = "EXECUTED_OK";
            }
            return out;
        } catch (java.net.http.HttpTimeoutException tex) {
            SandboxRunResult r = new SandboxRunResult();
            r.verdict = "TIME_LIMIT_EXCEEDED";
            r.stderr = "Execution timed out in isolated sandbox container.";
            r.executionTimeMs = (System.nanoTime() - startNs) / 1_000_000L;
            return r;
        } catch (Exception e) {
            log.warn("Sandbox execution call failed: {}", e.getMessage());
            SandboxRunResult r = new SandboxRunResult();
            r.verdict = "RUNTIME_ERROR";
            r.stderr = "Isolated sandbox unavailable: " + e.getMessage();
            r.executionTimeMs = (System.nanoTime() - startNs) / 1_000_000L;
            return r;
        } finally {
            if (acquired) {
                wandboxPermit.release();
            }
        }
    }

    private SandboxRunResult executeViaJudge0(String language, String sourceCode, String stdinInput) {
        int languageId = switch (language) {
            case "JAVA" -> 91;       // Java (JDK 17.0.6)
            case "PYTHON" -> 100;    // Python (3.12.5)
            case "JAVASCRIPT" -> 97; // JavaScript (Node.js 20.17.0)
            default -> throw new IllegalArgumentException("Unsupported language: " + language);
        };

        long startNs = System.nanoTime();
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("language_id", languageId);
            payload.put("source_code", sourceCode);
            payload.put("stdin", stdinInput != null ? stdinInput : "");
            payload.put("cpu_time_limit", 5);
            payload.put("memory_limit", 262144); // 256 MB

            String base = judge0BaseUrl.replaceAll("/+$", "");
            HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(base + "/submissions?base64_encoded=false&wait=true"))
                    .timeout(Duration.ofSeconds(25))
                    .header("Content-Type", "application/json");
            if (judge0ApiKey != null && !judge0ApiKey.isBlank()) {
                reqBuilder.header("X-RapidAPI-Key", judge0ApiKey);
            }

            HttpResponse<String> resp = httpClient.send(
                    reqBuilder.POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload))).build(),
                    HttpResponse.BodyHandlers.ofString());

            JsonNode root = objectMapper.readTree(resp.body());
            int statusId = root.path("status").path("id").asInt(0);
            String desc = root.path("status").path("description").asText("");
            SandboxRunResult r = new SandboxRunResult();
            r.stdout = root.path("stdout").asText("");
            r.stderr = root.path("stderr").asText("");
            r.compileError = root.path("compile_output").asText("");
            double timeSec = root.path("time").asDouble(0.0);
            r.executionTimeMs = timeSec > 0 ? Math.round(timeSec * 1000.0) : (System.nanoTime() - startNs) / 1_000_000L;
            r.memoryUsageKb = root.path("memory").asLong(0L);

            if (statusId == 6) {
                r.verdict = "COMPILATION_ERROR";
            } else if (statusId == 5) {
                r.verdict = "TIME_LIMIT_EXCEEDED";
                r.stderr = "Time Limit Exceeded";
            } else if (desc.toLowerCase(Locale.ROOT).contains("memory")) {
                r.verdict = "MEMORY_LIMIT_EXCEEDED";
            } else if (statusId == 3 || statusId == 4) {
                r.verdict = "EXECUTED_OK";
            } else {
                r.verdict = "RUNTIME_ERROR";
                if (r.stderr.isBlank()) r.stderr = desc;
            }
            return r;
        } catch (Exception e) {
            SandboxRunResult r = new SandboxRunResult();
            r.verdict = "RUNTIME_ERROR";
            r.stderr = "Judge0 execution failed: " + e.getMessage();
            r.executionTimeMs = (System.nanoTime() - startNs) / 1_000_000L;
            return r;
        }
    }

    public String normalizeLanguage(String lang) {
        if (lang == null) return "JAVA";
        String u = lang.trim().toUpperCase(Locale.ROOT);
        if (u.equals("JS")) return "JAVASCRIPT";
        if (u.equals("PY")) return "PYTHON";
        if (!u.equals("JAVA") && !u.equals("PYTHON") && !u.equals("JAVASCRIPT")) {
            throw new IllegalArgumentException("Supported languages are JAVA, PYTHON, JAVASCRIPT.");
        }
        return u;
    }
}
