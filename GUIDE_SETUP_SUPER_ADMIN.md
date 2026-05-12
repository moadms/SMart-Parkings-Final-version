# 🚗 Guide Complet - Setup Super Admin & Base de Données

## 📋 Vue d'Ensemble

Ce guide vous permet de configurer complètement le système Smart Parking avec:
- ✅ Base de données MySQL propre
- ✅ Compte Super Admin
- ✅ Parking avec places
- ✅ Utilisateurs Conducteurs
- ✅ Véhicules et tarifs

## 🗄️ ÉTAPE 1: Configuration Base de Données MySQL

### Option A: Via MySQL Workbench / phpMyAdmin
1. Ouvrir MySQL Workbench ou phpMyAdmin
2. Exécuter le script `database_setup.sql`
3. Vérifier que la base `smart_parking_db` est créée

### Option B: Via ligne de commande MySQL
```bash
# Se connecter à MySQL
mysql -u root -p

# Exécuter le script
source C:/Users/abodb/Desktop/projet_Pfa/Smart-Parking-System/database_setup.sql;
```

## 🔑 ÉTAPE 2: Comptes Créés

Le script crée automatiquement les comptes suivants:

### Super Admin
- **Email**: `superadmin@smartparking.com`
- **Mot de passe**: `admin123`
- **Rôle**: `SUPER_ADMIN`
- **Accès**: Administration complète du système

### Admin Parking
- **Email**: `admin@smartparking.com`
- **Mot de passe**: `admin123`
- **Rôle**: `ADMIN_PARKING`
- **Accès**: Gestion des parkings

### Conducteurs
1. **Jean Dupont**
   - Email: `jean.dupont@email.com`
   - Mot de passe: `user123`
   - Permis: `P123456789`

2. **Sophie Martin**
   - Email: `sophie.martin@email.com`
   - Mot de passe: `user123`
   - Permis: `P987654321`

## 🅿️ ÉTAPE 3: Parking Créé

### Parking Central
- **Nom**: Parking Central
- **Adresse**: 123 Avenue des Champs-Élysées, Paris
- **Capacité**: 20 places
- **Places disponibles**: 20
- **Types de places**:
  - Standard: 14 places
  - Électrique: 2 places
  - Moto: 2 places
  - VIP: 1 place
  - Handicap: 1 place

## 🚗 ÉTAPE 4: Véhicules Créés

### Véhicules de Jean Dupont
- `AB-123-CD` - Renault Clio (standard)
- `EF-456-GH` - Tesla Model 3 (électrique)

### Véhicules de Sophie Martin
- `IJ-789-KL` - Yamaha MT-07 (moto)
- `MN-456-OP` - Peugeot 208 (standard)

## 💰 ÉTAPE 5: Tarifs Configurés

- **Standard**: 5€/heure, 40€/jour, 800€/mois
- **Électrique**: 8€/heure, 60€/jour, 1200€/mois
- **Moto**: 3€/heure, 25€/jour, 500€/mois
- **VIP**: 10€/heure, 80€/jour, 1600€/mois
- **Handicap**: 4€/heure, 30€/jour, 600€/mois

## 🚀 ÉTAPE 6: Lancement du Système

### 1. Démarrer le Backend
```bash
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend
mvn spring-boot:run
```

### 2. Démarrer le Frontend
```bash
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID
npm run dev
```

### 3. Démarrer l'IoT (Optionnel)
```bash
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\electronique
python detection_synchronisee.py
```

## 🔐 ÉTAPE 7: Accès au Système

### URLs d'Accès
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8081/api
- **Swagger UI**: http://localhost:8081/swagger-ui.html

### Connexion Super Admin
1. Aller sur http://localhost:3000
2. Cliquer sur "Get Started"
3. Se connecter avec:
   - Email: `superadmin@smartparking.com`
   - Mot de passe: `admin123`

## 📊 ÉTAPE 8: Vérification du Système

### Tests à Effectuer
1. **Connexion Super Admin**: Accès à toutes les fonctionnalités
2. **Création Parking**: Via interface admin
3. **Réservation Conducteur**: Via interface utilisateur
4. **Synchronisation IoT**: Vérifier les détections temps réel

### API Tests
```bash
# Tester API Parkings
curl http://localhost:8081/api/parkings/disponibles

# Tester Connexion
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@smartparking.com","password":"admin123"}'
```

## 🛠️ Dépannage

### Problèmes Communs

1. **Base de données non trouvée**:
   - Vérifier que MySQL est démarré
   - Exécuter le script SQL complètement

2. **Mot de passe incorrect**:
   - Les mots de passe sont hashés avec BCrypt
   - Utiliser les identifiants fournis

3. **Backend ne démarre pas**:
   - Vérifier la configuration MySQL dans `application.properties`
   - Confirmer les identifiants de connexion

4. **Frontend ne se connecte pas**:
   - Vérifier que le backend est bien démarré
   - Confirmer l'URL dans `src/services/api.js`

### Logs Utiles
- **Backend**: Console Spring Boot
- **Frontend**: Navigateur (F12)
- **Base de données**: Logs MySQL

## 📈 Statistiques du Système

Après setup complet:
- ✅ 4 utilisateurs créés
- ✅ 1 parking configuré
- ✅ 20 places disponibles
- ✅ 4 véhicules enregistrés
- ✅ 5 tarifs configurés
- ✅ Système prêt à l'emploi

## 🎯 Prochaines Étapes

1. **Personnaliser** les informations du parking
2. **Ajouter** d'autres utilisateurs
3. **Configurer** les plans d'étage
4. **Tester** les réservations
5. **Déployer** en production

Le système Smart Parking est maintenant complètement configuré et prêt à être utilisé! 🎉
