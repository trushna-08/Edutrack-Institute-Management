package com.education.edutrack.controller;

import com.education.edutrack.entity.StudentEntity;
import com.education.edutrack.repository.StudentRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping
    public List<StudentEntity> getAllStudents() {
        return studentRepository.findAll();
    }

    @GetMapping("/batch/{batchId}")
    public List<StudentEntity> getStudentsByBatch(@PathVariable String batchId) {
        return studentRepository.findByBatchId(batchId);
    }

    @PostMapping
    public StudentEntity createStudent(@RequestBody StudentEntity student) {
        // Ensure creation always inserts a new document rather than overwriting an existing id.
        student.setId(null);
        return studentRepository.save(student);
    }
}
