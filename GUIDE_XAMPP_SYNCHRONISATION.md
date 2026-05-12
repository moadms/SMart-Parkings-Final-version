# 🚗 Guide Complet - Synchronisation Smart Parking avec XAMPP

## 📋 Vue d'Ensemble

Ce guide permet de synchroniser complètement le système Smart Parking avec XAMPP:
- ✅ Configuration XAMPP MySQL
- ✅ Backend Spring Boot adapté
- ✅ Frontend Next.js synchronisé
- ✅ Base de données optimisée

## 🗄️ ÉTAPE 1: Installation et Configuration XAMPP

### 1.1 Installer XAMPP
1. Télécharger XAMPP depuis https://www.apachefriends.org/
2. Installer XAMPP avec les composants:
   - ✅ Apache
   - ✅ MySQL
   - ✅ phpMyAdmin

### 1.2 Démarrer les services XAMPP
1. Ouvrir XAMPP Control Panel
2. Démarrer Apache
3. Démarrer MySQL
4. Vérifier que les services sont verts

### 1.3 Accéder à phpMyAdmin
- URL: http://localhost/phpmyadmin
- Utilisateur: root
- Mot de passe: (vide par défaut)

## 🗄️ ÉTAPE 2: Configuration Base de Données

### 2.1 Créer la base de données
1. Ouvrir phpMyAdmin: http://localhost/phpmyadmin
2. Cliquer sur "Nouvelle base de données"
3. Nom: `smart_parking_db`
4. Intercollation: `utf8mb4_unicode_ci`
5. Cliquer sur "Créer"

### 2.2 Importer le script SQL
1. Sélectionner la base `smart_parking_db`
2. Cliquer sur "Importer"
3. Choisir le fichier: `database-xampp.sql`
4. Cliquer sur "Exécuter"

### 2.3 Vérifier la création
- Vous devriez voir toutes les tables créées
- Vérifier les données insérées dans la table `utilisateurs`

## ⚙️ ÉTAPE 3: Configuration Backend pour XAMPP

### 3.1 Utiliser la configuration XAMPP
```bash
# Copier la configuration XAMPP
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend
copy application-xampp.properties application.properties
```

### 3.2 Vérifier la configuration
Le fichier `application.properties` doit contenir:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smart_parking_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=
```

### 3.3 Démarrer le Backend
```bash
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend
mvn spring-boot:run
```

## 🌐 ÉTAPE 4: Configuration Frontend

### 4.1 Vérifier la configuration API
Le fichier `JADID/src/services/api.js` doit pointer vers:
```javascript
const api = axios.create({
    baseURL: 'http://localhost:8081/api',
    // ...
});
```

### 4.2 Démarrer le Frontend
```bash
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID
npm run dev
```

## 🚀 ÉTAPE 5: Lancement Complet du Système

### 5.1 Ordre de démarrage
1. **XAMPP** - Apache + MySQL
2. **Base de données** - Importer SQL
3. **Backend** - Spring Boot
4. **Frontend** - Next.js
5. **IoT** - Python (optionnel)

### 5.2 Scripts de lancement automatique

#### Script PowerShell (`lancer-xampp.ps1`)
```powershell
Write-Host "🚗 Lancement Smart Parking avec XAMPP..." -ForegroundColor Green

# Vérifier XAMPP
Write-Host "📋 Vérification XAMPP..." -ForegroundColor Yellow
if (!(Get-Process -Name "httpd" -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️ Apache XAMPP n'est pas démarré!" -ForegroundColor Red
    Write-Host "Veuillez démarrer Apache et MySQL dans XAMPP Control Panel" -ForegroundColor Yellow
    return
}

if (!(Get-Process -Name "mysqld" -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️ MySQL XAMPP n'est pas démarré!" -ForegroundColor Red
    Write-Host "Veuillez démarrer MySQL dans XAMPP Control Panel" -ForegroundColor Yellow
    return
}

Write-Host "✅ XAMPP est démarré" -ForegroundColor Green

# Démarrer le Backend
Write-Host "🚀 Démarrage Backend Spring Boot..." -ForegroundColor Yellow
start "Backend" powershell -Command "cd 'C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend'; mvn spring-boot:run"
Start-Sleep 15

# Démarrer le Frontend
Write-Host "🌐 Démarrage Frontend Next.js..." -ForegroundColor Yellow
start "Frontend" powershell -Command "cd 'C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID'; npm run dev"

Write-Host "✅ Système Smart Parking avec XAMPP lancé!" -ForegroundColor Green
Write-Host "📱 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Backend: http://localhost:8081/api" -ForegroundColor Cyan
Write-Host "🗄️ phpMyAdmin: http://localhost/phpmyadmin" -ForegroundColor Cyan
```

## 🔐 ÉTAPE 6: Accès au Système

### URLs d'accès
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8081/api
- **Swagger UI**: http://localhost:8081/swagger-ui.html
- **phpMyAdmin**: http://localhost/phpmyadmin

### Comptes créés
- **Super Admin**: `superadmin@smartparking.com` / `admin123`
- **Admin Parking**: `admin@smartparking.com` / `admin123`
- **Conducteur**: `jean.dupont@email.com` / `user123`

## 🛠️ Dépannage XAMPP

### Problèmes Communs

#### 1. Port MySQL déjà utilisé
```bash
# Vérifier les ports
netstat -ano | findstr :3306

# Si conflit, modifier application.properties
spring.datasource.url=jdbc:mysql://localhost:3307/smart_parking_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
```

#### 2. Connexion refusée
- Vérifier que MySQL est démarré dans XAMPP
- Vérifier l'utilisateur et mot de passe
- Redémarrer les services XAMPP

#### 3. Base de données non trouvée
- Ouvrir phpMyAdmin
- Vérifier que la base `smart_parking_db` existe
- Réimporter le script SQL si nécessaire

#### 4. Backend ne se connecte pas
```bash
# Tester la connexion MySQL
mysql -u root -p -e "SHOW DATABASES;"

# Vérifier la configuration dans application.properties
```

## 📊 Vérification du Système

### Tests de connexion
```bash
# Tester API Backend
curl http://localhost:8081/api/parkings/disponibles

# Tester connexion Super Admin
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@smartparking.com","password":"admin123"}'
```

### Vérification base de données
1. Aller sur http://localhost/phpmyadmin
2. Sélectionner `smart_parking_db`
3. Vérifier les tables:
   - `utilisateurs` (4 enregistrements)
   - `parkings` (1 enregistrement)
   - `places` (20 enregistrements)
   - `vehicules` (4 enregistrements)

## 🔄 Synchronisation Temps Réel

Le système synchronisé avec XAMPP offre:
- ✅ Base de données MySQL locale robuste
- ✅ Gestion via phpMyAdmin
- ✅ Backup facile des données
- ✅ Configuration stable
- ✅ Performances optimisées

## 🎯 Avantages XAMPP

1. **Installation simple**: Tout-en-un
2. **Gestion graphique**: phpMyAdmin
3. **Portabilité**: Facile à déplacer
4. **Configuration stable**: Environnement de développement standard
5. **Backup**: Export/import facile

## 📈 Monitoring

### Logs XAMPP
- **Apache**: `C:\xampp\apache\logs\error.log`
- **MySQL**: `C:\xampp\mysql\data\mysql_error.log`

### Logs Application
- **Backend**: Console Spring Boot
- **Frontend**: Navigateur (F12)

Le système Smart Parking est maintenant complètement synchronisé avec XAMPP! 🎉
