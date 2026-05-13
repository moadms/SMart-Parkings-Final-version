package com.smartparking.backend.service.impl;



import com.smartparking.backend.repository.*;

import com.smartparking.backend.service.interfaces.ISuperAdminService;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.stereotype.Service;



import java.util.ArrayList;

import java.util.HashMap;

import java.util.List;

import java.util.Map;



import org.springframework.transaction.annotation.Transactional;



@Service

public class SuperAdminService implements ISuperAdminService {



    @Autowired

    private SuperAdministrateurRepository superAdminRepository;



    @Autowired

    private AdminParkingRepository adminParkingRepository;



    @Autowired

    private ParkingRepository parkingRepository;



    @Autowired

    private UtilisateurRepository utilisateurRepository;



    @Autowired

    private ReservationRepository reservationRepository;



    @Autowired

    private PaiementRepository paiementRepository;



    @Override

    @Transactional

    public void supprimerAdministrateur(Long id) {

        if (!superAdminRepository.existsById(id)) {

            throw new RuntimeException("Super Administrateur non trouvé");

        }

        superAdminRepository.deleteById(id);

    }



    @Override

    @Transactional

    public void supprimerAdminParking(Long id) {

        if (!adminParkingRepository.existsById(id)) {

            throw new RuntimeException("Admin Parking non trouvé");

        }

        adminParkingRepository.deleteById(id);

    }



    @Override

    public String genererRapport() {

        long nbParkings = parkingRepository.count();

        long nbReservations = reservationRepository.count();

        long nbUtilisateurs = utilisateurRepository.count();



        return String.format("Rapport Global du Système Smart Parking:\n" +

                "- Nombre total d'utilisateurs inscrits: %d\n" +

                "- Nombre total de parkings gérés: %d\n" +

                "- Nombre total de réservations effectuées: %d\n" +

                "Ce rapport a été généré automatiquement par le système.",

                nbUtilisateurs, nbParkings, nbReservations);

    }



    @Override

    public List<Map<String, Object>> consulterStateGlobales() {

        List<Map<String, Object>> statsList = new ArrayList<>();



        Map<String, Object> usersStat = new HashMap<>();

        usersStat.put("metrique", "Utilisateurs Totaux");

        usersStat.put("valeur", utilisateurRepository.count());

        statsList.add(usersStat);



        Map<String, Object> parkingsStat = new HashMap<>();

        parkingsStat.put("metrique", "Parkings Actifs");

        parkingsStat.put("valeur", parkingRepository.count());

        statsList.add(parkingsStat);



        Map<String, Object> reservationsStat = new HashMap<>();

        reservationsStat.put("metrique", "Réservations");

        reservationsStat.put("valeur", reservationRepository.count());

        statsList.add(reservationsStat);



        Map<String, Object> paiementsStat = new HashMap<>();

        paiementsStat.put("metrique", "Paiements Enregistrés");

        paiementsStat.put("valeur", paiementRepository.count());

        statsList.add(paiementsStat);



        return statsList;

    }



    @Autowired

    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;



    @Autowired

    private com.smartparking.backend.jms.EmailMessageProducer emailMessageProducer;



    @Override

    @Transactional

