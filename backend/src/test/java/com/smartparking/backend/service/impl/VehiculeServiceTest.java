package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.VehiculeRequest;
import com.smartparking.backend.dto.response.VehiculeResponse;
import com.smartparking.backend.entities.Conducteur;
import com.smartparking.backend.entities.Vehicule;
import com.smartparking.backend.repository.ConducteurRepository;
import com.smartparking.backend.repository.VehiculeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VehiculeServiceTest {

    @Mock
    private VehiculeRepository vehiculeRepository;

    @Mock
    private ConducteurRepository conducteurRepository;

    @InjectMocks
    private VehiculeService vehiculeService;

    private VehiculeRequest vehiculeRequest;
    private Conducteur conducteur;
    private Vehicule vehicule;

    @BeforeEach
    void setUp() {
        vehiculeRequest = new VehiculeRequest();
        vehiculeRequest.setMatricule("AB-123-CD");
        vehiculeRequest.setType("VOITURE");
        vehiculeRequest.setConducteurId(1L);

        conducteur = new Conducteur();
        conducteur.setId(1L);
        conducteur.setNom("Dupont");
        conducteur.setPrenom("Jean");
        conducteur.setEmail("jean@test.com");

        vehicule = new Vehicule();
        vehicule.setId(1L);
        vehicule.setMatricule("AB-123-CD");
        vehicule.setType("VOITURE");
        vehicule.setConducteur(conducteur);
    }

    // ─── TEST AJOUTER VEHICULE ─────────────────────────────
    @Test
    void ajouter_WithValidRequest_ShouldReturnVehiculeResponse() {
        when(vehiculeRepository.existsByMatricule(any(String.class))).thenReturn(false);
        when(conducteurRepository.findById(1L)).thenReturn(Optional.of(conducteur));
        when(vehiculeRepository.save(any(Vehicule.class))).thenReturn(vehicule);

        VehiculeResponse response = vehiculeService.ajouter(vehiculeRequest);

        assertNotNull(response);
        assertEquals("AB-123-CD", response.getMatricule());
        assertEquals("VOITURE", response.getType());
        assertEquals(1L, response.getConducteurId());
        assertEquals("Dupont Jean", response.getConducteurNom());

        verify(vehiculeRepository, times(1)).save(any(Vehicule.class));
    }

    @Test
    void ajouter_WithExistingMatricule_ShouldThrowException() {
        when(vehiculeRepository.existsByMatricule("AB-123-CD")).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            vehiculeService.ajouter(vehiculeRequest);
        });

        assertEquals("Matricule déjà existant : AB-123-CD", exception.getMessage());
        verify(vehiculeRepository, never()).save(any(Vehicule.class));
    }

    @Test
    void ajouter_WithNonExistentConducteur_ShouldThrowException() {
        when(vehiculeRepository.existsByMatricule(any(String.class))).thenReturn(false);
        when(conducteurRepository.findById(1L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            vehiculeService.ajouter(vehiculeRequest);
        });

        assertEquals("Conducteur non trouvé", exception.getMessage());
        verify(vehiculeRepository, never()).save(any(Vehicule.class));
    }

    // ─── TEST LISTER PAR CONDUCTEUR ────────────────────────
    @Test
    void listerParConducteur_ShouldReturnList() {
        when(vehiculeRepository.findByConducteurId(1L)).thenReturn(List.of(vehicule));

        List<VehiculeResponse> responses = vehiculeService.listerParConducteur(1L);

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals("AB-123-CD", responses.get(0).getMatricule());
    }

    @Test
    void listerParConducteur_WithNoVehicules_ShouldReturnEmptyList() {
        when(vehiculeRepository.findByConducteurId(1L)).thenReturn(List.of());

        List<VehiculeResponse> responses = vehiculeService.listerParConducteur(1L);

        assertNotNull(responses);
        assertTrue(responses.isEmpty());
    }

    // ─── TEST TROUVER PAR ID ───────────────────────────────
    @Test
    void trouverParId_WithValidId_ShouldReturnVehicule() {
        when(vehiculeRepository.findById(1L)).thenReturn(Optional.of(vehicule));

        VehiculeResponse response = vehiculeService.trouverParId(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("AB-123-CD", response.getMatricule());
    }

    @Test
    void trouverParId_WithInvalidId_ShouldThrowException() {
        when(vehiculeRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            vehiculeService.trouverParId(99L);
        });

        assertEquals("Véhicule non trouvé", exception.getMessage());
    }

    // ─── TEST SUPPRIMER ────────────────────────────────────
    @Test
    void supprimer_WithValidId_ShouldDelete() {
        when(vehiculeRepository.existsById(1L)).thenReturn(true);
        doNothing().when(vehiculeRepository).deleteById(1L);

        assertDoesNotThrow(() -> vehiculeService.supprimer(1L));
        verify(vehiculeRepository, times(1)).deleteById(1L);
    }

    @Test
    void supprimer_WithInvalidId_ShouldThrowException() {
        when(vehiculeRepository.existsById(99L)).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            vehiculeService.supprimer(99L);
        });

        assertEquals("Véhicule non trouvé", exception.getMessage());
        verify(vehiculeRepository, never()).deleteById(anyLong());
    }
}