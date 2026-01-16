# 🧪 Guide de Test Complet - SharedResources API

## 📦 Fichiers de Test Disponibles

### 🎯 **Tests JavaScript Automatisés** (Nouveau - Recommandé)

Fichiers de test complets avec Node.js pour chaque module :

#### **1. test-users.js** - Tests CRUD Users

- ✅ POST /user/add - Création avec validation
- ✅ GET /user/all - Liste utilisateurs actifs
- ✅ GET /user/find/:id - Récupération par ID
- ✅ PUT /user/update/:id - Mise à jour sécurisée
- ✅ DELETE /user/delete/:id - Soft delete
- ✅ Tests validation Joi (birthdate, email, etc.)
- ✅ Tests sécurité (password, email non modifiables)

#### **2. test-resources.js** - Tests CRUD Resources

- ✅ POST /resources - Création avec versionnage
- ✅ GET /resources/all - Liste ressources
- ✅ GET /resources/:id - Détails ressource
- ✅ PUT /resources/:id - Mise à jour avec nouvelle version
- ✅ DELETE /resources/:id - Soft delete
- ✅ POST /resources/:id/access - Gestion permissions
- ✅ GET /resources/:id/versions - Historique versions

#### **3. test-events.js** - Tests CRUD Events

- ✅ POST /events - Création événements
- ✅ POST /events/:id/rsvp - Gestion RSVP
- ✅ GET /events/:id - Détails avec RSVP count
- ✅ GET /events/all - Liste événements
- ✅ PUT /events/:id - Mise à jour
- ✅ DELETE /events/:id - Soft delete
- ✅ Tests RSVP (attending/maybe/declined)

#### **4. test-notifications.js** - Tests CRUD Notifications

- ✅ POST /notifications - Création notifications
- ✅ GET /notifications/all - Liste notifications
- ✅ GET /notifications/:id - Détails
- ✅ PUT /notifications/:id - Marquer comme lue
- ✅ DELETE /notifications/:id - Suppression
- ⚠️ Note: Module désactivé (routes commentées dans app.js)

#### **5. test-middlewares.js** - Tests Middlewares

- ✅ authenticate.js - JWT validation (401 si invalid)
- ✅ validate.middleware.js - Joi validation
- ✅ checkResourceAccess.middleware.js - Permissions ressources
- ✅ checkEventAccess.middleware.js - Permissions événements
- ✅ Tests soft delete, créateur accès auto, etc.

#### **6. test-utils.js** - Tests Utilitaires

- ✅ response.js - Format standardisé { response, data }
- ✅ generateToken.js - Génération JWT
- ✅ Cohérence réponses API
- ✅ Status codes appropriés
- ✅ Messages en français

---

### 📄 **Fichiers REST (REST Client VS Code)**

#### **events-rsvp-tests.rest**

Extension VS Code REST Client

- ✅ Interface visuelle avec boutons "Send Request"
- ✅ Highlighting syntaxique
- ✅ Historique des requêtes

#### **api-tests.rest**

Tests généraux API

- ✅ Tests resources basiques
- ✅ Tests validations

---

### 🔧 **Scripts Bash**

#### **events-rsvp-examples.sh**

Script automatisé complet

- ✅ Tous les tests en une seule exécution
- ✅ Gestion des variables
- ✅ Affichage coloré
- ✅ Idéal pour l'intégration CI/CD

---

### 📦 **Postman Collection** (postman/)

Collection Postman complète

- ✅ Interface graphique
- ✅ Gestion des environnements
- ✅ Tests automatisés

---

## 🚀 Démarrage Rapide - Tests JavaScript

### Étape 1: Lancer le serveur

```bash
# Terminal 1 - À la racine du projet
npm start
```

Vous devriez voir:

```bash
Serveur lancé sur le port http://localhost:8000
Connection à MongoDB réussi
```

### Étape 2: Exécuter les tests

#### **Option A: Test individuel**

```bash
# Terminal 2 - À la racine du projet

# Tests Users (sans authentification JWT)
node test/test-users.js

# Tests Resources (avec JWT)
node test/test-resources.js

# Tests Events (avec JWT)
node test/test-events.js

# Tests Notifications (vérifier si module activé)
node test/test-notifications.js

# Tests Middlewares
node test/test-middlewares.js

# Tests Utils
node test/test-utils.js
```