    public com.smartparking.backend.dto.response.UtilisateurResponse creerAdminParking(

            com.smartparking.backend.dto.request.AdminParkingRequest request) {

        if (utilisateurRepository.existsByEmail(request.getEmail())) {

            throw new RuntimeException("Email déjà utilisé : " + request.getEmail());

        }



        if (utilisateurRepository.existsByCin(request.getCin())) {

            throw new RuntimeException("CIN déjà utilisé : " + request.getCin());

        }



        com.smartparking.backend.entities.AdminParking admin = new com.smartparking.backend.entities.AdminParking();

        admin.setNom(request.getNom());

        admin.setPrenom(request.getPrenom());

        admin.setEmail(request.getEmail());



        // Génération automatique du mot de passe

        String randomDigits = String.format("%04d", new java.util.Random().nextInt(10000));

        String generatedPassword = request.getPrenom() + request.getNom() + randomDigits;

        generatedPassword = generatedPassword.replaceAll("\\s+", ""); // Supprimer les espaces



        System.out.println("=========================================");

        System.out.println("NOUVEL ADMIN PARKING CRÉÉ !");

        System.out.println("Email : " + request.getEmail());

        System.out.println("Mot de passe généré : " + generatedPassword);

        System.out.println("=========================================");



        admin.setMotDePasse(passwordEncoder.encode(generatedPassword));

        admin.setCin(request.getCin());

        admin.setNumDeTelephone(request.getNumDeTelephone());

        admin.setRole("ADMIN_PARKING");

        admin.setActive(true);



        com.smartparking.backend.entities.AdminParking savedAdmin = adminParkingRepository.save(admin);



        // Envoi de l'email via ActiveMQ (JMS)

        String subject = "Bienvenue sur Smart Parking System - Vos Identifiants";

        String body = "Bonjour,\n\n" +

                "Votre compte administrateur de parking a été créé avec succès par le Super Administrateur.\n\n" +

                "Voici vos identifiants de connexion :\n" +

                "Email : " + request.getEmail() + "\n" +

                "Mot de passe : " + generatedPassword + "\n\n" +

                "Nous vous recommandons de vous connecter dès que possible.\n\n" +

                "Cordialement,\n" +

                "L'équipe Smart Parking System";



        emailMessageProducer.envoyerEmail(request.getEmail(), subject, body);



        com.smartparking.backend.dto.response.UtilisateurResponse response = new com.smartparking.backend.dto.response.UtilisateurResponse();

        response.setId(savedAdmin.getId());

        response.setNom(savedAdmin.getNom());

        response.setPrenom(savedAdmin.getPrenom());

        response.setEmail(savedAdmin.getEmail());

        response.setRole(savedAdmin.getRole());

        response.setNumDeTelephone(savedAdmin.getNumDeTelephone());

        response.setActive(savedAdmin.isActive());

        // Retourner le mot de passe généré pour que le super admin puisse le communiquer
        response.setMotDePasseGenere(generatedPassword);

        return response;

    }



    @Override

    public List<com.smartparking.backend.dto.response.UtilisateurResponse> listerAdminParkings() {

        return adminParkingRepository.findAll().stream().map(admin -> {

            com.smartparking.backend.dto.response.UtilisateurResponse response = new com.smartparking.backend.dto.response.UtilisateurResponse();

            response.setId(admin.getId());

            response.setNom(admin.getNom());

            response.setPrenom(admin.getPrenom());

            response.setEmail(admin.getEmail());

            response.setRole(admin.getRole());

            response.setNumDeTelephone(admin.getNumDeTelephone());

            response.setActive(admin.isActive());

            return response;

        }).toList();

    }



    @Override

    @Transactional

    public com.smartparking.backend.dto.response.UtilisateurResponse modifierAdminParking(Long id, com.smartparking.backend.dto.request.AdminParkingRequest request) {

        com.smartparking.backend.entities.AdminParking admin = adminParkingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin Parking non trouvé avec l'id : " + id));

        // Vérifier l'unicité de l'email si changé
        if (!admin.getEmail().equals(request.getEmail()) && utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé : " + request.getEmail());
        }

        // Vérifier l'unicité du CIN si changé
        if (!admin.getCin().equals(request.getCin()) && utilisateurRepository.existsByCin(request.getCin())) {
            throw new RuntimeException("CIN déjà utilisé : " + request.getCin());
        }

        admin.setNom(request.getNom());

        admin.setPrenom(request.getPrenom());

        admin.setEmail(request.getEmail());

        admin.setCin(request.getCin());

        admin.setNumDeTelephone(request.getNumDeTelephone());

        com.smartparking.backend.entities.AdminParking updatedAdmin = adminParkingRepository.save(admin);

        com.smartparking.backend.dto.response.UtilisateurResponse response = new com.smartparking.backend.dto.response.UtilisateurResponse();

        response.setId(updatedAdmin.getId());

        response.setNom(updatedAdmin.getNom());

        response.setPrenom(updatedAdmin.getPrenom());

        response.setEmail(updatedAdmin.getEmail());

        response.setRole(updatedAdmin.getRole());

        response.setNumDeTelephone(updatedAdmin.getNumDeTelephone());

        response.setActive(updatedAdmin.isActive());

        return response;

    }

}
