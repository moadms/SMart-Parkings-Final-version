package com.smartparking.backend.dto.response;

import lombok.Data;

@Data
public class UtilisateurResponse {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String numDeTelephone;
    private String role;
    private Boolean active;
}