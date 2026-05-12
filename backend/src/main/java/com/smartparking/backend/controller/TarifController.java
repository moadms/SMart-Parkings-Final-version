package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.TarifRequest;
import com.smartparking.backend.dto.response.TarifResponse;
import com.smartparking.backend.service.impl.TarifService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tarifs")
@RequiredArgsConstructor
public class TarifController {

    private final TarifService tarifService;

    @PostMapping
    public ResponseEntity<TarifResponse> create(@Valid @RequestBody TarifRequest request) {
        TarifResponse response = tarifService.creer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/parking/{parkingId}")
    public ResponseEntity<List<TarifResponse>> getByParking(@PathVariable Long parkingId) {
        return ResponseEntity.ok(tarifService.listerParParking(parkingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TarifResponse> update(@PathVariable Long id,
                                                @Valid @RequestBody TarifRequest request) {
        return ResponseEntity.ok(tarifService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tarifService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}