package com.smartparking.backend.client;

import com.smartparking.backend.rmi.IParkingRmiService;
import com.smartparking.backend.rmi.dto.ParkingRmiResponse;

import java.rmi.Naming;
import java.util.List;

public class RmiClientDemo {

    public static void main(String[] args) {
        System.out.println("=== Démarrage du client de test RMI ===");
        try {
            // L'URL exacte sous laquelle le service a été enregistré dans RmiConfig
            String rmiUrl = "rmi://localhost:1099/ParkingRmiService";
            System.out.println("Recherche du service RMI à l'adresse : " + rmiUrl);

            // 1. Récupérer le "Stub" (proxy) du service distant
            IParkingRmiService parkingService = (IParkingRmiService) Naming.lookup(rmiUrl);
            System.out.println("Service trouvé avec succès !");

            // 2. Invoquer les méthodes à distance comme si elles étaient locales
            System.out.println("\n--- Appel de listerTous() ---");
            List<ParkingRmiResponse> parkings = parkingService.listerTous();
            
            if (parkings.isEmpty()) {
                System.out.println("Aucun parking trouvé dans la base de données.");
            } else {
                System.out.println(parkings.size() + " parking(s) trouvé(s) :");
                for (ParkingRmiResponse p : parkings) {
                    System.out.println(" - [" + p.getId() + "] " + p.getNom() + " (" + p.getNbPlacesDisponibles() + " places dispo)");
                }
            }

            System.out.println("\n=== Fin du test RMI ===");

        } catch (Exception e) {
            System.err.println(" Erreur côté client RMI : " + e.getMessage());
            e.printStackTrace();
            System.err.println("\n(Avez-vous bien lancé l'application Spring Boot avant d'exécuter ce script ?)");
        }
    }
}
