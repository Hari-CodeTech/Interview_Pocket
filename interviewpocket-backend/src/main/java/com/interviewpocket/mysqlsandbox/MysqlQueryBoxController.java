package com.interviewpocket.mysqlsandbox;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mysql-sandbox")
@CrossOrigin(origins = "*", maxAge = 3600)
public class MysqlQueryBoxController {

    private final MysqlQueryBoxService queryBoxService;
    private final MysqlSandboxSchemaService schemaService;

    public MysqlQueryBoxController(MysqlQueryBoxService queryBoxService,
                                   MysqlSandboxSchemaService schemaService) {
        this.queryBoxService = queryBoxService;
        this.schemaService = schemaService;
    }

    @GetMapping("/challenges")
    public ResponseEntity<List<MysqlQueryChallengeDto>> getChallenges() {
        return ResponseEntity.ok(queryBoxService.getAllChallenges());
    }

    @GetMapping("/schema")
    public ResponseEntity<?> getSchema() {
        try {
            return ResponseEntity.ok(schemaService.getSchemaPreview());
        } catch (SQLException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Unable to inspect sandbox schema: " + e.getMessage()));
        }
    }

    @PostMapping("/execute")
    public ResponseEntity<MysqlExecuteResponse> executeSql(@RequestBody MysqlExecuteRequest request) {
        return ResponseEntity.ok(queryBoxService.execute(request));
    }

    @PostMapping("/reset")
    public ResponseEntity<?> resetSandbox() {
        try {
            schemaService.resetSandbox();
            return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "MySQL practice sandbox reset to initial seed state."));
        } catch (SQLException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("status", "ERROR", "message", e.getMessage()));
        }
    }
}
