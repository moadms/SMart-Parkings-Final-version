// controller/PlanController.java
package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.PlanRequest;
import com.smartparking.backend.dto.response.PlanResponse;
import com.smartparking.backend.service.interfaces.IPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class PlanController {

    private final IPlanService planService;

    @PostMapping
    public ResponseEntity<PlanResponse> create(@RequestBody PlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(planService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlanResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(planService.getById(id));
    }

    @GetMapping("/parking/{parkingId}")
    public ResponseEntity<PlanResponse> getByParkingId(@PathVariable Long parkingId) {
        return ResponseEntity.ok(planService.getByParkingId(parkingId));
    }

    @GetMapping
    public ResponseEntity<List<PlanResponse>> getAll() {
        return ResponseEntity.ok(planService.getAll());
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlanResponse> update(@PathVariable Long id,
                                               @RequestBody PlanRequest request) {
        return ResponseEntity.ok(planService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        planService.delete(id);
        return ResponseEntity.noContent().build();
    }
}