package com.interviewpocket.mysqlsandbox;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.*;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class MysqlQueryBoxService {

    private static final Pattern FORBIDDEN_SCHEMA_OR_OP = Pattern.compile(
            "\\b(interviewpocket_db|mysql|information_schema|performance_schema|sys)\\s*\\."
                    + "|\\b(drop|create|alter|truncate|rename|grant|revoke|lock\\s+tables|unlock\\s+tables|set\\s+global|shutdown|load_file|outfile|dumpfile|sleep|benchmark|call|handler|prepare|execute)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern ALLOWED_READ_START = Pattern.compile(
            "^\\s*(select|with|show\\s+tables|show\\s+columns|describe|desc|explain)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern ALLOWED_DML_START = Pattern.compile(
            "^\\s*(delete|update)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private final MysqlSandboxSchemaService schemaService;
    private final MysqlQueryChallengeRepository challengeRepo;

    public MysqlQueryBoxService(MysqlSandboxSchemaService schemaService,
                                MysqlQueryChallengeRepository challengeRepo) {
        this.schemaService = schemaService;
        this.challengeRepo = challengeRepo;
    }

    @PostConstruct
    public void seedDefaultChallengesIfEmpty() {
        if (challengeRepo.count() > 0) return;
        List<MysqlQueryChallengeDto> defaults = buildChallenges();
        List<MysqlQueryChallenge> entities = new ArrayList<>(defaults.size());
        int order = 1;
        for (MysqlQueryChallengeDto dto : defaults) {
            MysqlQueryChallenge e = new MysqlQueryChallenge();
            e.setSlug(dto.getSlug());
            e.setTitle(dto.getTitle());
            e.setCategory(dto.getCategory());
            e.setDifficulty(dto.getDifficulty());
            e.setFrequencyTag(dto.getFrequencyTag());
            e.setChallengeType(dto.getChallengeType());
            e.setOrderSensitive(dto.isOrderSensitive());
            e.setPrompt(dto.getPrompt());
            e.setInvolvedTables(String.join(",", dto.getInvolvedTables()));
            e.setExpectedOutputHint(dto.getExpectedOutputHint());
            e.setStarterSql(dto.getStarterSql());
            e.setReferenceSql(dto.getReferenceSql());
            e.setHint(dto.getHint());
            e.setExplanation(dto.getExplanation());
            e.setDisplayOrder(order++);
            e.setIsActive(true);
            entities.add(e);
        }
        challengeRepo.saveAll(entities);
    }

    public List<MysqlQueryChallengeDto> getAllChallenges() {
        seedDefaultChallengesIfEmpty();
        return challengeRepo.findByIsActiveTrueOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(MysqlQueryBoxService::toDto)
                .toList();
    }

    public static MysqlQueryChallengeDto toDto(MysqlQueryChallenge e) {
        List<String> tables = e.getInvolvedTables() == null || e.getInvolvedTables().isBlank()
                ? List.of("employees")
                : Arrays.stream(e.getInvolvedTables().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
        return new MysqlQueryChallengeDto(
                e.getId(), e.getSlug(), e.getTitle(), e.getCategory(), e.getDifficulty(),
                e.getFrequencyTag(), e.getChallengeType(), e.getOrderSensitive(), e.getPrompt(),
                tables, e.getExpectedOutputHint(), e.getStarterSql(), e.getReferenceSql(),
                e.getHint(), e.getExplanation()
        );
    }

    public MysqlExecuteResponse execute(MysqlExecuteRequest request) {
        String rawSql = request.getSql() == null ? "" : request.getSql().trim();
        String mode = "CHECK".equalsIgnoreCase(request.getMode()) ? "CHECK" : "RUN";

        if (rawSql.isBlank()) {
            return MysqlExecuteResponse.error(mode, "SQL_ERROR", "Please write a MySQL query before running.", 0);
        }

        String cleanedSql = stripCommentsAndTrailingSemicolon(rawSql);
        if (cleanedSql.isBlank()) {
            return MysqlExecuteResponse.error(mode, "SQL_ERROR", "Query contains only comments.", 0);
        }

        if (hasMultipleStatements(cleanedSql)) {
            return MysqlExecuteResponse.error(mode, "BLOCKED",
                    "Only one SQL statement may be executed at a time in Query Box.", 0);
        }

        if (FORBIDDEN_SCHEMA_OR_OP.matcher(cleanedSql).find()) {
            return MysqlExecuteResponse.error(mode, "BLOCKED",
                    "Query contains restricted keywords or cross-schema references. Query Box runs safely inside interviewpocket_sandbox only.", 0);
        }

        Optional<MysqlQueryChallengeDto> challengeOpt = request.getChallengeId() == null
                ? Optional.empty()
                : challengeRepo.findById(request.getChallengeId()).map(MysqlQueryBoxService::toDto);

        if ("CHECK".equals(mode) && challengeOpt.isEmpty()) {
            return MysqlExecuteResponse.error(mode, "SQL_ERROR",
                    "Select an interview query challenge first to verify your answer, or use Run Query for free console testing.", 0);
        }

        boolean isDmlChallenge = challengeOpt.map(c -> "DML".equalsIgnoreCase(c.getChallengeType())).orElse(false);
        boolean startsWithRead = ALLOWED_READ_START.matcher(cleanedSql).find();
        boolean startsWithDml = ALLOWED_DML_START.matcher(cleanedSql).find();

        if (!startsWithRead && !(isDmlChallenge && startsWithDml)) {
            String msg = isDmlChallenge
                    ? "This challenge expects a DELETE or UPDATE (or SELECT to preview)."
                    : "Query Box allows SELECT, WITH (CTE), SHOW TABLES, DESCRIBE, and EXPLAIN queries safely.";
            return MysqlExecuteResponse.error(mode, "BLOCKED", msg, 0);
        }

        try {
            schemaService.ensureInitialized();
        } catch (SQLException e) {
            return MysqlExecuteResponse.error(mode, "SQL_ERROR", "Failed to initialize sandbox database: " + e.getMessage(), 0);
        }

        long startNs = System.nanoTime();
        try {
            if (isDmlChallenge && startsWithDml) {
                return executeDmlAndOptionallyVerify(cleanedSql, mode, challengeOpt.get(), startNs);
            }
            return executeReadAndOptionallyVerify(cleanedSql, mode, challengeOpt.orElse(null), startNs);
        } catch (SQLException e) {
            long elapsedMs = (System.nanoTime() - startNs) / 1_000_000L;
            return MysqlExecuteResponse.error(mode, "SQL_ERROR", e.getMessage(), elapsedMs);
        }
    }

    private MysqlExecuteResponse executeReadAndOptionallyVerify(
            String userSql, String mode, MysqlQueryChallengeDto challenge, long startNs) throws SQLException {

        QueryResult userResult;
        try (Connection conn = schemaService.openSandboxConnection()) {
            conn.setReadOnly(true);
            userResult = runSelect(conn, userSql);
        }
        long elapsedMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);

        MysqlExecuteResponse res = new MysqlExecuteResponse();
        res.setSuccess(true);
        res.setMode(mode);
        res.setExecutionTimeMs(elapsedMs);
        res.setColumns(userResult.columns);
        res.setRows(userResult.rows);
        res.setRowCount(userResult.rows.size());

        if ("RUN".equals(mode) || challenge == null) {
            res.setVerdict("EXECUTED");
            res.setCorrect(false);
            res.setMessage("Executed cleanly in " + elapsedMs + " ms (" + userResult.rows.size() + " row(s)).");
            return res;
        }

        if ("DML".equalsIgnoreCase(challenge.getChallengeType())) {
            res.setVerdict("WRONG_ANSWER");
            res.setCorrect(false);
            res.setMessage("Previewed SELECT output. To pass this DML challenge, submit a DELETE or UPDATE statement.");
            return res;
        }

        QueryResult expectedResult;
        try (Connection conn = schemaService.openSandboxConnection()) {
            conn.setReadOnly(true);
            expectedResult = runSelect(conn, challenge.getReferenceSql());
        }

        evaluateComparison(res, userResult, expectedResult, challenge.isOrderSensitive(), elapsedMs);
        return res;
    }

    private MysqlExecuteResponse executeDmlAndOptionallyVerify(
            String userDmlSql, String mode, MysqlQueryChallengeDto challenge, long startNs) throws SQLException {

        String verifySelect = dmlVerifyQuery(challenge);
        int affectedRows;
        QueryResult userAfter;
        try (Connection conn = schemaService.openSandboxConnection()) {
            conn.setAutoCommit(false);
            try {
                try (Statement st = conn.createStatement()) {
                    st.setQueryTimeout(5);
                    affectedRows = st.executeUpdate(userDmlSql);
                }
                userAfter = runSelect(conn, verifySelect);
            } finally {
                conn.rollback();
            }
        }
        long elapsedMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);

        MysqlExecuteResponse res = new MysqlExecuteResponse();
        res.setSuccess(true);
        res.setMode(mode);
        res.setExecutionTimeMs(elapsedMs);
        res.setColumns(userAfter.columns);
        res.setRows(userAfter.rows);
        res.setRowCount(userAfter.rows.size());

        if ("RUN".equals(mode)) {
            res.setVerdict("EXECUTED");
            res.setCorrect(false);
            res.setMessage("Executed in rollback-safe transaction (" + affectedRows + " row(s) modified, table state previewed below).");
            return res;
        }

        QueryResult expectedAfter;
        try (Connection conn = schemaService.openSandboxConnection()) {
            conn.setAutoCommit(false);
            try {
                try (Statement st = conn.createStatement()) {
                    st.setQueryTimeout(5);
                    st.executeUpdate(challenge.getReferenceSql());
                }
                expectedAfter = runSelect(conn, verifySelect);
            } finally {
                conn.rollback();
            }
        }

        evaluateComparison(res, userAfter, expectedAfter, true, elapsedMs);
        if (res.isCorrect()) {
            res.setMessage("Accepted! " + affectedRows + " row(s) modified cleanly in " + elapsedMs + " ms (auto-rolled back to keep sandbox clean).");
        }
        return res;
    }

    private String dmlVerifyQuery(MysqlQueryChallengeDto challenge) {
        String slug = challenge.getSlug() != null ? challenge.getSlug() : "";
        if ("delete-duplicate-emails-keep-lowest-id".equals(slug)) {
            return "SELECT id, full_name, email FROM customers ORDER BY id";
        }
        if ("swap-gender-single-update".equals(slug)) {
            return "SELECT id, name, gender FROM employees ORDER BY id";
        }
        String table = (challenge.getInvolvedTables() != null && !challenge.getInvolvedTables().isEmpty())
                ? challenge.getInvolvedTables().get(0).replaceAll("[^a-zA-Z0-9_]", "")
                : "employees";
        return "SELECT * FROM " + (table.isEmpty() ? "employees" : table) + " ORDER BY 1";
    }

    private void evaluateComparison(
            MysqlExecuteResponse res,
            QueryResult userResult,
            QueryResult expectedResult,
            boolean orderSensitive,
            long elapsedMs) {

        res.setExpectedColumns(expectedResult.columns);
        res.setExpectedRows(expectedResult.rows);

        if (userResult.columns.size() != expectedResult.columns.size()) {
            res.setVerdict("SCHEMA_MISMATCH");
            res.setCorrect(false);
            res.setMessage("Column count mismatch: Expected " + expectedResult.columns.size()
                    + " column(s) " + expectedResult.columns + ", but your query returned "
                    + userResult.columns.size() + " column(s) " + userResult.columns + ".");
            return;
        }

        if (userResult.rows.size() != expectedResult.rows.size()) {
            res.setVerdict("WRONG_ANSWER");
            res.setCorrect(false);
            res.setMessage("Row count mismatch: Expected " + expectedResult.rows.size()
                    + " row(s), but your query returned " + userResult.rows.size()
                    + " row(s). Check your filters, JOIN type, DISTINCT, or GROUP BY logic.");
            return;
        }

        List<List<String>> normUser = normalizeRows(userResult.rows);
        List<List<String>> normExpected = normalizeRows(expectedResult.rows);

        boolean matched;
        if (orderSensitive) {
            matched = normUser.equals(normExpected);
        } else {
            List<String> sortedUser = sortRowSignatures(normUser);
            List<String> sortedExpected = sortRowSignatures(normExpected);
            matched = sortedUser.equals(sortedExpected);
        }

        if (matched) {
            res.setVerdict("ACCEPTED");
            res.setCorrect(true);
            res.setMessage("Accepted! All " + expectedResult.rows.size() + " row(s) match expected MySQL output (" + elapsedMs + " ms).");
        } else {
            res.setVerdict("WRONG_ANSWER");
            res.setCorrect(false);
            String detail = orderSensitive
                    ? "Row values or sort order do not match expected output (ORDER BY matters for this question)."
                    : "Row values do not match expected output. Compare Your Output vs Expected Output tabs below.";
            res.setMessage("Wrong Answer: " + detail);
        }
    }

    private QueryResult runSelect(Connection conn, String sql) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.setQueryTimeout(5);
            st.setMaxRows(100);
            try (ResultSet rs = st.executeQuery(sql)) {
                ResultSetMetaData md = rs.getMetaData();
                int count = md.getColumnCount();
                List<String> cols = new ArrayList<>(count);
                for (int i = 1; i <= count; i++) {
                    cols.add(md.getColumnLabel(i));
                }
                List<List<String>> rows = new ArrayList<>();
                while (rs.next()) {
                    List<String> row = new ArrayList<>(count);
                    for (int i = 1; i <= count; i++) {
                        Object val = rs.getObject(i);
                        row.add(val == null ? "NULL" : String.valueOf(val));
                    }
                    rows.add(row);
                }
                return new QueryResult(cols, rows);
            }
        }
    }

    private List<List<String>> normalizeRows(List<List<String>> rows) {
        List<List<String>> out = new ArrayList<>(rows.size());
        for (List<String> r : rows) {
            List<String> nr = new ArrayList<>(r.size());
            for (String cell : r) {
                nr.add(normalizeCell(cell));
            }
            out.add(nr);
        }
        return out;
    }

    private String normalizeCell(String cell) {
        if (cell == null || "NULL".equals(cell)) return "__NULL__";
        String trimmed = cell.trim();
        try {
            BigDecimal bd = new BigDecimal(trimmed);
            return bd.stripTrailingZeros().toPlainString();
        } catch (NumberFormatException ignored) {
            return trimmed;
        }
    }

    private List<String> sortRowSignatures(List<List<String>> rows) {
        List<String> sigs = new ArrayList<>(rows.size());
        for (List<String> r : rows) {
            sigs.add(String.join("\u0001", r));
        }
        Collections.sort(sigs);
        return sigs;
    }

    private String stripCommentsAndTrailingSemicolon(String sql) {
        StringBuilder out = new StringBuilder();
        boolean inSingle = false;
        boolean inDouble = false;
        boolean inBacktick = false;
        int len = sql.length();

        for (int i = 0; i < len; i++) {
            char c = sql.charAt(i);
            char next = i + 1 < len ? sql.charAt(i + 1) : '\0';

            if (!inDouble && !inBacktick && c == '\'' && (i == 0 || sql.charAt(i - 1) != '\\')) {
                inSingle = !inSingle;
                out.append(c);
            } else if (!inSingle && !inBacktick && c == '"' && (i == 0 || sql.charAt(i - 1) != '\\')) {
                inDouble = !inDouble;
                out.append(c);
            } else if (!inSingle && !inDouble && c == '`') {
                inBacktick = !inBacktick;
                out.append(c);
            } else if (!inSingle && !inDouble && !inBacktick) {
                if (c == '-' && next == '-') {
                    while (i < len && sql.charAt(i) != '\n') i++;
                    out.append('\n');
                } else if (c == '#') {
                    while (i < len && sql.charAt(i) != '\n') i++;
                    out.append('\n');
                } else if (c == '/' && next == '*') {
                    i += 2;
                    while (i + 1 < len && !(sql.charAt(i) == '*' && sql.charAt(i + 1) == '/')) i++;
                    i++;
                    out.append(' ');
                } else {
                    out.append(c);
                }
            } else {
                out.append(c);
            }
        }

        String res = out.toString().trim();
        while (res.endsWith(";")) {
            res = res.substring(0, res.length() - 1).trim();
        }
        return res;
    }

    private boolean hasMultipleStatements(String cleanedSql) {
        boolean inSingle = false;
        boolean inDouble = false;
        boolean inBacktick = false;
        for (int i = 0; i < cleanedSql.length(); i++) {
            char c = cleanedSql.charAt(i);
            if (!inDouble && !inBacktick && c == '\'' && (i == 0 || cleanedSql.charAt(i - 1) != '\\')) {
                inSingle = !inSingle;
            } else if (!inSingle && !inBacktick && c == '"' && (i == 0 || cleanedSql.charAt(i - 1) != '\\')) {
                inDouble = !inDouble;
            } else if (!inSingle && !inDouble && c == '`') {
                inBacktick = !inBacktick;
            } else if (!inSingle && !inDouble && !inBacktick && c == ';') {
                return true;
            }
        }
        return false;
    }

    private static class QueryResult {
        final List<String> columns;
        final List<List<String>> rows;

        QueryResult(List<String> columns, List<List<String>> rows) {
            this.columns = columns;
            this.rows = rows;
        }
    }

    private List<MysqlQueryChallengeDto> buildChallenges() {
        return List.of(
            new MysqlQueryChallengeDto(
                1L, "second-highest-salary",
                "Second Highest Salary (Handle Ties & NULL)",
                "Subqueries & Ranking", "Beginner",
                "Most Asked • Product & Service Interviews", "QUERY", false,
                "Write a MySQL query to find the **2nd highest distinct salary** from the `employees` table.\n\n⚠️ **Interview Trap:** Both Diya and Rohan earn `155000` (tied for 1st!). A naive `ORDER BY salary DESC LIMIT 1 OFFSET 1` without `DISTINCT` returns `155000` instead of `140000`. Also return `NULL` cleanly if no 2nd distinct salary exists.",
                List.of("employees"),
                "1 column (`second_highest_salary`), 1 row: `140000`",
                "-- Find the 2nd highest distinct salary (must return NULL if absent)\nSELECT\n  (\n    -- Write subquery here\n  ) AS second_highest_salary;",
                "SELECT (\n  SELECT DISTINCT salary\n  FROM employees\n  ORDER BY salary DESC\n  LIMIT 1 OFFSET 1\n) AS second_highest_salary;",
                "Wrap `(SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1)` inside an outer `SELECT (...) AS second_highest_salary` so empty results turn into `NULL` automatically.",
                "Two traps tested together: (1) `DISTINCT` prevents duplicate max salaries (`155000`, `155000`) from hiding `140000`; (2) scalar subquery wrapper ensures 1 row containing `NULL` when there is only 1 distinct salary (LeetCode #176)."
            ),
            new MysqlQueryChallengeDto(
                2L, "third-highest-salary-dense-rank",
                "3rd Highest Distinct Salary (DENSE_RANK)",
                "Subqueries & Ranking", "Intermediate",
                "Most Asked • Backend / Data Rounds", "QUERY", false,
                "Find the **3rd highest distinct salary** across all `employees` using a CTE or subquery with `DENSE_RANK()`.\n\nRemember: If salaries are `155000, 155000, 140000, 125000`, the 3rd highest distinct salary is **`125000`**.",
                List.of("employees"),
                "1 column (`third_highest_salary`), 1 row: `125000`",
                "WITH ranked AS (\n  SELECT DISTINCT salary,\n         -- Add DENSE_RANK() here\n  FROM employees\n)\nSELECT salary AS third_highest_salary\nFROM ranked\nWHERE rnk = 3;",
                "WITH ranked AS (\n  SELECT DISTINCT salary,\n         DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT salary AS third_highest_salary\nFROM ranked\nWHERE rnk = 3;",
                "Use `DENSE_RANK() OVER (ORDER BY salary DESC)` on `DISTINCT salary` (or deduplicate in the outer `SELECT DISTINCT salary`) and filter `WHERE rnk = 3`.",
                "`RANK()` skips numbers after ties (`1, 1, 3`) while `DENSE_RANK()` produces contiguous ranks (`1, 2, 3`), making `DENSE_RANK() = N` the cleanest general Nth-highest solution."
            ),
            new MysqlQueryChallengeDto(
                3L, "department-top-salary",
                "Highest-Paid Employee(s) in Each Department",
                "Window Functions", "Intermediate",
                "FAANG Classic • Ties Required", "QUERY", true,
                "Return the department name, employee name, and salary for **every employee who earns the maximum salary in their department** (include ties!).\n\nReturn columns: `dept_name`, `name`, `salary`, ordered by `dept_name ASC, name ASC`.",
                List.of("employees", "departments"),
                "3 columns (`dept_name`, `name`, `salary`) ordered by `dept_name, name`",
                "WITH ranked AS (\n  SELECT d.dept_name, e.name, e.salary,\n         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.id\n)\n-- Filter rnk = 1 and sort\n",
                "WITH ranked AS (\n  SELECT d.dept_name, e.name, e.salary,\n         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.id\n)\nSELECT dept_name, name, salary\nFROM ranked\nWHERE rnk = 1\nORDER BY dept_name, name;",
                "Partition by `e.dept_id`, order by `e.salary DESC` inside `DENSE_RANK()`, then select `WHERE rnk = 1`.",
                "Using `ROW_NUMBER() = 1` arbitrarily drops tied top earners like Diya & Rohan in Engineering or Kabir & Ananya in Product. `DENSE_RANK()` preserves all ties."
            ),
            new MysqlQueryChallengeDto(
                4L, "employees-earning-more-than-manager",
                "Employees Earning More Than Their Manager",
                "Self Joins", "Beginner",
                "Top 5 Most Asked SQL Question", "QUERY", true,
                "Write a query joining `employees` to itself to list employees whose salary is strictly **greater than their direct manager's salary**.\n\nReturn: `employee_name`, `employee_salary`, `manager_name`, `manager_salary`, ordered by employee `id ASC`.",
                List.of("employees"),
                "4 columns (`employee_name`, `employee_salary`, `manager_name`, `manager_salary`), ordered by `e.id`",
                "SELECT e.name AS employee_name,\n       e.salary AS employee_salary,\n       m.name AS manager_name,\n       m.salary AS manager_salary\nFROM employees e\n-- Self join here\nORDER BY e.id;",
                "SELECT e.name AS employee_name,\n       e.salary AS employee_salary,\n       m.name AS manager_name,\n       m.salary AS manager_salary\nFROM employees e\nJOIN employees m ON e.manager_id = m.id\nWHERE e.salary > m.salary\nORDER BY e.id;",
                "`JOIN employees m ON e.manager_id = m.id` pairs each subordinate `e` with manager `m`, then check `e.salary > m.salary`.",
                "Self joins alias the same table twice (`e` for subordinate, `m` for manager). Here both Diya (`155000`) and Rohan (`155000`) earn more than their manager Aarav (`140000`)."
            ),
            new MysqlQueryChallengeDto(
                5L, "customers-never-ordered",
                "Customers Who Never Placed Any Order",
                "Joins & NULLs", "Beginner",
                "Universal SQL Screening Question", "QUERY", true,
                "Find all `customers` who have **never placed any order** in `orders`.\n\nReturn columns: `id`, `full_name`, `email`, ordered by `id ASC`.",
                List.of("customers", "orders"),
                "3 columns (`id`, `full_name`, `email`), ordered by `c.id`",
                "SELECT c.id, c.full_name, c.email\nFROM customers c\n-- LEFT JOIN + NULL check or NOT EXISTS\nORDER BY c.id;",
                "SELECT c.id, c.full_name, c.email\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nWHERE o.id IS NULL\nORDER BY c.id;",
                "Use `LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL` (or `WHERE NOT EXISTS (...)` — avoid `NOT IN` when NULLs can exist!).",
                "`LEFT JOIN ... WHERE right_pk IS NULL` and `WHERE NOT EXISTS` are safe anti-joins. Unlike `NOT IN (subquery)`, they never return 0 rows if any subquery value is `NULL`."
            ),
            new MysqlQueryChallengeDto(
                6L, "left-join-status-filter-trap",
                "All Customers With COMPLETED Order Count (ON vs WHERE Trap)",
                "Joins & NULLs", "Intermediate",
                "High-Rejection Interview Trap", "QUERY", true,
                "List **ALL 8 customers** alongside their count of `'COMPLETED'` orders only (customers with 0 completed orders—even if they placed `CANCELLED` or `PENDING` orders—MUST appear with `0`!).\n\nReturn columns: `id`, `full_name`, `completed_orders`, ordered by `id ASC`.",
                List.of("customers", "orders"),
                "8 rows (`id`, `full_name`, `completed_orders`), ordered by `c.id`",
                "SELECT c.id, c.full_name, COUNT(o.id) AS completed_orders\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id\n  -- Careful: WHERE o.status = 'COMPLETED' destroys the LEFT JOIN!\nGROUP BY c.id, c.full_name\nORDER BY c.id;",
                "SELECT c.id, c.full_name, COUNT(o.id) AS completed_orders\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'COMPLETED'\nGROUP BY c.id, c.full_name\nORDER BY c.id;",
                "Move `AND o.status = 'COMPLETED'` directly inside the `LEFT JOIN ... ON` clause, and count `COUNT(o.id)` (not `COUNT(*)`!).",
                "Placing `WHERE o.status = 'COMPLETED'` runs AFTER the join and deletes every `NULL`-padded row (dropping Isha, Siddharth, and Tara!). Also `COUNT(*)` would return `1` instead of `0` for `NULL` rows."
            ),
            new MysqlQueryChallengeDto(
                7L, "departments-having-filter",
                "Departments With > 2 Employees & Avg Salary > 75,000",
                "Aggregations & HAVING", "Beginner",
                "Most Asked • WHERE vs HAVING", "QUERY", true,
                "Return departments that have **more than 2 employees** AND an **average salary strictly above `75000`**.\n\nReturn columns: `dept_name`, `emp_count`, `avg_salary` (rounded to 2 decimals via `ROUND(AVG(salary), 2)`), ordered by `avg_salary DESC`.",
                List.of("departments", "employees"),
                "3 columns (`dept_name`, `emp_count`, `avg_salary`), ordered by `avg_salary DESC`",
                "SELECT d.dept_name,\n       COUNT(e.id) AS emp_count,\n       ROUND(AVG(e.salary), 2) AS avg_salary\nFROM departments d\nJOIN employees e ON e.dept_id = d.id\nGROUP BY d.id, d.dept_name\n-- Add HAVING here\nORDER BY avg_salary DESC;",
                "SELECT d.dept_name,\n       COUNT(e.id) AS emp_count,\n       ROUND(AVG(e.salary), 2) AS avg_salary\nFROM departments d\nJOIN employees e ON e.dept_id = d.id\nGROUP BY d.id, d.dept_name\nHAVING COUNT(e.id) > 2 AND AVG(e.salary) > 75000\nORDER BY avg_salary DESC;",
                "Remember SQL execution order: `WHERE` filters raw rows before grouping; `HAVING` filters grouped aggregates (`COUNT`, `AVG`) afterwards.",
                "Notice Analytics has 2 employees (`<= 2`) and avg `69000`, while Security has `0` employees. Only Engineering (`4` emp) and Product (`3` emp) satisfy both `HAVING` predicates."
            ),
            new MysqlQueryChallengeDto(
                8L, "find-duplicate-emails",
                "Find Duplicate Emails & Occurrence Count",
                "Aggregations & HAVING", "Beginner",
                "Most Asked • Data Cleaning", "QUERY", true,
                "Write a query to find all duplicate `email` addresses in `customers` along with how many times each appears.\n\nReturn: `email`, `duplicate_count`, ordered by `email ASC`.",
                List.of("customers"),
                "2 columns (`email`, `duplicate_count`), ordered by `email ASC`",
                "SELECT email, COUNT(*) AS duplicate_count\nFROM customers\n-- Group and filter duplicates\nORDER BY email;",
                "SELECT email, COUNT(*) AS duplicate_count\nFROM customers\nGROUP BY email\nHAVING COUNT(*) > 1\nORDER BY email;",
                "Group by `email` and filter groups with `HAVING COUNT(*) > 1`.",
                "The textbook `GROUP BY` + `HAVING COUNT(*) > 1` pattern used before deduplicating production customer or user tables."
            ),
            new MysqlQueryChallengeDto(
                9L, "delete-duplicate-emails-keep-lowest-id",
                "Delete Duplicate Emails (Keep Lowest ID Only)",
                "CTEs & DML Deduplication", "Advanced",
                "Famous LeetCode #196 • MySQL Gotcha", "DML", true,
                "Write a single MySQL `DELETE` statement to remove all **duplicate email rows** from `customers`, keeping ONLY the row with the **smallest `id`** for each email.\n\n⚡ *Safe Execution:* Query Box runs your `DELETE` inside a rollback transaction and verifies the resulting table cleanly without corrupting the sandbox!",
                List.of("customers"),
                "Customers table after deletion (keeps lowest `id` per unique `email`)",
                "-- Note: MySQL blocks DELETE FROM t WHERE id NOT IN (SELECT MIN(id) FROM t)!\n-- Use a DELETE self-join: DELETE c1 FROM customers c1 JOIN customers c2 ...\n",
                "DELETE c1\nFROM customers c1\nJOIN customers c2\n  ON c1.email = c2.email\n AND c1.id > c2.id;",
                "Use `DELETE c1 FROM customers c1 JOIN customers c2 ON c1.email = c2.email AND c1.id > c2.id;`.",
                "MySQL throws `You can't specify target table for update in FROM clause` if you run `DELETE FROM customers WHERE id NOT IN (SELECT MIN(id) FROM customers ...)` directly! A `DELETE` self-join avoids that error completely."
            ),
            new MysqlQueryChallengeDto(
                10L, "running-total-daily-revenue",
                "Cumulative Running Total of Completed Revenue",
                "Window Functions", "Intermediate",
                "Most Asked • Fintech & Analytics", "QUERY", true,
                "Compute the daily completed revenue and a **cumulative running total** of revenue across dates (include only orders where `status = 'COMPLETED'`).\n\nReturn: `order_date`, `daily_revenue`, `running_total`, ordered by `order_date ASC`.",
                List.of("orders"),
                "3 columns (`order_date`, `daily_revenue`, `running_total`), ordered by `order_date`",
                "WITH daily AS (\n  SELECT order_date, SUM(amount) AS daily_revenue\n  FROM orders\n  WHERE status = 'COMPLETED'\n  GROUP BY order_date\n)\nSELECT order_date,\n       daily_revenue,\n       -- Add SUM() OVER (...) AS running_total\nFROM daily\nORDER BY order_date;",
                "WITH daily AS (\n  SELECT order_date, SUM(amount) AS daily_revenue\n  FROM orders\n  WHERE status = 'COMPLETED'\n  GROUP BY order_date\n)\nSELECT order_date,\n       daily_revenue,\n       SUM(daily_revenue) OVER (ORDER BY order_date) AS running_total\nFROM daily\nORDER BY order_date;",
                "First aggregate daily revenue per `order_date` in a CTE, then compute `SUM(daily_revenue) OVER (ORDER BY order_date)`.",
                "Adding `ORDER BY` inside `SUM(...) OVER (ORDER BY order_date)` switches the default window frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, turning `SUM` into a cumulative running total."
            ),
            new MysqlQueryChallengeDto(
                11L, "day-over-day-revenue-lag",
                "Previous Day Revenue & Day-over-Day Diff (LAG)",
                "Window Functions", "Advanced",
                "Most Asked • Product & E-Commerce", "QUERY", true,
                "For each date with `'COMPLETED'` orders, return `order_date`, `daily_revenue`, `prev_day_revenue` (previous active completed day's revenue via `LAG()`), and `revenue_diff` (`daily_revenue - prev_day_revenue`).\n\nOrder by `order_date ASC`.",
                List.of("orders"),
                "4 columns (`order_date`, `daily_revenue`, `prev_day_revenue`, `revenue_diff`), ordered by `order_date`",
                "WITH daily AS (\n  SELECT order_date, SUM(amount) AS daily_revenue\n  FROM orders\n  WHERE status = 'COMPLETED'\n  GROUP BY order_date\n)\nSELECT order_date,\n       daily_revenue,\n       -- Add prev_day_revenue & revenue_diff using LAG()\nFROM daily\nORDER BY order_date;",
                "WITH daily AS (\n  SELECT order_date, SUM(amount) AS daily_revenue\n  FROM orders\n  WHERE status = 'COMPLETED'\n  GROUP BY order_date\n)\nSELECT order_date,\n       daily_revenue,\n       LAG(daily_revenue) OVER (ORDER BY order_date) AS prev_day_revenue,\n       daily_revenue - LAG(daily_revenue) OVER (ORDER BY order_date) AS revenue_diff\nFROM daily\nORDER BY order_date;",
                "Use `LAG(daily_revenue) OVER (ORDER BY order_date)` cleanly without self-joins.",
                "`LAG()` accesses the prior row in window order (`NULL` for the first row) in a single sorted pass—much faster and cleaner than self-joining date offsets."
            ),
            new MysqlQueryChallengeDto(
                12L, "consecutive-three-day-login-streak",
                "Users With 3+ Consecutive Login Days (Streak)",
                "Gaps & Islands (Tricky)", "Tricky",
                "Top Tricky SQL Interview Classic", "QUERY", true,
                "From `login_logs`, find every `user_name` who logged in for **at least 3 consecutive calendar days**.\n\n⚠️ **Watch Out:** User `kabir` logged in **twice** on `2026-11-02`! Deduplicate `(user_name, login_date)` first before computing streaks.\n\nReturn column: `user_name`, ordered by `user_name ASC`.",
                List.of("login_logs"),
                "1 column (`user_name`), ordered alphabetically (`aarav`, `kabir`)",
                "WITH distinct_logins AS (\n  SELECT DISTINCT user_name, login_date\n  FROM login_logs\n)\n-- Hint: DATE_SUB(login_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_name ORDER BY login_date) DAY) stays constant for consecutive days!\n",
                "WITH distinct_logins AS (\n  SELECT DISTINCT user_name, login_date\n  FROM login_logs\n),\ngrouped AS (\n  SELECT user_name,\n         login_date,\n         DATE_SUB(login_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_name ORDER BY login_date) DAY) AS grp\n  FROM distinct_logins\n)\nSELECT DISTINCT user_name\nFROM grouped\nGROUP BY user_name, grp\nHAVING COUNT(*) >= 3\nORDER BY user_name;",
                "Subtract `ROW_NUMBER()` days from `login_date`: consecutive dates map to the exact same anchor date `grp` (Gaps & Islands trick!).",
                "This classic Gaps & Islands technique handles arbitrary streak lengths (`>= 3`, `>= 7`, `>= 30`) cleanly after deduplicating same-day multiple logins via `SELECT DISTINCT user_name, login_date`."
            ),
            new MysqlQueryChallengeDto(
                13L, "conditional-pivot-order-statuses",
                "Conditional Pivot: Order Counts by Status Per Customer",
                "Conditional Aggregation", "Intermediate",
                "Most Asked • Reporting Dashboards", "QUERY", true,
                "Produce a summary report for **every customer** showing how many orders they have in each status side-by-side: `completed_cnt`, `pending_cnt`, and `cancelled_cnt`.\n\nReturn columns: `id`, `full_name`, `completed_cnt`, `pending_cnt`, `cancelled_cnt`, ordered by `id ASC`.",
                List.of("customers", "orders"),
                "5 columns (`id`, `full_name`, `completed_cnt`, `pending_cnt`, `cancelled_cnt`), 8 rows",
                "SELECT c.id, c.full_name,\n       -- SUM(CASE WHEN o.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_cnt\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.full_name\nORDER BY c.id;",
                "SELECT c.id, c.full_name,\n       SUM(CASE WHEN o.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_cnt,\n       SUM(CASE WHEN o.status = 'PENDING' THEN 1 ELSE 0 END) AS pending_cnt,\n       SUM(CASE WHEN o.status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_cnt\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.full_name\nORDER BY c.id;",
                "Pair `LEFT JOIN orders` (so 0-order customers still show `0, 0, 0`) with `SUM(CASE WHEN o.status = '...' THEN 1 ELSE 0 END)`.",
                "Because MySQL lacks Oracle/SQL Server's `PIVOT` keyword, `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` is the canonical single-pass pivot pattern."
            ),
            new MysqlQueryChallengeDto(
                14L, "top-2-customers-per-city",
                "Top 2 Highest-Spending Customers Per City",
                "CTEs & Ranking", "Advanced",
                "Multi-Table Aggregation + Ranking", "QUERY", true,
                "For each city, find the **top 2 highest-spending customers** counting only `'COMPLETED'` orders (include customers with `0.00` completed spend cleanly!).\n\nReturn: `city`, `full_name`, `total_spent`, ordered by `city ASC, total_spent DESC, full_name ASC`.",
                List.of("customers", "orders"),
                "3 columns (`city`, `full_name`, `total_spent`), ranked per city (`rnk <= 2`)",
                "WITH spend AS (\n  SELECT c.city, c.full_name,\n         COALESCE(SUM(o.amount), 0) AS total_spent\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'COMPLETED'\n  GROUP BY c.city, c.id, c.full_name\n)\n-- Rank with DENSE_RANK() OVER (PARTITION BY city ORDER BY total_spent DESC) and take rnk <= 2\n",
                "WITH spend AS (\n  SELECT c.city, c.full_name,\n         COALESCE(SUM(o.amount), 0) AS total_spent\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'COMPLETED'\n  GROUP BY c.city, c.id, c.full_name\n),\nranked AS (\n  SELECT city, full_name, total_spent,\n         DENSE_RANK() OVER (PARTITION BY city ORDER BY total_spent DESC) AS rnk\n  FROM spend\n)\nSELECT city, full_name, total_spent\nFROM ranked\nWHERE rnk <= 2\nORDER BY city, total_spent DESC, full_name;",
                "Chain two CTEs cleanly: `spend` (`LEFT JOIN ... ON status='COMPLETED'` + `COALESCE(SUM(o.amount), 0)`) then `ranked` (`DENSE_RANK() OVER (PARTITION BY city ORDER BY total_spent DESC)`).",
                "Combines 4 major interview patterns in one query: `LEFT JOIN` filter placement inside `ON`, `COALESCE` NULL handling, multi-CTE pipeline, and `DENSE_RANK()` Top-N per group."
            ),
            new MysqlQueryChallengeDto(
                15L, "null-three-valued-logic-referee",
                "Customers NOT Referred By ID = 2 (NULL 3VL Trap)",
                "Three-Valued Logic", "Tricky",
                "LeetCode #584 • Classic NULL Bug", "QUERY", true,
                "Write a query to return all customers whose `referred_by` is **NOT `2`**.\n\n⚠️ **Classic Trap:** Writing `WHERE referred_by <> 2` silently drops Rahul, Isha, and Tara because `referred_by` is `NULL`!\n\nReturn: `id`, `full_name`, `referred_by`, ordered by `id ASC`.",
                List.of("customers"),
                "6 rows (`id`, `full_name`, `referred_by`), including NULL referees",
                "SELECT id, full_name, referred_by\nFROM customers\n-- Guard NULLs cleanly!\nORDER BY id;",
                "SELECT id, full_name, referred_by\nFROM customers\nWHERE referred_by IS NULL OR referred_by <> 2\nORDER BY id;",
                "Use `WHERE referred_by IS NULL OR referred_by <> 2` (or MySQL's null-safe spaceship operator: `WHERE NOT (referred_by <=> 2)`).",
                "In SQL 3-valued logic, `NULL <> 2` evaluates to `UNKNOWN`, which `WHERE` treats as falsy. Always explicitly account for `NULL` in inequality predicates."
            ),
            new MysqlQueryChallengeDto(
                16L, "swap-gender-single-update",
                "Swap Employee Gender ('M' <-> 'F') in Single UPDATE",
                "CTEs & DML Deduplication", "Intermediate",
                "LeetCode #627 • Atomic Single UPDATE", "DML", true,
                "Swap all `'M'` and `'F'` values in `employees.gender` using a **single atomic `UPDATE` statement** with no intermediate temporary table.\n\n⚡ *Safe Execution:* Evaluated inside a rollback transaction against `employees`.",
                List.of("employees"),
                "`employees` rows with every `'M'` flipped to `'F'` and `'F'` flipped to `'M'`",
                "UPDATE employees\nSET gender = CASE\n  -- Flip M <-> F atomically\nEND;",
                "UPDATE employees\nSET gender = CASE\n  WHEN gender = 'M' THEN 'F'\n  ELSE 'M'\nEND;",
                "Use `SET gender = CASE WHEN gender = 'M' THEN 'F' ELSE 'M' END`—row expressions evaluate using the original column values before writing.",
                "Running two separate `UPDATE`s (`M -> F` then `F -> M`) turns everyone into `M`! A single `UPDATE ... CASE WHEN` updates every row cleanly in one atomic pass."
            )
        );
    }
}
