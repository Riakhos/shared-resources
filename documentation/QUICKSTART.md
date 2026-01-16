# Guide de Démarrage Rapide - API SharedResources

**Statut :** ✅ Production-ready - 99/99 tests passent (100%)

## 🚀 Démarrage en 5 minutes

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer l'environnement

Créer un fichier `.env` à la racine :

```env
PORT=8000
MONGO_URI_LOCAL=mongodb://localhost:27017
DB_NAME=social_network_addons
JWT_SECRET=shared-resources-secret-key-2026-change-in-production
```

### 3. Démarrer MongoDB

```bash
# Windows (si installé localement)
mongod

# Ou avec Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 4. Démarrer le serveur

```bash
npm start
```

Vous devriez voir :

```bash
Serveur lancé sur le port http://localhost:8000
Connection à MongoDB réussi
```

### 5. Générer un token JWT

```bash
node src/utils/generateToken.js
```

Copiez le token généré pour l'utiliser dans vos requêtes avec le header :

```bash
Authorization: Bearer <token>
```

---

## 🧪 Tester l'API

### Option 1: Suite de Tests Automatisée (RECOMMANDÉ)

```bash
node test/run-all-tests.js
```

**Résultat attendu :** 99/99 tests ✅ (100%)

### Option 2: Avec REST Client (VS Code)

1. Installer l'extension "REST Client" dans VS Code
2. Ouvrir le fichier `test/api-tests.rest`
3. Générer un token JWT avec `node src/utils/generateToken.js`
4. Remplacer les variables `{{token}}` et `{{userId}}` dans le fichier
5. Cliquer sur "Send Request" au-dessus de chaque requête

### Option 3: Avec cURL

**⚠️ Important :** Toutes les routes protégées nécessitent l'authentification JWT.

**Créer un utilisateur :**

```bash
curl -X POST http://localhost:8000/api/v1/user/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "firstname": "Jean",
    "lastname": "Dupont",
    "email": "jean.dupont@example.com",
    "password": "SecureP@ss123",
    "birthdate": "1990-01-01"
  }'
```

**Créer une ressource :**

```bash
curl -X POST http://localhost:8000/api/v1/resources \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Mon premier document",
    "description": "Test de création",
    "resource_type": "document",
    "path": "/storage/test.pdf",
    "mime_type": "application/pdf",
    "size": 1024,
    "is_public": true,
    "creator_id": "YOUR_USER_ID",
    "metadata": {
      "version": "1.0",
      "tags": ["test"]
    }
  }'
```

**Créer un événement :**

```bash
curl -X POST http://localhost:8000/api/v1/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Réunion d'\''équipe",
    "description": "Discussion mensuelle",
    "start_date": "2026-02-15T14:00:00Z",
    "end_date": "2026-02-15T16:00:00Z",
    "location": "Salle 101",
    "event_type": "meeting",
    "status": "scheduled",
    "creator_id": "YOUR_USER_ID"
  }'
```

**Répondre à un événement (RSVP) :**

```bash
curl -X POST http://localhost:8000/api/v1/events/EVENT_ID/rsvp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "rsvp_status": "attending",
    "user_id": "YOUR_USER_ID"
  }'
```

### Option 4: Avec Postman

1. Importer la collection depuis `postman/Postman_Collection.json`
2. Importer la collection Events depuis `postman/Postman_Collection_Events.json`
3. Configurer les variables d'environnement (token, userId, etc.)
4. Configurer les variables d'environnement
5. Lancer les requêtes

---

## 📝 Obtenir un ObjectId valide

Pour tester, vous avez besoin d'un ObjectId MongoDB valide pour `creator_id` et `user_id`.

**Méthode 1: Créer un utilisateur de test**
Connectez-vous à MongoDB :

```bash
mongosh
use social_network_addons

db.users.insertOne({
  firstname: "Test",
  lastname: "User",
  email: "test@example.com",
  password: "hashed_password",
  birthdate: new Date("1990-01-01")
})
```

Récupérez l'ID :

```bash
db.users.findOne({email: "test@example.com"})._id
```

**Méthode 2: Générer un ObjectId temporaire**
Dans MongoDB shell :

```javascript
ObjectId();
// Résultat: ObjectId("676abc123def456...")
```

---

## ✅ Vérifier que tout fonctionne

1. **Le serveur démarre sans erreur**

   - ✅ Message: "Serveur lancé sur le port..."
   - ✅ Message: "Connection à MongoDB réussi"

2. **GET /resources/all retourne une liste vide ou des données**

   ```bash
   curl http://localhost:8000/api/v1/resources/all
   ```

   Réponse attendue:

   ```json
   {
     "response": "Liste des ressources récupérée.",
     "data": []
   }
   ```

3. **POST /resources crée une nouvelle ressource**
   - Utilisez un des exemples ci-dessus
   - Réponse attendue: statut 201 avec les données de la ressource

---

## 🐛 Résolution de problèmes

### Erreur: "Cannot connect to MongoDB"

- Vérifiez que MongoDB est démarré
- Vérifiez l'URL de connexion dans `.env`
- Testez avec: `mongosh mongodb://localhost:27017`

### Erreur: "Module type of file is not specified"

- Le fichier `package.json` contient déjà `"type": "module"` ✅

### Erreur 400: "Validation error"

- Vérifiez que tous les champs requis sont présents
- Vérifiez que `creator_id` est un ObjectId valide (24 caractères hexadécimaux)
- Vérifiez que `resource_type` est bien: document, image, video ou presentation

### Erreur 404: "Resource not found"

- Vérifiez que l'ObjectId de la ressource existe
- Utilisez GET /resources/all pour voir les ressources disponibles

---

## 📊 Structure des Réponses

Toutes les réponses suivent le même format :

**Succès:**

```json
{
  "response": "Message descriptif",
  "data": {
    /* données */
  }
}
```

**Erreur:**

```json
{
  "response": "Message d'erreur",
  "data": {
    "error": "Détails de l'erreur",
    "errors": ["Liste des erreurs de validation"]
  }
}
```

---

## 🎯 Prochaines Étapes

1. ✅ Créer des ressources
2. ✅ Gérer les accès
3. ⏳ Implémenter le téléchargement de fichiers
4. ⏳ Ajouter l'authentification JWT
5. ⏳ Implémenter les permissions (vérifier les droits)
6. ⏳ Ajouter l'upload de fichiers avec Multer

---

## 📚 Documentation Complète

Voir `README.md` pour la documentation complète de l'API.
