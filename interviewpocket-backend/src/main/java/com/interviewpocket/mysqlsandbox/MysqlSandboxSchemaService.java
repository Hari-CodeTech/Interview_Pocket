package com.interviewpocket.mysqlsandbox;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.sql.*;
import java.util.*;

@Service
public class MysqlSandboxSchemaService {

    private static final Logger log = LoggerFactory.getLogger(MysqlSandboxSchemaService.class);

    @Value("${interviewpocket.sandbox.db-name:interviewpocket_sandbox}")
    private String sandboxDb = "interviewpocket_sandbox";

    @Value("${spring.datasource.url}")
    private String mainDatasourceUrl;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    private volatile boolean initialized = false;

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        try {
            ensureInitialized();
        } catch (Exception e) {
            log.warn("MySQL Query Box sandbox initialization deferred: {}", e.getMessage());
        }
    }

    public synchronized void ensureInitialized() throws SQLException {
        if (initialized) return;
        resetSandbox();
        initialized = true;
    }

    public synchronized void resetSandbox() throws SQLException {
        String serverUrl = buildServerRootUrl();
        try (Connection rootConn = DriverManager.getConnection(serverUrl, username, password);
             Statement st = rootConn.createStatement()) {
            st.execute("CREATE DATABASE IF NOT EXISTS " + sandboxDb + " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        } catch (SQLException ex) {
            log.warn("Could not auto-create sandbox database '{}' (may already exist on restricted host): {}", sandboxDb, ex.getMessage());
        }

        try (Connection sbConn = openSandboxConnection();
             Statement st = sbConn.createStatement()) {
            st.execute("DROP TABLE IF EXISTS orders");
            st.execute("DROP TABLE IF EXISTS customers");
            st.execute("DROP TABLE IF EXISTS employees");
            st.execute("DROP TABLE IF EXISTS departments");
            st.execute("DROP TABLE IF EXISTS login_logs");

            st.execute("""
                CREATE TABLE departments (
                    id INT PRIMARY KEY,
                    dept_name VARCHAR(50) NOT NULL,
                    location VARCHAR(50) NOT NULL
                ) ENGINE=InnoDB
                """);

            st.execute("""
                CREATE TABLE employees (
                    id INT PRIMARY KEY,
                    name VARCHAR(60) NOT NULL,
                    gender CHAR(1) NOT NULL,
                    salary INT NOT NULL,
                    dept_id INT,
                    manager_id INT,
                    hire_date DATE NOT NULL,
                    INDEX idx_emp_dept_sal (dept_id, salary),
                    INDEX idx_emp_mgr (manager_id)
                ) ENGINE=InnoDB
                """);

            st.execute("""
                CREATE TABLE customers (
                    id INT PRIMARY KEY,
                    full_name VARCHAR(60) NOT NULL,
                    email VARCHAR(100) NOT NULL,
                    city VARCHAR(50) NOT NULL,
                    referred_by INT,
                    INDEX idx_cust_city (city),
                    INDEX idx_cust_email (email)
                ) ENGINE=InnoDB
                """);

            st.execute("""
                CREATE TABLE orders (
                    id INT PRIMARY KEY,
                    customer_id INT NOT NULL,
                    order_date DATE NOT NULL,
                    amount DECIMAL(10,2) NOT NULL,
                    status VARCHAR(20) NOT NULL,
                    INDEX idx_ord_cust_status (customer_id, status),
                    INDEX idx_ord_date (order_date)
                ) ENGINE=InnoDB
                """);

            st.execute("""
                CREATE TABLE login_logs (
                    id INT PRIMARY KEY,
                    user_name VARCHAR(50) NOT NULL,
                    login_date DATE NOT NULL,
                    INDEX idx_login_user_date (user_name, login_date)
                ) ENGINE=InnoDB
                """);

            st.execute("""
                INSERT INTO departments (id, dept_name, location) VALUES
                (1, 'Engineering', 'Bengaluru'),
                (2, 'Product', 'Hyderabad'),
                (3, 'Analytics', 'Pune'),
                (4, 'Security', 'Mumbai')
                """);

            st.execute("""
                INSERT INTO employees (id, name, gender, salary, dept_id, manager_id, hire_date) VALUES
                (1, 'Aarav', 'M', 140000, 1, NULL, '2022-01-10'),
                (2, 'Diya', 'F', 155000, 1, 1, '2022-03-15'),
                (3, 'Rohan', 'M', 155000, 1, 1, '2023-02-01'),
                (4, 'Meera', 'F', 110000, 1, 2, '2023-06-20'),
                (5, 'Kabir', 'M', 125000, 2, 1, '2022-08-05'),
                (6, 'Ananya', 'F', 125000, 2, 5, '2023-04-12'),
                (7, 'Vikram', 'M', 95000, 2, 5, '2024-01-09'),
                (8, 'Sneha', 'F', 70000, 3, 1, '2023-09-01'),
                (9, 'Arjun', 'M', 68000, 3, 8, '2024-03-18')
                """);

            st.execute("""
                INSERT INTO customers (id, full_name, email, city, referred_by) VALUES
                (1, 'Rahul Sharma', 'rahul@shop.in', 'Bengaluru', NULL),
                (2, 'Priya Nair', 'priya@shop.in', 'Bengaluru', 1),
                (3, 'Karan Patel', 'rahul@shop.in', 'Mumbai', 2),
                (4, 'Isha Verma', 'isha@shop.in', 'Bengaluru', NULL),
                (5, 'Devika Rao', 'devika@shop.in', 'Mumbai', 1),
                (6, 'Siddharth Roy', 'priya@shop.in', 'Mumbai', 3),
                (7, 'Nikhil Joshi', 'nikhil@shop.in', 'Delhi', 2),
                (8, 'Tara Menon', 'tara@shop.in', 'Delhi', NULL)
                """);

            st.execute("""
                INSERT INTO orders (id, customer_id, order_date, amount, status) VALUES
                (101, 1, '2026-11-01', 1200.00, 'COMPLETED'),
                (102, 2, '2026-11-01', 800.00, 'COMPLETED'),
                (103, 1, '2026-11-02', 1500.00, 'COMPLETED'),
                (104, 3, '2026-11-02', 600.00, 'PENDING'),
                (105, 5, '2026-11-03', 2400.00, 'COMPLETED'),
                (106, 2, '2026-11-03', 950.00, 'CANCELLED'),
                (107, 7, '2026-11-04', 1800.00, 'COMPLETED'),
                (108, 8, '2026-11-04', 500.00, 'CANCELLED'),
                (109, 5, '2026-11-05', 1100.00, 'PENDING'),
                (110, 3, '2026-11-05', 2100.00, 'COMPLETED'),
                (111, 7, '2026-11-05', 700.00, 'COMPLETED')
                """);

            st.execute("""
                INSERT INTO login_logs (id, user_name, login_date) VALUES
                (1, 'aarav', '2026-11-01'),
                (2, 'aarav', '2026-11-02'),
                (3, 'aarav', '2026-11-03'),
                (4, 'aarav', '2026-11-06'),
                (5, 'diya', '2026-11-01'),
                (6, 'diya', '2026-11-03'),
                (7, 'diya', '2026-11-04'),
                (8, 'kabir', '2026-11-02'),
                (9, 'kabir', '2026-11-02'),
                (10, 'kabir', '2026-11-03'),
                (11, 'kabir', '2026-11-04'),
                (12, 'kabir', '2026-11-05')
                """);

            initialized = true;
            log.info("MySQL Query Box sandbox '{}' seeded cleanly (5 tables).", sandboxDb);
        }
    }

    public Connection openSandboxConnection() throws SQLException {
        return DriverManager.getConnection(buildSandboxUrl(), username, password);
    }

    public List<Map<String, Object>> getSchemaPreview() throws SQLException {
        ensureInitialized();
        List<String> tableNames = List.of("employees", "departments", "customers", "orders", "login_logs");
        List<Map<String, Object>> tables = new ArrayList<>();
        try (Connection conn = openSandboxConnection()) {
            conn.setReadOnly(true);
            for (String table : tableNames) {
                Map<String, Object> info = new LinkedHashMap<>();
                info.put("tableName", table);

                List<Map<String, String>> cols = new ArrayList<>();
                try (Statement st = conn.createStatement();
                     ResultSet rs = st.executeQuery("DESCRIBE " + table)) {
                    while (rs.next()) {
                        Map<String, String> c = new LinkedHashMap<>();
                        c.put("field", rs.getString("Field"));
                        c.put("type", rs.getString("Type"));
                        c.put("key", rs.getString("Key"));
                        cols.add(c);
                    }
                }
                info.put("columns", cols);

                List<String> sampleCols = new ArrayList<>();
                List<List<String>> sampleRows = new ArrayList<>();
                try (Statement st = conn.createStatement();
                     ResultSet rs = st.executeQuery("SELECT * FROM " + table + " LIMIT 20")) {
                    ResultSetMetaData md = rs.getMetaData();
                    int n = md.getColumnCount();
                    for (int i = 1; i <= n; i++) {
                        sampleCols.add(md.getColumnLabel(i));
                    }
                    while (rs.next()) {
                        List<String> row = new ArrayList<>();
                        for (int i = 1; i <= n; i++) {
                            Object val = rs.getObject(i);
                            row.add(val == null ? "NULL" : String.valueOf(val));
                        }
                        sampleRows.add(row);
                    }
                }
                info.put("sampleColumns", sampleCols);
                info.put("sampleRows", sampleRows);
                tables.add(info);
            }
        }
        return tables;
    }

    private String buildServerRootUrl() {
        String hostPort = extractHostPort();
        String query = extractQueryString();
        return "jdbc:mysql://" + hostPort + "/" + (query.isEmpty() ? "?serverTimezone=UTC&characterEncoding=UTF-8" : "?" + query);
    }

    private String buildSandboxUrl() {
        String hostPort = extractHostPort();
        String query = extractQueryString();
        String base = "jdbc:mysql://" + hostPort + "/" + sandboxDb;
        if (query.isEmpty()) {
            return base + "?serverTimezone=UTC&characterEncoding=UTF-8&allowMultiQueries=false";
        }
        if (query.contains("allowMultiQueries=")) {
            return base + "?" + query.replaceAll("allowMultiQueries=(true|false)", "allowMultiQueries=false");
        }
        return base + "?" + query + "&allowMultiQueries=false";
    }

    private String extractHostPort() {
        String withoutPrefix = mainDatasourceUrl.replaceFirst("^jdbc:mysql://", "");
        int slashIdx = withoutPrefix.indexOf('/');
        return slashIdx >= 0 ? withoutPrefix.substring(0, slashIdx) : withoutPrefix;
    }

    private String extractQueryString() {
        int qIdx = mainDatasourceUrl.indexOf('?');
        return qIdx >= 0 && qIdx + 1 < mainDatasourceUrl.length() ? mainDatasourceUrl.substring(qIdx + 1) : "";
    }
}
