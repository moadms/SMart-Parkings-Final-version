# 🚗 Smart Parking System - Guide de Lancement Complet

## 📋 Vue d'ensemble

Ce guide vous permet de lancer le système complet de Smart Parking avec synchronisation entre:
- **Backend** Spring Boot (API REST)
- **Frontend** Next.js (Interface utilisateur)
- **Électronique** Raspberry Pi (Détection IoT)

## 🏗️ Architecture de Synchronisation

Le système implémente une synchronisation en temps réel entre les réservations frontend et les détections IoT:

```
Frontend (Next.js) → API Synchronisation → Backend (Spring Boot) ← Raspberry Pi (IoT)
                      ↓
              Vérification des conflits
                      ↓
              Mise à jour des statuts des places
```

## 🚀 Étape 1: Lancer le Backend

### Prérequis
- Java 21+
- Maven 3.6+
- MySQL 8.0+

### Configuration
```bash
cd backend
cp .env.example .env
# Modifier .env avec vos configurations MySQL
```

### Lancement
```bash
mvn clean install
mvn spring-boot:run
```

Le backend sera disponible sur: `http://localhost:8080`

### APIs Disponibles
- `POST /api/synchronisation/reservation/verifier` - Vérifier synchronisation réservation
- `POST /api/synchronisation/iot/synchroniser` - Synchroniser détections IoT
- `GET /api/synchronisation/parking/{id}/etat` - Vérifier état synchronisation parking
- `POST /api/synchronisation/parking/{id}/forcer` - Forcer synchronisation parking

## 🌐 Étape 2: Lancer le Frontend

### Prérequis
- Node.js 18+
- npm ou yarn

### Installation
```bash
cd JADID
npm install
```

### Configuration
Vérifier que l'API URL dans `src/services/api.js` pointe vers votre backend:
```javascript
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    // ...
});
```

### Lancement
```bash
npm run dev
```

Le frontend sera disponible sur: `http://localhost:3000`

### Fonctionnalités de Synchronisation
- Vérification automatique avant réservation
- Notification en cas de conflit IoT
- Mise à jour en temps réel des statuts des places

## 📡 Étape 3: Lancer le Système IoT (Raspberry Pi)

### Prérequis
- Python 3.8+
- OpenCV
- Raspberry Pi (ou simulation locale)

### Installation
```bash
cd electronique
pip install -r requirements.txt
```

### Configuration
Modifier les variables dans `detection_synchronisee.py`:
```python
API_URL = "http://VOTRE_IP_BACKEND:8080/api/iot/detection"
SYNC_API_URL = "http://VOTRE_IP_BACKEND:8080/api/synchronisation/iot/synchroniser"
PARKING_ID = 1
IP_RASPBERRY = "IP_DU_RASPBERRY_PI"
```

### Lancement
```bash
python3 detection_synchronisee.py
```

### Fonctionnalités
- Détection automatique des places libres/occupées
- Synchronisation avec le backend
- Vérification des réservations actives
- Fallback sur API standard si synchronisation échoue

## 🔄 Étape 4: Vérifier la Synchronisation

### Test de Réservation depuis le Frontend
1. Allez sur `http://localhost:3000`
2. Connectez-vous comme conducteur
3. Réservez une place
4. Le système vérifie automatiquement la synchronisation IoT

### Test de Détection IoT
1. Le système IoT envoie les détections toutes les 3 secondes
2. Vérifiez les logs du backend pour voir la synchronisation
3. Les statuts des places sont mis à jour en temps réel

### Vérification Manuelle
```bash
# Vérifier l'état de synchronisation d'un parking
curl -X GET "http://localhost:8080/api/synchronisation/parking/1/etat"

# Forcer la synchronisation
curl -X POST "http://localhost:8080/api/synchronisation/parking/1/forcer"
```

## 📊 Monitoring

### Logs Backend
Les logs de synchronisation apparaissent dans la console Spring Boot:
```
Synchronisation réservation pour place 5
Dernière détection IoT: OCCUPEE, Statut BD: LIBRE
Place marquée comme occupée à cause d'une réservation active
```

### Logs Frontend
Vérifiez la console du navigateur pour les messages de synchronisation:
```
✅ Parking synchronisé 1
⚠️ Désynchronisation détectée pour le parking 1
```

### Logs IoT
Le système IoT affiche:
```
✓ Synchronisation réussie: 3 places mises à jour
Place 12: LIBRE
⏺ 14:30:25 - Libres: 8/20
```

## 🛠️ Dépannage

### Problèmes Communs

**Backend ne démarre pas:**
- Vérifiez votre configuration MySQL dans `.env`
- Assurez-vous que le port 8080 n'est pas utilisé

**Frontend ne se connecte pas:**
- Vérifiez que le backend est bien démarré
- Modifiez `baseURL` dans `src/services/api.js`

**IoT ne se synchronise pas:**
- Vérifiez l'IP du backend dans `detection_synchronisee.py`
- Assurez-vous que le firewall bloque les connexions

**Conflits de synchronisation:**
- Utilisez l'endpoint de forçage: `POST /api/synchronisation/parking/{id}/forcer`
- Vérifiez les logs pour comprendre les conflits

### Configuration Réseau

Pour le déploiement sur plusieurs machines:
```bash
# Backend (serveur)
API_URL="http://IP_SERVEUR:8080"

# Frontend (client)
baseURL="http://IP_SERVEUR:8080/api"

# IoT (Raspberry Pi)
API_URL="http://IP_SERVEUR:8080/api/iot/detection"
SYNC_API_URL="http://IP_SERVEUR:8080/api/synchronisation/iot/synchroniser"
```

## 🎯 Scénarios de Test

### Scénario 1: Réservation avec Place Libre
1. IoT détecte une place libre
2. Frontend réserve la place
3. Backend synchronise et confirme
4. IoT met à jour le statut

### Scénario 2: Conflit Détection/Réservation
1. Une place est réservée sur le frontend
2. IoT détecte la place comme libre
3. Backend priorise la réservation
4. Statut maintenu à "OCCUPEE"

### Scénario 3: Détection en Temps Réel
1. Un véhicule se gare sur une place non réservée
2. IoT détecte le changement
3. Backend met à jour immédiatement
4. Frontend affiche le nouveau statut

## 📈 Performance

### Fréquences de Synchronisation
- **IoT → Backend**: 3 secondes
- **Frontend → Backend**: Immédiat lors réservation
- **Vérification périodique**: 30 secondes (optionnel)

### Optimisations
- Utilisation de transactions pour la cohérence
- Cache des derniers états pour réduire les appels
- Fallback automatique en cas d'échec

## 🔒 Sécurité

- JWT tokens pour l'authentification
- Validation des entrées côté backend
- HTTPS recommandé pour la production
- Rate limiting sur les endpoints de synchronisation

---

Le système est maintenant prêt! La synchronisation entre les trois composants garantit une cohérence parfaite des données en temps réel.
