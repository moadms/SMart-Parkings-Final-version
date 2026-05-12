// controller/ImageController.java
package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.ImageRequest;
import com.smartparking.backend.dto.response.ImageResponse;
import com.smartparking.backend.service.interfaces.IImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
public class ImageController {

    private final IImageService imageService;

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageResponse> create(@ModelAttribute ImageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(imageService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ImageResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(imageService.getById(id));
    }

    @GetMapping("/parking/{parkingId}")
    public ResponseEntity<List<ImageResponse>> getByParkingId(@PathVariable Long parkingId) {
        return ResponseEntity.ok(imageService.getByParkingId(parkingId));
    }

    @PutMapping(value = "/{id}", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageResponse> update(@PathVariable Long id,
                                                @ModelAttribute ImageRequest request) {
        return ResponseEntity.ok(imageService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        imageService.delete(id);
        return ResponseEntity.noContent().build();
    }
}