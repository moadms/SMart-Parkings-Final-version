package com.smartparking.backend.jms;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jms.core.JmsTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailMessageProducer {

    private final JmsTemplate jmsTemplate;
    public static final String EMAIL_QUEUE = "email.queue";

    public void envoyerEmail(String to, String subject, String body) {
        log.info("Création d'un message JMS pour envoi d'email à {}", to);
        EmailMessage message = new EmailMessage(to, subject, body);
        
        // Envoi asynchrone dans la file d'attente ActiveMQ
        jmsTemplate.convertAndSend(EMAIL_QUEUE, message);
        log.info("Message JMS publié avec succès dans la file {}", EMAIL_QUEUE);
    }
}
