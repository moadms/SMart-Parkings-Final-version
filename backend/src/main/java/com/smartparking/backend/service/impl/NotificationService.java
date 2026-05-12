package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.response.NotificationResponse;
import com.smartparking.backend.entities.Notification;
import com.smartparking.backend.entities.Utilisateur;
import com.smartparking.backend.repository.NotificationRepository;
import com.smartparking.backend.repository.UtilisateurRepository;
import com.smartparking.backend.service.interfaces.INotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService implements INotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    // ─── Envoyer ──────────────────────────────────────────
    @Override
    public NotificationResponse envoyer(Long expediteurId, Long destinataireId,
                                        String message, String objet, String type) {
        Utilisateur destinataire = utilisateurRepository.findById(destinataireId)
                .orElseThrow(() -> new RuntimeException("Destinataire non trouvé"));

        Utilisateur expediteur = utilisateurRepository.findById(expediteurId)
                .orElseThrow(() -> new RuntimeException("Expéditeur non trouvé"));

        Notification notification = new Notification();
        notification.setMessage(message);
        notification.setObjet(objet);
        notification.setType(type);
        notification.setDateEnvoi(LocalDateTime.now());
        notification.setLue(false);
        notification.setDestinataire(destinataire);
        notification.setExpediteur(expediteur);

        return toResponse(notificationRepository.save(notification));
    }

    // ─── Lister par utilisateur ───────────────────────────
    @Override
    public List<NotificationResponse> listerParUtilisateur(Long userId) {
        return notificationRepository.findByDestinataireId(userId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Non lues ─────────────────────────────────────────
    @Override
    public List<NotificationResponse> nonLues(Long userId) {
        return notificationRepository.findNonLues(userId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Marquer comme lue ────────────────────────────────
    @Override
    public NotificationResponse marquerLue(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification non trouvée"));
        notification.setLue(true);
        return toResponse(notificationRepository.save(notification));
    }

    // ─── Compter non lues ─────────────────────────────────
    @Override
    public long compterNonLues(Long userId) {
        return notificationRepository.countNonLues(userId);
    }

    // ─── Mapper ───────────────────────────────────────────
    private NotificationResponse toResponse(Notification n) {
        NotificationResponse response = new NotificationResponse();
        response.setId(n.getId());
        response.setMessage(n.getMessage());
        response.setObjet(n.getObjet());
        response.setDateEnvoi(n.getDateEnvoi());
        response.setType(n.getType());
        response.setLue(n.getLue());
        if (n.getDestinataire() != null) {
            response.setDestinataireId(n.getDestinataire().getId());
        }
        return response;
    }
}