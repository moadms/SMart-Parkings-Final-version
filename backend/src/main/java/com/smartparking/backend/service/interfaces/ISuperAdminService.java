package com.smartparking.backend.service.interfaces;



import java.util.List;

import java.util.Map;



public interface ISuperAdminService {



    /**

     * Supprimer un administrateur système

     */

    void supprimerAdministrateur(Long id);



    /**

     * Supprimer un administrateur de parking

     */

    void supprimerAdminParking(Long id);



    /**

     * Générer un rapport global du système

     */

    String genererRapport();



    /**

     * Consulter les statistiques globales

     */

    List<Map<String, Object>> consulterStateGlobales();



    /**

     * Créer manuellement un Admin Parking

     */

    com.smartparking.backend.dto.response.UtilisateurResponse creerAdminParking(com.smartparking.backend.dto.request.AdminParkingRequest request);



    /**

     * Lister tous les administrateurs de parking

     */

    List<com.smartparking.backend.dto.response.UtilisateurResponse> listerAdminParkings();



    /**

     * Modifier un administrateur de parking existant

     */

    com.smartparking.backend.dto.response.UtilisateurResponse modifierAdminParking(Long id, com.smartparking.backend.dto.request.AdminParkingRequest request);

}
