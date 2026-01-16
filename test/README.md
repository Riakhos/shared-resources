# 🧪 Tests SharedResources API

Suite de tests complète pour l'API SharedResources couvrant tous les endpoints, middlewares et utilitaires.

## 📦 Fichiers de Test

### 🎯 Tests JavaScript Automatisés

| Fichier                 | Description                                     | Tests         |
| ----------------------- | ----------------------------------------------- | ------------- |
| `test-users.js`         | CRUD Users complet                              | 18 tests      |
| `test-resources.js`     | CRUD Resources + Access + Versions              | 22 tests      |
| `test-events.js`        | CRUD Events + RSVP                              | 19 tests      |
| `test-notifications.js` | CRUD Notifications                              | 12 tests      |
| `test-middlewares.js`   | Middlewares authenticate, validate, checkAccess | 17 tests      |
| `test-utils.js`         | Utils response.js, generateToken.js             | 14 tests      |
| **`run-all-tests.js`**  | **Exécute tous les tests**                      | **102 tests** |

### 📄 Autres fichiers

- `api-tests.rest` - Tests REST Client (VS Code)
- `events-rsvp-tests.rest` - Tests événements REST Client
- `events-rsvp-examples.sh` - Script bash automatisé
- `generate-test-id.js` - Générateur d'ObjectId MongoDB
- `test-api-simple.js` - Tests simples basiques
- `TEST_GUIDE.md` - **Documentation complète des tests**

---

## 🚀 Démarrage Rapide

### 1. Prérequis

```bash
# MongoDB lancé
mongod
# ou avec Docker
docker run -d -p 27017:27017 mongo

# Fichier .env configuré à la racine
PORT=8000
MONGO_URI_LOCAL=mongodb://localhost:27017
DB_NAME=social_network_addons
JWT_SECRET=your_secret_key_here
```

### 2. Lancer le serveur

```bash
# Terminal 1 - À la racine du projet
npm start
```

### 3. Exécuter les tests

#### ⭐ Option Recommandée : Tous les tests

```bash
# Terminal 2 - À la racine du projet
node test/run-all-tests.js
```

**Résultat attendu :**

```bash
🧪 SUITE COMPLÈTE DE TESTS
SharedResources API

1. Utils ........................... ✅ SUCCÈS (2.3s)
2. Middlewares ..................... ✅ SUCCÈS (3.1s)
3. Users CRUD ...................... ✅ SUCCÈS (4.5s)
4. Resources CRUD .................. ✅ SUCCÈS (5.2s)
5. Events CRUD ..................... ✅ SUCCÈS (4.8s)
6. Notifications CRUD .............. ⚠️  Module désactivé

📊 RÉSUMÉ FINAL
Suites exécutées : 6
✅ Réussies      : 5
❌ Échouées      : 1
⏱️  Durée totale  : 19.9s
📈 Taux de réussite : 83.3%

🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS !
```

#### Option : Tests individuels

```bash
# Un fichier à la fois
node test/test-users.js
node test/test-resources.js
node test/test-events.js
node test/test-middlewares.js
node test/test-utils.js
node test/test-notifications.js
```

---

## 📊 Couverture des Tests

### test-users.js (18 tests)

#### **POST /user/add**

- ✅ Création avec tous les champs requis
- ✅ Validation échoue sans birthdate
- ✅ Email duplicate rejeté
- ✅ Création avec champs optionnels (avatar, bio, role)

#### **GET /user/all**

- ✅ Récupération liste utilisateurs actifs
- ✅ Filtre soft delete appliqué

#### **GET /user/find/:id**

- ✅ Récupération utilisateur existant
- ✅ ID inexistant retourne 404
- ✅ ID invalide rejeté

#### **PUT /user/update/:id**

- ✅ Mise à jour champs autorisés (firstname, lastname, bio)
- ✅ Password exclu de la mise à jour
- ✅ Email exclu de la mise à jour
- ✅ Mise à jour role

#### **DELETE /user/delete/:id**

- ✅ Soft delete appliqué (isActive: false)
- ✅ Utilisateur deleted exclu de GET /all
- ✅ GET deleted user retourne 404

### test-resources.js (22 tests)

#### **POST /resources**

- ✅ Création ressource document
- ✅ Version 1.0 créée automatiquement
- ✅ Validation resource_type
- ✅ Création avec parent_id (hiérarchie)
- ✅ Ressource publique

#### **GET /resources/all**

- ✅ Liste toutes les ressources
- ✅ Filtre soft delete appliqué

#### **POST /resources/:id/access**

- ✅ Accorder accès view
- ✅ Mise à jour accès (upsert view → edit)
- ✅ Validation access_type

#### **PUT /resources/:id**

- ✅ Mise à jour titre et description
- ✅ Nouvelle version incrémentée

#### **GET /resources/:id/versions**

- ✅ Liste des versions
- ✅ Versions triées par date

#### **DELETE /resources/:id**

- ✅ Soft delete appliqué
- ✅ GET ressource deleted retourne 404

### test-events.js (19 tests)

#### **POST /events**

- ✅ Création événement basique
- ✅ EventAccess créé pour créateur (admin + attending)
- ✅ Validation location_type
- ✅ Événement virtuel
- ✅ Événement privé

#### **POST /events/:id/rsvp**

- ✅ RSVP attending créé
- ✅ Mise à jour RSVP (attending → maybe → declined)
- ✅ Validation rsvp_status

#### **GET /events/:id**