#### **Option B: Tous les tests**

```bash
# Créer un script pour exécuter tous les tests
# test/run-all-tests.js

import { runAllTests as testUsers } from './test-users.js';
import { runAllTests as testResources } from './test-resources.js';
import { runAllTests as testEvents } from './test-events.js';
import { runAllTests as testMiddlewares } from './test-middlewares.js';
import { runAllTests as testUtils } from './test-utils.js';

async function runAllTests() {
  await testUsers();
  await testResources();
  await testEvents();
  await testMiddlewares();
  await testUtils();
}

runAllTests();
```

Puis exécuter :

```bash
node test/run-all-tests.js
```

### Étape 3: Interpréter les résultats

Les tests affichent des résultats colorés :

```bash
✅ PASS - Test réussi
   Détails du succès

❌ FAIL - Test échoué
   Raison de l'échec
```

**Exemple de sortie :**

```bash
🚀 Démarrage des tests CRUD - Users

📡 Base URL: http://localhost:8000/api/v1
============================================================

📋 Test Suite 1: POST /user/add

✅ PASS - Création utilisateur avec champs requis
   ID: 6968ae91a4c836f76d3fb778
✅ PASS - Validation échoue sans birthdate
   400 Bad Request attendu
✅ PASS - Email duplicate rejeté
   400 Bad Request attendu

============================================================
✅ Tests terminés avec succès
============================================================
```

---

## 🎯 Tests avec REST Client (VS Code)

### Installation de l'extension

1. Ouvrir VS Code
2. Aller à **Extensions** (Ctrl+Shift+X)
3. Rechercher "REST Client"
4. Cliquer "Install" sur l'extension de Huachao Mao

### 1. Créer un événement

POST {{baseUrl}}/events
Content-Type: application/json

{
"title": "Mon événement",
"start_date": "2024-12-15T09:00:00Z",
"end_date": "2024-12-15T17:00:00Z",
"location": "Paris",
"location_type": "physical",
"creator_id": "{{userId}}"
}

````bash

**Résultat attendu:**
- Status: 201 Created
- Response contient l'événement créé

---

## 🎯 Scénarios de Test Complets

### Scénario 1: Créer un événement et gérer les RSVP

```bash
# 1. Créer un événement
POST /api/v1/events
{
  "title": "Team Meeting",
  "start_date": "2024-12-20T14:00:00Z",
  "end_date": "2024-12-20T16:00:00Z",
  "location": "Salle A",
  "location_type": "physical",
  "creator_id": "USER_A_ID"
}
→ Récupérer event._id

# 2. Répondre "attending" (créateur)
POST /api/v1/events/{event_id}/rsvp
{
  "user_id": "USER_A_ID",
  "rsvp_status": "attending"
}
→ Status: 201

# 3. Répondre "attending" (USER_B)
POST /api/v1/events/{event_id}/rsvp
{
  "user_id": "USER_B_ID",
  "rsvp_status": "attending"
}
→ Status: 201

# 4. Répondre "maybe" (USER_C)
POST /api/v1/events/{event_id}/rsvp
{
  "user_id": "USER_C_ID",
  "rsvp_status": "maybe"
}
→ Status: 201

# 5. Vérifier les statistiques
GET /api/v1/events/{event_id}
→ rsvp_count: { attending: 2, maybe: 1, declined: 0 }

# 6. USER_C change d'avis
POST /api/v1/events/{event_id}/rsvp
{
  "user_id": "USER_C_ID",
  "rsvp_status": "declined"
}
→ Status: 200 (update)

# 7. Vérifier les statistiques mises à jour
GET /api/v1/events/{event_id}
→ rsvp_count: { attending: 2, maybe: 0, declined: 1 }
````

---

## ✅ Points de Vérification

### Création d'événement

- [ ] Status code: 201
- [ ] Champ `event._id` présent
- [ ] Champ `creatorEventAccess` présent
- [ ] Créateur a accès `admin` automatique

### RSVP - Création

- [ ] Status code: 201
- [ ] `rsvp_status` bien défini
- [ ] `responded_at` est défini
- [ ] Unique par (event, user)

### RSVP - Mise à jour

- [ ] Status code: 200
- [ ] `rsvp_status` changé
- [ ] `responded_at` mis à jour
- [ ] Pas de doublon créé

### GET événement

- [ ] Status code: 200
- [ ] `creator` contient firstname et lastname
- [ ] `rsvp_count` contient les bonnes valeurs
- [ ] `resources` sont populés correctement
- [ ] Format de réponse exact

---

## 🔍 Validation des Réponses

### Format attendu pour GET /events/:id

```json
{
  "response": "string",
  "data": {
    "id": "ObjectId",
    "title": "string",
    "creator": {
      "id": "ObjectId",
      "firstname": "string",
      "lastname": "string"
    },
    "rsvp_count": {
      "attending": 0,
      "maybe": 0,
      "declined": 0
    },
    "resources": [
      {
        "id": "ObjectId",
        "title": "string",
        "resource_type": "string"
      }
    ]
  }
}
```

### Codes d'erreur à tester

| Code | Cas de Test                          |
| ---- | ------------------------------------ |
| 201  | Création réussie (RSVP)              |
| 200  | Mise à jour réussie                  |
| 400  | Validation échouée (dates invalides) |
| 401  | Token manquant (GET :id)             |
| 403  | Pas d'accès à l'événement            |
| 404  | Événement non trouvé                 |
| 500  | Erreur serveur                       |

---

## � Structure des Tests JavaScript

### Architecture des fichiers de test

Tous les fichiers de test suivent la même structure :

```javascript
// 1. Configuration et imports
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
// ...

