package com.smartparking.backend.controller;

import com.smartparking.backend.dto.response.NotificationResponse;
import com.smartparking.backend.service.impl.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    public ResponseEntity<NotificationResponse> envoyer(
            @RequestParam Long expediteurId,
            @RequestParam Long destinataireId,
            @RequestParam String message,
            @RequestParam String objet,
            @RequestParam String type) {

        NotificationResponse response = notificationService.envoyer(expediteurId, destinataireId,
                message, objet, type);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<NotificationResponse>> getByUtilisateur(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.listerParUtilisateur(userId));
    }

    @GetMapping("/utilisateur/{userId}/nonlues")
    public ResponseEntity<List<NotificationResponse>> getNonLues(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.nonLues(userId));
    }

    @PutMapping("/{id}/lire")
    public ResponseEntity<NotificationResponse> marquerLue(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.marquerLue(id));
    }

    @GetMapping("/utilisateur/{userId}/count-nonlues")
    public ResponseEntity<Long> countNonLues(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.compterNonLues(userId));
    }
}
