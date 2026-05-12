package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.LoginRequest;
import com.smartparking.backend.dto.request.RegisterRequest;
import com.smartparking.backend.dto.response.AuthResponse;

public interface IAuthService {

    /**
     * Inscription d'un nouvel utilisateur
     * @param request Données d'inscription
     * @return AuthResponse avec les infos de l'utilisateur créé
     */
    AuthResponse register(RegisterRequest request);

    /**
     * Connexion d'un utilisateur
     * @param request Email et mot de passe
     * @return AuthResponse avec les infos de l'utilisateur connecté et le token
     */
    AuthResponse login(LoginRequest request);
}