// 2. Utilitaires de test
function logTest(testName, passed, details) { ... }
async function request(method, endpoint, body, token) { ... }

// 3. Test Suites - Une fonction par endpoint/fonctionnalité
async function testCreateResource() {
  console.log("\n📋 Test Suite 1: POST /resources\n");

  // Test 1.1: Cas nominal
  try {
    const result = await request("POST", "/resources", data);
    logTest("Test description", result.status === 201, "Details");
  } catch (error) {
    logTest("Test description", false, error.message);
  }

  // Test 1.2: Cas d'erreur
  // ...
}

// 4. Fonction principale d'exécution
async function runAllTests() {
  console.log("🚀 Démarrage des tests");
  await testCreateResource();
  await testGetResource();
  // ...
}

// 5. Export et exécution si direct
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}
export { runAllTests };
```

### Couverture des tests par module

#### **test-users.js** - 18 tests

- ✅ 4 tests POST /add (validation, champs requis/optionnels, duplicates)
- ✅ 2 tests GET /all (liste, soft delete)
- ✅ 3 tests GET /find/:id (existant, inexistant, invalide)
- ✅ 4 tests PUT /update (champs autorisés, password exclu, email exclu, role)
- ✅ 3 tests DELETE (soft delete, exclusion GET /all, 404)
- ✅ 2 tests validation (birthdate requis, email valide)

#### **test-resources.js** - 22 tests

- ✅ 4 tests POST /resources (création, validation type, hiérarchie, publique)
- ✅ 2 tests GET /all (liste, soft delete)
- ✅ 2 tests GET /:id (existant, inexistant)
- ✅ 3 tests POST /:id/access (view, edit upsert, validation)
- ✅ 2 tests PUT /:id (mise à jour, versionnage)
- ✅ 2 tests GET /:id/versions (liste, ordre)
- ✅ 2 tests DELETE /:id (soft delete, 404 après delete)

#### **test-events.js** - 19 tests

- ✅ 4 tests POST /events (création, validation, virtuel, privé)
- ✅ 4 tests POST /:id/rsvp (attending, mise à jour, declined, validation)
- ✅ 3 tests GET /:id (détails, rsvp_count, creator populated)
- ✅ 2 tests GET /all (liste, soft delete)
- ✅ 2 tests PUT /:id (titre, status)
- ✅ 2 tests DELETE /:id (soft delete, 404)

#### **test-middlewares.js** - 17 tests

- ✅ 6 tests authenticate (token valide/invalide/expiré/manquant/format/injection)
- ✅ 5 tests validate (données valides/invalides, champs manquants, enum, messages FR)
- ✅ 4 tests checkResourceAccess (créateur auto, publique, deleted, skip)
- ✅ 2 tests checkEventAccess (créateur auto, deleted)

#### **test-utils.js** - 14 tests

- ✅ 6 tests response.js (format, succès, erreur, 201, 400, messages FR)
- ✅ 6 tests generateToken.js (JWT_SECRET, génération, vérification, expiration, usage, rejet)
- ✅ 2 tests cohérence API (sendResponse partout, status codes)

#### **Total : 90 tests couvrant tous les endpoints et middlewares critiques**

---

## 🔍 Debugging et Développement

### Ajouter de nouveaux tests

Pour ajouter un test dans un fichier existant :

```javascript
// Dans la fonction testXXX correspondante
async function testCreateUser() {
  // ... tests existants ...

  // Nouveau test
  try {
    const userData = {
      /* ... */
    };
    const result = await request("POST", "/user/add", userData);

    if (result.status === 201) {
      logTest("Nouveau test description", true, "Détails du succès");
    } else {
      logTest("Nouveau test description", false, result.data.response);
    }
  } catch (error) {
    logTest("Nouveau test description", false, error.message);
  }
}
```

### Créer un nouveau fichier de test

1. Copier la structure d'un fichier existant
2. Modifier les imports si nécessaire
3. Créer les fonctions testXXX pour chaque endpoint
4. Ajouter à runAllTests()
5. Tester avec `node test/votre-fichier.js`

### Variables d'environnement requises

Les tests JavaScript utilisent le fichier `.env` :

```env
PORT=8000
MONGO_URI_LOCAL=mongodb://localhost:27017
DB_NAME=social_network_addons
JWT_SECRET=your_secret_key_here  # ⚠️ REQUIS pour tests
```

### Mode Debug

Pour débugger un test spécifique :

```javascript
// Ajouter des console.log
console.log("📊 Request body:", JSON.stringify(body, null, 2));
console.log("📊 Response:", JSON.stringify(data, null, 2));

