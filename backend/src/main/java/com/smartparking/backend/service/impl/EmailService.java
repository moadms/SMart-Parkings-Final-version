package com.smartparking.backend.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendSimpleEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email via JMS : " + e.getMessage());
        }
    }

    @Async
    public void envoyerIdentifiants(String emailDestinataire, String motDePasse) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emailDestinataire);
        message.setSubject("Bienvenue sur Smart Parking System - Vos Identifiants");
        
        String texte = "Bonjour,\n\n" +
                "Votre compte administrateur de parking a été créé avec succès par le Super Administrateur.\n\n" +
                "Voici vos identifiants de connexion :\n" +
                "Email : " + emailDestinataire + "\n" +
                "Mot de passe : " + motDePasse + "\n\n" +
                "Nous vous recommandons de vous connecter dès que possible.\n\n" +
                "Cordialement,\n" +
                "L'équipe Smart Parking System";
                
        message.setText(texte);
        
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email : " + e.getMessage());
            // On loggue l'erreur mais on ne bloque pas l'exécution
        }
    }
}
