package com.smartparking.backend.config;

import com.smartparking.backend.entities.SuperAdministrateur;
import com.smartparking.backend.repository.SuperAdministrateurRepository;
import com.smartparking.backend.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final SuperAdministrateurRepository superAdminRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Premier Super Admin (existant)
        updateOrCreateSuperAdmin("Admin", "Super", "superadmin@parking.com", "12345678", "AB123456", "0600000000");

        // Nouveau Super Admin (demandé par l'utilisateur)
        updateOrCreateSuperAdmin("Admin", "Nouveau", "admin@admin.com", "admin1234", "XY987654", "0611111111");
        
        // Super Admin (historique)
        updateOrCreateSuperAdmin("Admin", "Historique", "superadmin@smartparking.com", "admin123", "SA000000", "0622222222");

        // Super Admin (demandé par l'utilisateur)
        updateOrCreateSuperAdmin("Administrateur", "Principal", "admin@smart.com", "admin123", "PR000001", "0699887766");
    }

    private void updateOrCreateSuperAdmin(String nom, String prenom, String email, String password, String cin, String tel) {
        SuperAdministrateur superAdmin = superAdminRepository.findByEmail(email)
                .orElse(new SuperAdministrateur());
        
        superAdmin.setNom(nom);
        superAdmin.setPrenom(prenom);
        superAdmin.setEmail(email);
        superAdmin.setMotDePasse(passwordEncoder.encode(password));
        superAdmin.setCin(cin);
        superAdmin.setNumDeTelephone(tel);
        superAdmin.setRole("SUPER_ADMIN");
        
        superAdminRepository.save(superAdmin);
        System.out.println("==========================================================");
        System.out.println("✅ SUPER ADMIN CONFIGURÉ : " + email);
        System.out.println("Mot de passe : " + password);
        System.out.println("==========================================================");
    }
}