// Ou utiliser le debugger Node.js
node --inspect-brk test/test-users.js
```

Puis dans VS Code :

1. F5 → "Attach to Node Process"
2. Sélectionner le process
3. Placer des breakpoints

---

## 🐛 Résolution de Problèmes

### Erreur: "Cannot connect to MongoDB"

```bash
# Vérifier que MongoDB est lancé
mongosh
# ou
docker run -d -p 27017:27017 mongo:latest
```

### Erreur: "JWT_SECRET not defined"

```bash
# Vérifier que .env contient JWT_SECRET
echo $JWT_SECRET  # Linux/Mac
echo %JWT_SECRET%  # Windows

# Si manquant, ajouter dans .env :
JWT_SECRET=your_secret_key_here
```

### Erreur: "Token invalid or expired"

```bash
# Les tokens dans les fichiers JS sont générés dynamiquement
# Vérifier que JWT_SECRET dans .env est correct

# Pour REST Client, générer nouveau token :
node src/utils/generateToken.js
```

### Erreur: "Event not found" / "Resource not found"

```bash
# Les tests créent leurs propres données
# Si échec, vérifier que :
# 1. Le serveur est lancé (npm start)
# 2. MongoDB est accessible
# 3. La base de données est accessible

# Vérifier connexion :
mongosh social_network_addons
db.users.find().limit(1)
```

### Tests échouent après modifications code

```bash
# 1. Vérifier les erreurs du serveur
npm start
# Regarder les logs d'erreur

# 2. Vérifier les middlewares
# Les tests vérifient authenticate, validate, etc.
# Si modifiés, adapter les tests

# 3. Nettoyer la base de test
mongosh social_network_addons
db.users.deleteMany({ email: /test/ })
db.resources.deleteMany({ title: /Test/ })
db.events.deleteMany({ title: /Test/ })
```

### Performance des tests

```bash
# Les tests sont séquentiels pour éviter les conflits
# Durée normale : 10-30 secondes par fichier

