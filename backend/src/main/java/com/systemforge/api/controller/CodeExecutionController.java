package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.*;
import com.systemforge.api.execution.JavaCodeExecutionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/code")
public class CodeExecutionController {
    private final JavaCodeExecutionService executionService;

    public CodeExecutionController(JavaCodeExecutionService executionService) {
        this.executionService = executionService;
    }

    @PostMapping("/execute")
    public ResponseEntity<CodeExecutionResponse> execute(@Valid @RequestBody CodeExecutionRequest req) {
        CodeExecutionResponse res = executionService.execute(req.className(), req.code());
        if ("DISABLED".equals(res.status()) || "UNAVAILABLE".equals(res.status())) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(res);
        }
        return ResponseEntity.ok(res);
    }
}
