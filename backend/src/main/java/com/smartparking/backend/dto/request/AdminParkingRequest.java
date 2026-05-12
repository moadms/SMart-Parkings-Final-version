package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class AdminParkingRequest {

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Prénom obligatoire")
    private String prenom;

    @NotBlank(message = "Email obligatoire")
    @Email(message = "Format email invalide")
    private String email;

    @NotBlank(message = "CIN obligatoire")
    private String cin;

    @NotBlank(message = "Téléphone obligatoire")
    @Pattern(regexp = "^[0-9]{10}$", message = "Numéro invalide")
    private String numDeTelephone;
}