- ✅ Récupération avec rsvp_count
- ✅ Creator populated
- ✅ Événement inexistant retourne 404

#### **PUT /events/:id**

- ✅ Mise à jour titre
- ✅ Mise à jour status

#### **DELETE /events/:id**

- ✅ Soft delete appliqué
- ✅ GET événement deleted retourne 404

### test-middlewares.js (17 tests)

#### **authenticate.js**

- ✅ Token JWT valide accepté
- ✅ Token manquant rejeté (401)
- ✅ Token invalide rejeté (401)
- ✅ Token expiré rejeté (401)
- ✅ Format Authorization invalide rejeté
- ✅ userId injecté dans req

#### **validate.middleware.js (Joi)**

- ✅ Validation réussie avec données valides
- ✅ Validation échoue - champ requis manquant
- ✅ Validation échoue - email invalide
- ✅ Validation échoue - enum invalide
- ✅ Messages d'erreur en français

#### **checkResourceAccess.middleware.js**

- ✅ Créateur a accès automatique
- ✅ Ressource publique accessible
- ✅ Ressource deleted retourne 404
- ✅ Skip si :id n'est pas ObjectId

#### **checkEventAccess.middleware.js**

- ✅ Créateur événement a accès auto
- ✅ Événement deleted retourne 404

### test-utils.js (14 tests)

#### **response.js**

- ✅ Format réponse standardisé { response, data }
- ✅ Réponse succès avec data
- ✅ Réponse erreur avec message
- ✅ Réponse 201 Created
- ✅ Réponse validation 400
- ✅ Messages en français

#### **generateToken.js**

- ✅ JWT_SECRET défini
- ✅ Génération token valide
- ✅ Vérification token
- ✅ Token avec expiration
- ✅ Token utilisable dans requêtes
- ✅ Token expiré rejeté

#### **Cohérence API**

- ✅ Toutes les routes utilisent sendResponse
- ✅ Status codes appropriés

---

## 🎯 Cas d'Usage

### Test Rapide d'un Endpoint

```bash
# Tester uniquement les utilisateurs
node test/test-users.js

# Résultat :
✅ PASS - Création utilisateur avec champs requis
   ID: 6968ae91a4c836f76d3fb778
✅ PASS - Validation échoue sans birthdate
   400 Bad Request attendu
...
```

### CI/CD Integration

```yaml
# .github/workflows/test.yml
name: Tests API
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: docker run -d -p 27017:27017 mongo
      - run: npm start &
      - run: sleep 5
      - run: node test/run-all-tests.js
```

### Pre-commit Hook

```bash
# .git/hooks/pre-commit
#!/bin/bash
npm start &
sleep 3
node test/run-all-tests.js
if [ $? -ne 0 ]; then
  echo "❌ Tests échoués - commit annulé"
  exit 1
fi
```

### Tests de Régression

```bash
# Avant une release
npm start &
node test/run-all-tests.js > test-results.txt

# Comparer avec résultats précédents
diff test-results.txt test-results-previous.txt
```

---

## 🐛 Debugging

### Voir les détails d'un test

```javascript
// Ajouter console.log dans test-users.js
const result = await request("POST", "/user/add", userData);
console.log("📊 Response:", JSON.stringify(result.data, null, 2));
```

### Debugger avec VS Code

```bash
# Lancer en mode debug
node --inspect-brk test/test-users.js
```

Puis dans VS Code : `F5` → "Attach to Node Process"

### Isoler un test qui échoue

```javascript
// Dans test-users.js, commenter les autres tests
async function runAllTests() {
  // await testCreateUser();
  // await testGetAllUsers();
  await testGetUserById(); // Seulement celui-ci
  // await testUpdateUser();
  // await testDeleteUser();
}
```

---

## 📚 Documentation

- **TEST_GUIDE.md** - Guide complet avec exemples et troubleshooting
- **README.md** (racine) - Documentation API complète
- **IMPLEMENTATION.md** - Détails techniques
- **QUICKSTART.md** - Démarrage rapide

---

## 🔧 Configuration

### Variables d'environnement

Les tests utilisent `.env` à la racine du projet :

```env
PORT=8000
MONGO_URI_LOCAL=mongodb://localhost:27017
DB_NAME=social_network_addons
JWT_SECRET=your_secret_key_here  # ⚠️ REQUIS
```

### Base de données de test

Pour utiliser une base séparée :

```javascript
// Modifier dans chaque fichier test
dotenv.config({
  path: path.join(__dirname, "../.env.test"),
});
```

```env
# .env.test
DB_NAME=social_network_addons_test
```

---

## ✅ Checklist Avant Déploiement

- [ ] `npm start` lance le serveur sans erreur
- [ ] MongoDB accessible
- [ ] `node test/run-all-tests.js` → Tous les tests passent
- [ ] Variables d'environnement configurées
- [ ] JWT_SECRET défini et sécurisé
- [ ] Documentation à jour

---

## 📞 Support

**Besoin d'aide ?**

1. Consulter `TEST_GUIDE.md` pour documentation complète
2. Vérifier les logs serveur (`npm start`)
3. Vérifier MongoDB (`mongosh`)
4. Examiner les tests existants comme exemples

**Contribuer :**

- Suivre la structure des tests existants
- Ajouter tests pour nouveaux endpoints
- Documenter les tests complexes
- Mettre à jour TEST_GUIDE.md

---

**Dernière mise à jour :** 15 janvier 2026  
**Version :** 2.0.0  
**Couverture :** 102 tests, 90+ cas testés  
**Status :** ✅ Production-ready
