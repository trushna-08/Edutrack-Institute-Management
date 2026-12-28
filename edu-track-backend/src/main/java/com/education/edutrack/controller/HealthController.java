package com.education.edutrack.controller;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    private final MongoTemplate mongoTemplate;

    public HealthController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        try {
            Document result = mongoTemplate.executeCommand(new Document("ping", 1));
            Object ok = result != null ? result.get("ok") : null;
            boolean healthy = ok instanceof Number && ((Number) ok).doubleValue() == 1.0;
            if (healthy) {
                return ResponseEntity.ok(Map.of(
                        "status", "UP",
                        "database", "UP"
                ));
            }
        } catch (Exception ex) {
            // Do not expose internal database errors or credentials on a public endpoint.
        }
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "status", "DOWN",
                        "database", "DOWN"
                ));
    }
}
