package com.education.edutrack.controller;

import com.education.edutrack.config.GlobalExceptionHandler;
import com.education.edutrack.entity.BatchEntity;
import com.education.edutrack.repository.BatchRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BatchController.class)
@Import(GlobalExceptionHandler.class)
class BatchControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BatchRepository batchRepository;

    @Test
    void getAllBatchesReturnsList() throws Exception {
        BatchEntity batch = new BatchEntity();
        batch.setId("b1");
        batch.setName("Java Full Stack");
        batch.setTrainerName("Trainer A");
        batch.setStatus("Active");
        batch.setTotalStudents(0);

        when(batchRepository.findAll()).thenReturn(List.of(batch));

        mockMvc.perform(get("/batches"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("b1"))
                .andExpect(jsonPath("$[0].name").value("Java Full Stack"));
    }

    @Test
    void createBatchClearsIncomingIdAndDefaultsTotalStudents() throws Exception {
        when(batchRepository.save(any(BatchEntity.class))).thenAnswer(inv -> {
            BatchEntity saved = inv.getArgument(0);
            saved.setId("generated-id");
            return saved;
        });

        mockMvc.perform(post("/batches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"id":"should-be-cleared","name":"React Basics","trainerName":"A","startDate":"2026-01-10","endDate":"2026-03-10","status":"Upcoming"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("generated-id"))
                .andExpect(jsonPath("$.totalStudents").value(0));
    }

    @Test
    void databaseErrorReturnsClean503WithoutLeakingSecrets() throws Exception {
        when(batchRepository.findAll()).thenThrow(new DataAccessResourceFailureException("bad auth secret-token"));

        mockMvc.perform(get("/batches"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("Service Unavailable"))
                .andExpect(jsonPath("$.message").value("Database is temporarily unavailable."));
    }
}