# Pour paralléliser (avancé) :
# Utiliser des bases de données différentes par test
# ou des collections différentes
```

---

## 📚 Ressources Supplémentaires

### Documentation API complète

- `README.md` - Documentation des endpoints
- `IMPLEMENTATION.md` - Détails d'implémentation
- `QUICKSTART.md` - Guide démarrage rapide

### Collections Postman

- `postman/Postman_Collection.json` - Collection complète
- `postman/POSTMAN_GUIDE.md` - Guide d'utilisation
- `postman/POSTMAN_QUICKSTART.md` - Démarrage rapide Postman

### Fichiers REST Client

- `test/api-tests.rest` - Tests généraux
- `test/events-rsvp-tests.rest` - Tests événements RSVP

### Scripts utilitaires

- `src/utils/generateToken.js` - Génération tokens JWT
- `test/generate-test-id.js` - Génération ObjectId MongoDB

---

## 📞 Support et Contribution

### Besoin d'aide ?

1. Vérifier cette documentation
2. Consulter les logs serveur (`npm start`)
3. Vérifier MongoDB (`mongosh`)
4. Examiner les tests existants pour des exemples

### Ajouter des tests

1. Suivre la structure existante
2. Utiliser `logTest()` pour affichage cohérent
3. Tester les cas nominaux ET d'erreur
4. Documenter les tests complexes

### Conventions de test

- ✅ Tester cas nominal en premier
- ✅ Tester validations (400)
- ✅ Tester authentification (401)
- ✅ Tester permissions (403)
- ✅ Tester ressources inexistantes (404)
- ✅ Tester soft delete
- ✅ Messages d'erreur clairs

---

**Dernière mise à jour :** 15 janvier 2026  
**Version :** 2.0.0 (ajout tests JavaScript automatisés)  
**Status :** ✅ Production-ready

```bash
# Assurez-vous que la combinaison (event, user) est unique
# Utiliser le même user_id pour faire plusieurs RSVP

POST /api/v1/events/{event_id}/rsvp
{
  "user_id": "USER_A_ID",  # Doit être le même à chaque fois
  "rsvp_status": "attending"
}
# Puis
{
  "user_id": "USER_A_ID",  # Même utilisateur
  "rsvp_status": "declined"
}
```

---

## 📊 Données de Test

### ObjectId de test valides

```bash
67404d6e107ce10c4153dfc3
67404d6e107ce10c4153dfc4
67404d6e107ce10c4153dfc5
67404d6e107ce10c4153dfc6
```

### Générer des ObjectId

```bash
# Avec Node.js
node -e "console.log(require('mongodb').ObjectId().toString())"

# Avec MongoDB shell
mongosh
ObjectId()
```

---

## 📈 Métriques de Test

Après les tests, vous devriez avoir:

- ✅ 1 événement créé
- ✅ 3-4 RSVP créés (avec différents statuts)
- ✅ Statistiques correctes
- ✅ Création de créateur avec accès admin automatique

---

## 🔄 Workflow Complet

```bash
1. npm start
   ↓
2. node src/utils/generateToken.js
   ↓
3. Ouvrir events-rsvp-tests.rest
   ↓
4. Remplacer @token et @userId
   ↓
5. Exécuter les tests un par un
   ↓
6. Vérifier chaque réponse
   ↓
7. Consulter EVENTS_RSVP_DOCUMENTATION.md si erreur
```

---

## 📚 Ressources

- **Documentation complète**: `EVENTS_RSVP_DOCUMENTATION.md`
- **Résumé des changements**: `UPDATES_SUMMARY.md`
- **Architecture API**: `README.md`
- **Guide Copilot**: `.github/copilot-instructions.md`

---

## 💡 Conseils

1. **Testez d'abord sans authentification**

   - GET /api/v1/events/all (pas d'auth requise)

2. **Puis testez avec authentification**

   - GET /api/v1/events/:id (auth requise)

3. **Puis les RSVP**

   - POST /api/v1/events/:id/rsvp

4. **Vérifiez les statistiques**

   - GET /api/v1/events/:id après chaque RSVP

5. **Testez les mises à jour**
   - Changer le rsvp_status du même utilisateur
   - Vérifier que responded_at est mis à jour

---

**Status:** ✅ Prêt pour tester
**Dernière mise à jour:** 15 janvier 2026
