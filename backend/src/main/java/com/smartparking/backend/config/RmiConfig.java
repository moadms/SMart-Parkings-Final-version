package com.smartparking.backend.config;

import com.smartparking.backend.rmi.IParkingRmiService;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;

import java.rmi.Naming;
import java.rmi.registry.LocateRegistry;
import java.rmi.server.UnicastRemoteObject;


@Configuration
public class RmiConfig {

    @Autowired
    private IParkingRmiService parkingRmiService;

    private static final int RMI_PORT = 1099;
    private static final String RMI_URL = "rmi://localhost:" + RMI_PORT + "/ParkingRmiService";

    @PostConstruct
    public void startRmiServer() {
        try {
            // 1. Créer le registre RMI localement sur le port 1099
            LocateRegistry.createRegistry(RMI_PORT);
            System.out.println(" RMI Registry démarré sur le port " + RMI_PORT);

            // 2. Exporter l'objet RMI pour écouter sur un port anonyme (0 = choisi par le système)
            IParkingRmiService stub = (IParkingRmiService) UnicastRemoteObject.exportObject(parkingRmiService, 0);

            // 3. Enregistrer l'objet exporté (stub) dans le registre sous le nom "ParkingRmiService"
            Naming.rebind(RMI_URL, stub);
            System.out.println(" Service RMI Parking publié : " + RMI_URL);

        } catch (Exception e) {
            System.err.println(" Erreur lors du démarrage du service RMI : " + e.getMessage());
            e.printStackTrace();
        }
    }

    @PreDestroy
    public void stopRmiServer() {
        try {
            Naming.unbind(RMI_URL);
            UnicastRemoteObject.unexportObject(parkingRmiService, true);
            System.out.println(" Service RMI Parking arrêté.");
        } catch (Exception e) {
            System.err.println("Erreur lors de l'arrêt du service RMI : " + e.getMessage());
        }
    }
}
