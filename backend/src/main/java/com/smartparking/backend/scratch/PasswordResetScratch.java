package com.smartparking.backend.scratch;

import com.smartparking.backend.entities.Utilisateur;
import com.smartparking.backend.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PasswordResetScratch implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        utilisateurRepository.findByEmail("moussaoui9881@gmail.com").ifPresentOrElse(user -> {
            user.setMotDePasse(passwordEncoder.encode("moussaoui1234"));
            utilisateurRepository.save(user);
            System.out.println("==========================================================");
            System.out.println("✅ MOT DE PASSE REINITIALISE pour moussaoui9881@gmail.com");
            System.out.println("Nouveau mot de passe : moussaoui1234");
            System.out.println("==========================================================");
        }, () -> {
            System.out.println("❌ UTILISATEUR NON TROUVE : moussaoui9881@gmail.com");
        });

    }
}
