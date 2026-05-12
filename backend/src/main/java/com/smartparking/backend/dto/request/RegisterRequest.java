package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Prénom obligatoire")
    private String prenom;

    @NotBlank(message = "Email obligatoire")
    @Email(message = "Format email invalide")
    private String email;

    @NotBlank(message = "Mot de passe obligatoire")
    @Size(min = 8, message = "Mot de passe minimum 8 caractères")
    private String motDePasse;

    @NotBlank(message = "CIN obligatoire")
    private String cin;

    @NotBlank(message = "Téléphone obligatoire")
    @Pattern(regexp = "^[0-9]{10}$", message = "Numéro invalide")
    private String numDeTelephone;

    @NotBlank(message = "Rôle obligatoire")
    private String role;

    private String numPermis;
}