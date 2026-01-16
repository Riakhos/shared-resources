# 📅 Gestion des Événements et RSVP

## Vue d'ensemble

Le système de gestion des événements inclut:

- **Création et gestion d'événements** (authentification requise)
- **Gestion des RSVP** (réponses d'invitation)
- **Statistiques de participation**
- **Ressources attachées aux événements**

**⚠️ Important** : `creator_id` est maintenant extrait automatiquement du token JWT. Ne pas inclure dans le body des requêtes.

---

## Modèle de Données

### Event (Événement)

```javascript
{
  _id: ObjectId,                    // ID unique MongoDB
  title: String (max 255),          // Titre de l'événement
  description: String (max 2000),   // Description détaillée
  start_date: Date,                 // Date/heure de début
  end_date: Date,                   // Date/heure de fin (doit être > start_date)
  location: String (max 500),       // Lieu physique (requis si location_type != "virtual")
  location_type: Enum,              // "physical" | "virtual" | "hybrid"
  max_participants: Number,          // Nombre max de participants
  is_private: Boolean,              // false = public, true = privé
  status: Enum,                     // "draft" | "published" | "cancelled" | "completed"
  creator_id: ObjectId,             // Référence à User
  resources: [ObjectId],            // Tableau de références Resource
  group_id: Number,                 // ID du groupe optionnel
  createdAt: Date,                  // Créé automatiquement
  updatedAt: Date                   // Mis à jour automatiquement
}
```

### EventAccess (RSVP + Droits d'accès)

```javascript
{
  _id: ObjectId,                    // ID unique MongoDB
  event: ObjectId,                  // Référence à Event (index)
  user: ObjectId,                   // Référence à User (index)
  access_type: Enum,               // "view" | "edit" | "admin" (droits d'accès)
  rsvp_status: Enum,               // "attending" | "maybe" | "declined" | "no_response"
  responded_at: Date | null,       // Date de réponse (auto-set si rsvp_status != "no_response")
  expires_at: Date | null,         // Expiration optionnelle
  createdAt: Date,                 // Créé automatiquement
  updatedAt: Date                  // Mis à jour automatiquement
}
```

**Index unique** : `(event, user)` → Un seul RSVP par utilisateur par événement
**Index secondaire** : `(event, rsvp_status)` → Pour compter les RSVP par statut

---

## Endpoints API

### 1. Créer un Événement

**Endpoint:** `POST /api/v1/events`

**Corps de la requête:**

```json
{
  "title": "Tech Conference 2024",
  "description": "Annual tech conference",
  "start_date": "2024-12-15T09:00:00Z",
  "end_date": "2024-12-15T17:00:00Z",
  "location": "Convention Center",
  "location_type": "physical",
  "max_participants": 100,
  "is_private": false,
  "status": "published",
  "creator_id": "67404d6e107ce10c4153dfc3",
  "resources": ["65e3f7c8d9b2a1234567890b"]
}
```

**Réponse (201 Created):**

```json
{
  "response": "Événement créé avec succès.",
  "data": {
    "event": { /* données complètes */ },
    "creatorEventAccess": { /* accès admin créé automatiquement */ }
  }
}
```

**Notes:**

- `creator_id` doit être un ObjectId MongoDB valide (24 caractères hexa)
- `location` est obligatoire si `location_type` est "physical" ou "hybrid"
- Crée automatiquement un `EventAccess` avec `access_type: "admin"` et `rsvp_status: "attending"` pour le créateur
- `resources` est optionnel (tableau d'ObjectId de ressources)

---

### 2. Obtenir tous les Événements

**Endpoint:** `GET /api/v1/events/all`

**Réponse (200 OK):**

```json
{
  "response": "Liste des événements récupérée.",
  "data": [
    {
      "_id": "65e3f7c8d9b2a1234567890a",
      "title": "Tech Conference 2024",
      ...
    }
  ]
}
```

---

### 3. Obtenir un Événement avec Détails et RSVP

**Endpoint:** `GET /api/v1/events/:id`

**Headers requis:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Réponse (200 OK):**

```json
{
  "response": "Événement récupéré avec succès.",
  "data": {
    "id": "65e3f7c8d9b2a1234567890a",
    "title": "Tech Conference 2024",
    "description": "Annual tech conference",
    "start_date": "2024-12-15T09:00:00Z",
    "end_date": "2024-12-15T17:00:00Z",
    "location": "Convention Center",
    "location_type": "physical",
    "max_participants": 100,
    "is_private": false,
    "status": "published",
    "creator": {
      "id": "67404d6e107ce10c4153dfc3",
      "firstname": "John",
      "lastname": "Doe"
    },
    "rsvp_count": {
      "attending": 45,
      "maybe": 12,
      "declined": 3
    },
    "resources": [
      {
        "id": "65e3f7c8d9b2a1234567890b",
        "title": "Schedule.pdf",
        "resource_type": "document"
      }
    ]
  }
}
```

**Notes:**

- Nécessite authentification JWT
- Populate automatiquement le `creator_id` avec firstname/lastname
- Populate les `resources` avec title et resource_type
- `rsvp_count` est calculé via agrégation MongoDB

---

### 4. Créer ou Mettre à Jour un RSVP

**Endpoint:** `POST /api/v1/events/:id/rsvp`

**Headers requis:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Corps de la requête:**

```json
{
  "user_id": "67404d6e107ce10c4153dfc4",
  "rsvp_status": "attending"
}
```

**Statuts RSVP disponibles:**

| Statut        | Signification           |
|---------------|-------------------------|
| `attending`   | Je participe            |
| `maybe`       | Peut-être               |
| `declined`    | Je ne participe pas     |
| `no_response` | Pas de réponse (défaut) |

**Réponse (201 Created ou 200 Updated):**

```json
{
  "response": "RSVP créé avec succès.",
  "data": {
    "_id": "65e3f7c8d9b2a1234567890c",
    "event": "65e3f7c8d9b2a1234567890a",
    "user": "67404d6e107ce10c4153dfc4",
    "access_type": "view",
    "rsvp_status": "attending",
    "responded_at": "2024-12-10T14:30:00Z",
    "createdAt": "2024-12-10T14:30:00Z",
    "updatedAt": "2024-12-10T14:30:00Z"
  }
}
```

**Comportement:**

- Si le RSVP n'existe pas → création (201)
- Si le RSVP existe → mise à jour (200)
- `responded_at` est auto-défini si le statut change
- Les événements non-privés sont accessibles sans accès préalable

---

### 5. Mettre à Jour un Événement

**Endpoint:** `PUT /api/v1/events/:id`

**Headers requis:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Corps de la requête:**

```json
{
  "title": "Tech Conference 2024 - Updated",
  "status": "published"
}
```

**Réponse (200 OK):**

```json
{
  "response": "Événement mis à jour avec succès.",
  "data": { /* données mises à jour */ }
}
```

---

### 6. Supprimer un Événement

**Endpoint:** `DELETE /api/v1/events/:id`

**Headers requis:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Réponse (200 OK):**

```json
{
  "response": "Événement supprimé avec succès.",
  "data": null
}
```

---

## Workflow Typique

### Créer un événement et gérer les RSVP

```bash
# 1. Créer un événement
POST /api/v1/events
{
  "title": "Monthly Meetup",
  "start_date": "2024-12-20T18:00:00Z",
  "end_date": "2024-12-20T21:00:00Z",
  "location": "Coffee Shop",
  "location_type": "physical",
  "creator_id": "USER_A_ID"
}
# Réponse: event._id = EVENT_ID

# 2. Utilisateur A confirme sa participation
POST /api/v1/events/EVENT_ID/rsvp
{
  "user_id": "USER_A_ID",
  "rsvp_status": "attending"
}

# 3. Utilisateur B peut participer
POST /api/v1/events/EVENT_ID/rsvp
{
  "user_id": "USER_B_ID",
  "rsvp_status": "attending"
}

# 4. Utilisateur C peut participer
POST /api/v1/events/EVENT_ID/rsvp
{
  "user_id": "USER_C_ID",
  "rsvp_status": "maybe"
}

# 5. Obtenir les statistiques
GET /api/v1/events/EVENT_ID
# rsvp_count: { attending: 2, maybe: 1, declined: 0 }

# 6. Utilisateur C change d'avis
POST /api/v1/events/EVENT_ID/rsvp
{
  "user_id": "USER_C_ID",
  "rsvp_status": "declined"
}

# 7. Statistiques mises à jour
GET /api/v1/events/EVENT_ID
# rsvp_count: { attending: 2, maybe: 0, declined: 1 }
```

---

## Permissions et Accès

### Niveaux d'Accès

| Niveau  | Permissions                     |
|---------|---------------------------------|
| `view`  | Lecture seule                   |
| `edit`  | Lecture + modification          |
| `admin` | Tous les droits (créateur auto) |

**Règles:**

- **Créateur** = accès `admin` automatique
- **Événement public** = accès `view` pour tous
- **Événement privé** = accès explicite requis
- **RSVP** = crée automatiquement un accès `view`

---

## Validation des Données

### Schéma de Création d'Événement

```javascript
{
  title: String (requis, max 255)
  description: String (optionnel, max 2000)
  start_date: Date (requis)
  end_date: Date (requis, > start_date)
  location_type: "physical" | "virtual" | "hybrid" (requis)
  location: String (requis si physical/hybrid)
  max_participants: Number (optionnel, min 1)
  is_private: Boolean (défaut: false)
  status: "draft" | "published" | "cancelled" | "completed" (défaut: draft)
  creator_id: ObjectId (requis)
  resources: ObjectId[] (optionnel)
  group_id: Number (optionnel)
}
```

### Schéma de Création de RSVP

```javascript
{
  user_id: ObjectId (requis)
  rsvp_status: "attending" | "maybe" | "declined" | "no_response" (défaut: no_response)
}
```

---

## Gestion des Erreurs

### 400 Bad Request

```json
{
  "response": "Erreur de validation.",
  "data": {
    "errors": ["end_date doit être après start_date"]
  }
}
```

### 401 Unauthorized

```json
{
  "response": "Non authentifié.",
  "data": { "error": "Token manquant ou invalide" }
}
```

### 403 Forbidden

```json
{
  "response": "Vous n'avez pas accès à cet événement.",
  "data": null
}
```

### 404 Not Found

```json
{
  "response": "Événement non trouvé.",
  "data": null
}
```

### 500 Internal Server Error

```json
{
  "response": "Erreur serveur lors de la création de l'événement.",
  "data": { "error": "Message d'erreur détaillé" }
}
```

---

## Cas d'Usage Courants

### 1. Afficher un événement avec le nombre de participants

```javascript
// GET /api/v1/events/EVENT_ID retourne:
{
  rsvp_count: {
    attending: 45,
    maybe: 12,
    declined: 3
  }
  // Total participants = 45 + 12 + 3 = 60
}
```

### 2. Filtrer les événements par participation

Côté client, implémenter un filtre:

```javascript
const allEvents = await fetch('/api/v1/events/all');
const myEvents = allEvents.filter(event => 
  event.rsvp_count.attending > 0
);
```

### 3. Mettre à jour le statut RSVP

```javascript
// Si utilisateur clique sur "Maybe", mettre à jour:
POST /api/v1/events/EVENT_ID/rsvp
{
  "user_id": "USER_ID",
  "rsvp_status": "maybe"
}
// responds_at est auto-défini à la date actuelle
```

---

## À Implémenter (Prochaines Étapes)

- [ ] Pagination pour la liste des événements
- [ ] Filtrage par date, statut, créateur
- [ ] Recherche full-text sur titre/description
- [ ] Gestion des invitations par email
- [ ] Notifications pour les changements de RSVP
- [ ] Export des participants en CSV
- [ ] QR code pour l'événement
- [ ] Intégration calendrier (iCal export)

---

## Notes Importantes

### Virtuals et Population

Le modèle Event inclut automatiquement:

- Population du `creator_id` avec `firstname` et `lastname`
- Population des `resources` avec `title` et `resource_type`

Cela se fait automatiquement via le middleware de pré-recherche:

```javascript
EventSchema.pre(/^find/, function () {
  this.populate("creator_id", "firstname lastname")
     .populate("resources", "title resource_type");
});
```

### Agrégation RSVP

Les statistiques `rsvp_count` sont calculées dynamiquement via agrégation MongoDB:

```javascript
db.eventaccesses.aggregate([
  { $match: { event: ObjectId("...") } },
  { $group: { _id: "$rsvp_status", count: { $sum: 1 } } }
])
```

Cela garantit que les chiffres sont toujours à jour sans stocker de cache.

---

## Test avec REST Client

Utiliser le fichier `test/events-rsvp-tests.rest` pour tester tous les endpoints avec VS Code REST Client.
