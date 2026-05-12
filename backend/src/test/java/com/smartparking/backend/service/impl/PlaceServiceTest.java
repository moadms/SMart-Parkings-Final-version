package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.PlaceRequest;
import com.smartparking.backend.dto.response.PlaceResponse;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Place;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.PlaceRepository;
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
class PlaceServiceTest {

    @Mock
    private PlaceRepository placeRepository;

    @Mock
    private ParkingRepository parkingRepository;

    @InjectMocks
    private PlaceService placeService;

    private PlaceRequest placeRequest;
    private Parking parking;
    private Place place;

    @BeforeEach
    void setUp() {
        placeRequest = new PlaceRequest();
        placeRequest.setNumero("A1");
        placeRequest.setType("VOITURE");
        placeRequest.setStatut("LIBRE");
        placeRequest.setBloc("A");
        placeRequest.setReduction(0.0);
        placeRequest.setParkingId(1L);

        parking = new Parking();
        parking.setId(1L);
        parking.setNom("Parking Central");

        place = new Place();
        place.setId(1L);
        place.setNumero("A1");
        place.setType("VOITURE");
        place.setStatut("LIBRE");
        place.setBloc("A");
        place.setParking(parking);
    }

    @Test
    void creer_WithValidRequest_ShouldReturnPlaceResponse() {
        when(parkingRepository.findById(1L)).thenReturn(Optional.of(parking));
        when(placeRepository.save(any(Place.class))).thenReturn(place);

        PlaceResponse response = placeService.creer(placeRequest);

        assertNotNull(response);
        assertEquals("A1", response.getNumero());
        assertEquals("VOITURE", response.getType());
        assertEquals("LIBRE", response.getStatut());
    }

    @Test
    void listerParParking_ShouldReturnList() {
        when(placeRepository.findByParkingId(1L)).thenReturn(List.of(place));

        List<PlaceResponse> responses = placeService.listerParParking(1L);

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals("A1", responses.get(0).getNumero());
    }

    @Test
    void modifierStatut_ShouldUpdateStatus() {
        when(placeRepository.findById(1L)).thenReturn(Optional.of(place));
        when(placeRepository.save(any(Place.class))).thenReturn(place);

        PlaceResponse response = placeService.modifierStatut(1L, "OCCUPEE");

        assertNotNull(response);
        assertEquals("OCCUPEE", response.getStatut());
    }
}