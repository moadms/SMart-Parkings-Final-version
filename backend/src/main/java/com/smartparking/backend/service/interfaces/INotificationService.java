package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.response.NotificationResponse;
import java.util.List;

public interface INotificationService {

    /**
     * Envoyer une notification
     */
    NotificationResponse envoyer(Long expediteurId, Long destinataireId,
                                 String message, String objet, String type);

    /**
     * Lister les notifications d'un utilisateur
     */
    List<NotificationResponse> listerParUtilisateur(Long userId);

    /**
     * Lister les notifications non lues d'un utilisateur
     */
    List<NotificationResponse> nonLues(Long userId);

    /**
     * Marquer une notification comme lue
     */
    NotificationResponse marquerLue(Long id);

    /**
     * Compter les notifications non lues
     */
    long compterNonLues(Long userId);
}