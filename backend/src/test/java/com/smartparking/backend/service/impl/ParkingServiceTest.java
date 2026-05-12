package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.entities.AdminParking;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.repository.AdminParkingRepository;
import com.smartparking.backend.repository.ParkingRepository;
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
class ParkingServiceTest {

    @Mock
    private ParkingRepository parkingRepository;

    @Mock
    private AdminParkingRepository adminParkingRepository;

    @InjectMocks
    private ParkingService parkingService;

    private ParkingRequest parkingRequest;
    private AdminParking adminParking;
    private Parking parking;

    @BeforeEach
    void setUp() {
        parkingRequest = new ParkingRequest();
        parkingRequest.setNom("Parking Central");
        parkingRequest.setAdresse("10 Rue de la Paix, Casablanca");
        parkingRequest.setCapaciteTotale(100);
        parkingRequest.setAdminParkingId(1L);

        adminParking = new AdminParking();
        adminParking.setId(1L);
        adminParking.setNom("Dupont");
        adminParking.setPrenom("Jean");

        parking = new Parking();
        parking.setId(1L);
        parking.setNom("Parking Central");
        parking.setAdresse("10 Rue de la Paix, Casablanca");
        parking.setCapaciteTotale(100);
        parking.setNbPlacesDisponibles(100);
        parking.setAdminParking(adminParking);
    }

    @Test
    void creer_WithValidRequest_ShouldReturnParkingResponse() {
        when(adminParkingRepository.findById(1L)).thenReturn(Optional.of(adminParking));
        when(parkingRepository.save(any(Parking.class))).thenReturn(parking);

        ParkingResponse response = parkingService.creer(parkingRequest);

        assertNotNull(response);
        assertEquals("Parking Central", response.getNom());
        assertEquals(100, response.getCapaciteTotale());
        assertEquals(100, response.getNbPlacesDisponibles());
        assertEquals(1L, response.getAdminParkingId());
    }

    @Test
    void creer_WithNonExistentAdmin_ShouldThrowException() {
        when(adminParkingRepository.findById(1L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            parkingService.creer(parkingRequest);
        });

        assertEquals("AdminParking non trouvé", exception.getMessage());
    }

    @Test
    void listerTous_ShouldReturnList() {
        when(parkingRepository.findAll()).thenReturn(List.of(parking));

        List<ParkingResponse> responses = parkingService.listerTous();

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals("Parking Central", responses.get(0).getNom());
    }

    @Test
    void trouverParId_WithValidId_ShouldReturnParking() {
        when(parkingRepository.findById(1L)).thenReturn(Optional.of(parking));

        ParkingResponse response = parkingService.trouverParId(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("Parking Central", response.getNom());
    }

    @Test
    void trouverParId_WithInvalidId_ShouldThrowException() {
        when(parkingRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            parkingService.trouverParId(99L);
        });

        assertEquals("Parking non trouvé avec l'id : 99", exception.getMessage());
    }
}