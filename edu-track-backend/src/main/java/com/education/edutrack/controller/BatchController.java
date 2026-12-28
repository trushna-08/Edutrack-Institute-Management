package com.education.edutrack.controller;

import com.education.edutrack.entity.BatchEntity;
import com.education.edutrack.repository.BatchRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/batches")
public class BatchController {

    private final BatchRepository batchRepository;

    public BatchController(BatchRepository batchRepository) {
        this.batchRepository = batchRepository;
    }

    @GetMapping
    public List<BatchEntity> getAllBatches() {
        return batchRepository.findAll();
    }

    @PostMapping
    public BatchEntity createBatch(@RequestBody BatchEntity batch) {
        // Ensure creation always inserts a new document rather than overwriting an existing id.
        batch.setId(null);
        if (batch.getTotalStudents() == null) {
            batch.setTotalStudents(0);
        }
        return batchRepository.save(batch);
    }

    @GetMapping("/test")
    public String test() {
        return "Batch controller working!";
    }
}
