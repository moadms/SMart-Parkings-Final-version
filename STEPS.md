1. cd Smart-Parking-System
2. cd backend
3. mvn clean package -DskipTests
4. cd ..
5. docker-compose up -d
//Vérifier que tout fonctionne//
# Tester l'API backend
curl http://localhost:8080/api/test/ping

# Vérifier la connexion à la base de données
curl http://localhost:8080/api/test/db-status


URLs accessibles
Service	URL
Application Smart Parking	http://localhost:3000
API Backend (direct)	http://localhost:8080/api/...
API Backend (via proxy)	http://localhost:3000/api/...
phpMyAdmin	http://localhost:8081

## Commandes utiles
```bash
# Voir tous les conteneurs
docker ps

# Voir les logs d'un service
docker logs smartparking-backend
docker logs smartparking-frontend

# Redémarrer tous les services
docker-compose restart

# Arrêter tous les services
docker-compose down

# Démarrer tous les services
docker-compose up -d

# Reconstruire et démarrer
docker-compose up -d --build
```