package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.LoginRequest;
import com.smartparking.backend.dto.request.RegisterRequest;
import com.smartparking.backend.dto.response.AuthResponse;
import com.smartparking.backend.dto.response.UtilisateurResponse;
import com.smartparking.backend.entities.*;
import com.smartparking.backend.repository.*;
import com.smartparking.backend.security.JwtService;
import com.smartparking.backend.security.UserDetailsImpl;
import com.smartparking.backend.service.interfaces.IAuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService implements IAuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final ConducteurRepository conducteurRepository;
    private final AdminParkingRepository adminParkingRepository;
    private final SuperAdministrateurRepository superAdminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    // ─── Register ─────────────────────────────────────────
    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé : " + request.getEmail());
        }

        if (utilisateurRepository.existsByCin(request.getCin())) {
            throw new RuntimeException("CIN déjà utilisé : " + request.getCin());
        }

        Utilisateur utilisateur;

        switch (request.getRole().toUpperCase()) {
            case "CONDUCTEUR" -> {
                Conducteur conducteur = new Conducteur();
                conducteur.setNom(request.getNom());
                conducteur.setPrenom(request.getPrenom());
                conducteur.setEmail(request.getEmail());
                conducteur.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
                conducteur.setCin(request.getCin());
                conducteur.setNumDeTelephone(request.getNumDeTelephone());
                conducteur.setRole("CONDUCTEUR");
                conducteur.setNumPermis(request.getNumPermis());
                utilisateur = conducteurRepository.save(conducteur);
            }
            default -> throw new RuntimeException("Rôle invalide ou non autorisé pour l'inscription publique. Seuls les Conducteurs peuvent s'inscrire ici.");
        }

        // Generate Token
        var jwtToken = jwtService.generateToken(new UserDetailsImpl(utilisateur));

        return AuthResponse.builder()
                .token(jwtToken)
                .user(mapToUtilisateurResponse(utilisateur))
                .build();
    }

    // ─── Login ────────────────────────────────────────────
    @Override
    public AuthResponse login(LoginRequest request) {

        // Spring Security authentication
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getMotDePasse()
                )
        );

        Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // Generate Token
        var jwtToken = jwtService.generateToken(new UserDetailsImpl(utilisateur));

        return AuthResponse.builder()
                .token(jwtToken)
                .user(mapToUtilisateurResponse(utilisateur))
                .build();
    }

    private UtilisateurResponse mapToUtilisateurResponse(Utilisateur utilisateur) {
        UtilisateurResponse response = new UtilisateurResponse();
        response.setId(utilisateur.getId());
        response.setNom(utilisateur.getNom());
        response.setPrenom(utilisateur.getPrenom());
        response.setEmail(utilisateur.getEmail());
        response.setRole(utilisateur.getRole());
        response.setNumDeTelephone(utilisateur.getNumDeTelephone());
        
        if (utilisateur instanceof AdminParking admin) {
            response.setActive(admin.isActive());
        }
        
        return response;
    }
}