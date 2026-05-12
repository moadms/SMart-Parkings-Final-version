package com.smartparking.backend.jms;

import com.smartparking.backend.service.impl.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jms.annotation.JmsListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailMessageConsumer {

    private final EmailService emailService;

    @JmsListener(destination = EmailMessageProducer.EMAIL_QUEUE)
    public void recevoirMessage(EmailMessage message) {
        log.info("Message JMS reçu depuis {}. Début de l'envoi de l'email...", EmailMessageProducer.EMAIL_QUEUE);
        try {
            // L'envoi se fait ici en arrière-plan, sans bloquer l'utilisateur
            emailService.sendSimpleEmail(message.getTo(), message.getSubject(), message.getBody());
            log.info("Email envoyé avec succès via ActiveMQ !");
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi de l'email via ActiveMQ : {}", e.getMessage());
        }
    }
}
