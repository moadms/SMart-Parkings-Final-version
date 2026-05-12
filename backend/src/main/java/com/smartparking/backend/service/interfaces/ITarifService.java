package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.TarifRequest;
import com.smartparking.backend.dto.response.TarifResponse;
import java.util.List;

public interface ITarifService {

    /**
     * Créer un tarif
     */
    TarifResponse creer(TarifRequest request);

    /**
     * Lister les tarifs d'un parking
     */
    List<TarifResponse> listerParParking(Long parkingId);

    /**
     * Modifier un tarif
     */
    TarifResponse modifier(Long id, TarifRequest request);

    /**
     * Supprimer un tarif
     */
    void supprimer(Long id);
}