import api from './api';

/**
 * Service de synchronisation pour le frontend
 * Gère la communication avec l'API de synchronisation
 */

class SynchronisationService {
  /**
   * Vérifie la synchronisation avant une réservation
   */
  async verifierSynchronisationReservation(reservationData) {
    try {
      const response = await api.post('/synchronisation/reservation/verifier', reservationData);
      return response.data;
    } catch (error) {
      console.error('Erreur vérification synchronisation:', error);
      throw error;
    }
  }

  /**
   * Vérifie l'état de synchronisation d'un parking
   */
  async verifierEtatSynchronisation(parkingId) {
    try {
      const response = await api.get(`/synchronisation/parking/${parkingId}/etat`);
      return response.data;
    } catch (error) {
      console.error('Erreur vérification état synchronisation:', error);
      throw error;
    }
  }

  /**
   * Force la synchronisation complète d'un parking
   */
  async forcerSynchronisationParking(parkingId) {
    try {
      const response = await api.post(`/synchronisation/parking/${parkingId}/forcer`);
      return response.data;
    } catch (error) {
      console.error('Erreur forçage synchronisation:', error);
      throw error;
    }
  }

  /**
   * Crée une réservation avec vérification de synchronisation
   */
  async creerReservationSynchronisee(reservationData) {
    try {
      // 1. Vérifier la synchronisation d'abord
      const syncCheck = await this.verifierSynchronisationReservation(reservationData);
      
      if (!syncCheck.peutReserver) {
        throw new Error(syncCheck.message || 'Place non disponible ou conflit détecté');
      }

      // 2. Si synchronisation OK, créer la réservation
      const response = await api.post('/reservations', reservationData);
      return response.data;
    } catch (error) {
      console.error('Erreur création réservation synchronisée:', error);
      throw error;
    }
  }

  /**
   * Vérifie périodiquement l'état de synchronisation
   */
  async startSynchronisationCheck(parkingId, interval = 30000) {
    let checkInterval;

    const checkSync = async () => {
      try {
        const etat = await this.verifierEtatSynchronisation(parkingId);
        
        if (!etat.synchronise) {
          console.warn('⚠️ Désynchronisation détectée pour le parking', parkingId);
          // Émettre un événement ou notifier l'utilisateur
          this.emit('desynchronisation', etat);
        } else {
          console.log('✅ Parking synchronisé', parkingId);
        }
      } catch (error) {
        console.error('Erreur vérification synchronisation périodique:', error);
      }
    };

    // Démarrer les vérifications périodiques
    checkInterval = setInterval(checkSync, interval);

    // Première vérification immédiate
    checkSync();

    // Retourner une fonction pour arrêter les vérifications
    return () => {
      if (checkInterval) {
        clearInterval(checkInterval);
      }
    };
  }

  /**
   * Simple event emitter pour les notifications
   */
  emit(event, data) {
    if (typeof window !== 'undefined' && window.customEvents) {
      window.customEvents.emit(event, data);
    }
  }
}

export default new SynchronisationService();
