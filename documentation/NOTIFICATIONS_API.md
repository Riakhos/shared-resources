# 📧 Notifications API Documentation

## Vue d'ensemble

L'API Notifications gère la création, la consultation et le suivi des notifications utilisateur avec les fonctionnalités suivantes :

- **Création** de notifications avec types standardisés
- **Pagination** et comptage (total, non-lues)
- **Marquer comme lue** avec timestamp `read_at`
- **Soft delete** avec timestamp `deleted_at`
- **Expiration automatique** (cleanup des notifications expires)
- **Métadonnées flexibles** (événements, ressources, infos additionnelles)

---

## Endpoints

### Base URL

```bash
http://localhost:8000/api/v1
```

---

## 1. POST /notifications - Créer une notification

**Description:** Crée une nouvelle notification

**Authentification:** ❌ Non requise

**Corps de la requête:**

```json
{
  "type": "event_update | event_reminder | rsvp_update | resource_shared (requis)",
  "title": "string (requis, max 255)",
  "content": "string (requis, max 2000)",
  "priority": "low | medium | high (optionnel, défaut: medium)",
  "recipient_id": "ObjectId (requis, ref User)",
  "sender_id": "ObjectId (optionnel, ref User)",
  "relation_id": "ObjectId (optionnel, ref User)",
  "action_url": "string (optionnel, max 1000)",
  "expires_at": "Date ISO (optionnel)",
  "metadata": {
    "event_id": "ObjectId (optionnel, ref Event)",
    "resource_id": "ObjectId (optionnel, ref Resource)",
    "change_type": "string (optionnel)",
    "additional_info": "object (optionnel)"
  }
}
```

**Exemple de requête:**

```bash
curl -X POST http://localhost:8000/api/v1/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "type": "resource_shared",
    "title": "Nouvelle ressource partagée",
    "content": "Une ressource vous a été partagée par Jean Dupont",
    "priority": "medium",
    "recipient_id": "507f1f77bcf86cd799439012",
    "sender_id": "507f1f77bcf86cd799439013",
    "action_url": "/resources/507f1f77bcf86cd799439014",
    "metadata": {
      "resource_id": "507f1f77bcf86cd799439014",
      "change_type": "shared"
    }
  }'
```

**Réponse succès (201):**

```json
{
  "success": true,
  "message": "Notification créée avec succès.",
  "data": {
    "_id": "676a1e9b5c8f3d4a2b1e9c7d",
    "type": "resource_shared",
    "title": "Nouvelle ressource partagée",
    "content": "Une ressource vous a été partagée par Jean Dupont",
    "priority": "medium",
    "recipient_id": "507f1f77bcf86cd799439012",
    "sender_id": "507f1f77bcf86cd799439013",
    "read": false,
    "read_at": null,
    "deleted_at": null,
    "action_url": "/resources/507f1f77bcf86cd799439014",
    "expires_at": null,
    "metadata": {
      "resource_id": "507f1f77bcf86cd799439014",
      "change_type": "shared",
      "additional_info": {}
    },
    "createdAt": "2026-01-16T10:30:00.000Z",
    "updatedAt": "2026-01-16T10:30:00.000Z"
  }
}
```

**Erreurs:**

- `400 Bad Request` - Validation échouée
- `500 Internal Server Error` - Erreur serveur

---

## 2. GET /notifications - Récupérer les notifications

**Description:** Récupère les notifications avec pagination, exclusion des soft-deleted

**Authentification:** ❌ Non requise

**Query Parameters:**

```bash
?page=1&limit=10
```

- `page`: Numéro de page (défaut: 1, min: 1)
- `limit`: Nombre par page (défaut: 10, min: 1, max: 50)

**Exemple de requête:**

```bash
curl "http://localhost:8000/api/v1/notifications?page=1&limit=10"
```

**Réponse succès (200):**

```json
{
  "success": true,
  "message": "Notifications récupérées avec succès.",
  "data": {
    "total": 25,
    "unread": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "data": [
      {
        "_id": "676a1e9b5c8f3d4a2b1e9c7d",
        "type": "resource_shared",
        "title": "Nouvelle ressource partagée",
        "content": "Une ressource vous a été partagée",
        "priority": "medium",
        "read": false,
        "read_at": null,
        "deleted_at": null,
        "recipient_id": {
          "_id": "507f1f77bcf86cd799439012",
          "firstname": "Jean",
          "lastname": "Dupont"
        },
        "sender_id": {
          "_id": "507f1f77bcf86cd799439013",
          "firstname": "Alice",
          "lastname": "Martin"
        },
        "createdAt": "2026-01-16T10:30:00.000Z",
        "updatedAt": "2026-01-16T10:30:00.000Z"
      }
    ]
  }
}
```

**Caractéristiques:**

- Les notifications avec `deleted_at !== null` sont exclues
- Les notifications expirées (`expires_at` <= now) sont marquées comme supprimées automatiquement
- `unread` compte les notifications avec `read: false`
- `totalPages` = ceil(total / limit)
- Tri par `createdAt` descendant (plus récentes en premier)

---

## 3. PUT /notifications/:id/read - Marquer comme lue

**Description:** Marque une notification comme lue et définit `read_at`

**Authentification:** ❌ Non requise

**Paramètres URL:**

- `id`: ObjectId de la notification

**Exemple de requête:**

```bash
curl -X PUT http://localhost:8000/api/v1/notifications/676a1e9b5c8f3d4a2b1e9c7d/read
```

**Réponse succès (200):**

```json
{
  "success": true,
  "message": "Notification marquée comme lue avec succès.",
  "data": {
    "id": "676a1e9b5c8f3d4a2b1e9c7d",
    "read": true,
    "read_at": "2026-01-16T11:00:00.000Z",
    "updated_at": "2026-01-16T11:00:00.000Z"
  }
}
```

**Champs de réponse:**

- `id`: ObjectId de la notification
- `read`: true
- `read_at`: Timestamp ISO 8601 quand marquée comme lue
- `updated_at`: Timestamp ISO 8601 de la mise à jour

**Erreurs:**

- `404 Not Found` - Notification inexistante
- `500 Internal Server Error` - Erreur serveur

---

## 4. DELETE /notifications/:id - Supprimer (Soft Delete)

**Description:** Marque une notification comme supprimée (soft delete) via `deleted_at`

**Authentification:** ❌ Non requise

**Paramètres URL:**

- `id`: ObjectId de la notification

**Exemple de requête:**

```bash
curl -X DELETE http://localhost:8000/api/v1/notifications/676a1e9b5c8f3d4a2b1e9c7d
```

**Réponse succès (200):**

```json
{
  "success": true,
  "message": "Notification supprimée avec succès.",
  "data": {
    "id": "676a1e9b5c8f3d4a2b1e9c7d",
    "deleted_at": "2026-01-16T11:05:00.000Z"
  }
}
```

**Caractéristiques:**

- Soft delete : la notification n'est pas physiquement supprimée, mais marquée avec `deleted_at`
- La notification n'apparaît plus dans GET /notifications
- Les notifications supprimées peuvent être récupérées directement si l'ID est connu (pas de restriction en GET by ID)

**Erreurs:**

- `404 Not Found` - Notification inexistante
- `500 Internal Server Error` - Erreur serveur

---

## Cleanup Automatique des Notifications Expirées

**Déclenchement:** Chaque appel à GET /notifications

**Logique:**

```javascript
// Toutes les notifications avec expires_at <= now et deleted_at == null
// sont marquées comme supprimées (deleted_at = now)
await Notification.updateMany(
  {
    expires_at: { $lte: new Date(), $ne: null },
    deleted_at: null
  },
  { deleted_at: new Date() }
);
```

**Exemple:**

1. Créer notification avec `expires_at: "2026-01-16T10:00:00Z"` à 09:00
2. Appeler GET /notifications à 10:30
3. La notification est automatiquement marquée avec `deleted_at: "2026-01-16T10:30:00Z"`
4. Elle n'apparaît plus dans les résultats

---

## Modèle de Données

### Notification Schema

```javascript
{
  type: {
    type: String,
    enum: ["event_update", "event_reminder", "rsvp_update", "resource_shared"],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  recipient_id: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  sender_id: {
    type: ObjectId,
    ref: "User",
    default: null
  },
  relation_id: {
    type: ObjectId,
    ref: "User",
    default: null
  },
  read: {
    type: Boolean,
    default: false
  },
  read_at: {
    type: Date,
    default: null
  },
  deleted_at: {
    type: Date,
    default: null
  },
  expires_at: {
    type: Date,
    default: null
  },
  action_url: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: null
  },
  metadata: {
    event_id: { type: ObjectId, ref: "Event", default: null },
    resource_id: { type: ObjectId, ref: "Resource", default: null },
    change_type: { type: String, default: null },
    additional_info: { type: Mixed, default: {} }
  },
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Indexes

- `expires_at`: Pour optimiser cleanup
- `deleted_at`: Pour filtrer soft-deleted
- `expires_at, deleted_at`: Composite pour cleanup performant

---

## Validation Joi

### Schema POST /notifications

```javascript
{
  type: Joi.string().valid("event_update", "event_reminder", "rsvp_update", "resource_shared").required(),
  title: Joi.string().trim().max(255).required(),
  content: Joi.string().trim().max(2000).required(),
  priority: Joi.string().valid("low", "medium", "high").default("medium"),
  recipient_id: Joi.string().custom(objectId).required(),
  sender_id: Joi.string().custom(objectId).allow(null),
  relation_id: Joi.string().custom(objectId).allow(null),
  action_url: Joi.string().trim().max(1000).allow(null),
  expires_at: Joi.date().iso().allow(null),
  metadata: Joi.object({
    event_id: Joi.string().custom(objectId).allow(null),
    resource_id: Joi.string().custom(objectId).allow(null),
    change_type: Joi.string().allow(null),
    additional_info: Joi.object().unknown(true)
  })
}
```

---

## Codes de Statut HTTP

| Code | Signification             |
|------|---------------------------|
| 200  | Succès (GET, PUT, DELETE) |
| 201  | Créé (POST)               |
| 400  | Validation échouée        |
| 404  | Non trouvé                |
| 500  | Erreur serveur            |

---

## Exemples Complets

### 1. Créer et marquer comme lue

```bash
# Créer
curl -X POST http://localhost:8000/api/v1/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "type": "event_update",
    "title": "Événement mis à jour",
    "content": "L'\''événement \"Conférence 2026\" a été reporté",
    "priority": "high",
    "recipient_id": "507f1f77bcf86cd799439012",
    "sender_id": "507f1f77bcf86cd799439013",
    "metadata": {
      "event_id": "507f1f77bcf86cd799439014",
      "change_type": "date_change"
    }
  }'

# Réponse: { "data": { "_id": "676a1e9b5c8f3d4a2b1e9c7d", ... } }

# Marquer comme lue
curl -X PUT http://localhost:8000/api/v1/notifications/676a1e9b5c8f3d4a2b1e9c7d/read
```

### 2. Paginer et filtrer non-lues

```bash
# Page 2, 20 par page
curl "http://localhost:8000/api/v1/notifications?page=2&limit=20"

# Les non-lues sont comptées dans "unread"
# { "data": { "total": 50, "unread": 12, "page": 2, ... } }
```

### 3. Créer avec expiration

```bash
# Expiration dans 7 jours
curl -X POST http://localhost:8000/api/v1/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "type": "event_reminder",
    "title": "Rappel d'\''événement",
    "content": "N'\''oubliez pas l'\''événement demain",
    "recipient_id": "507f1f77bcf86cd799439012",
    "expires_at": "2026-01-23T10:30:00Z"
  }'

# Après le 2026-01-23 10:30, GET /notifications ne l'inclura plus
```

---

## Cas d'Erreur

### Type invalide (400)

```json
{
  "success": false,
  "message": "Erreur de validation.",
  "data": {
    "errors": ["Le type doit être event_update, event_reminder, rsvp_update ou resource_shared"]
  }
}
```

### Recipient ID invalide (400)

```json
{
  "success": false,
  "message": "Erreur de validation.",
  "data": {
    "errors": ["recipient_id doit être un ObjectId valide"]
  }
}
```

### Notification inexistante (404)

```json
{
  "success": false,
  "message": "Notification non trouvée.",
  "data": null
}
```

---

## Notes d'Implémentation

1. **Soft Delete**: Les notifications ne sont jamais physiquement supprimées, elles sont marquées avec `deleted_at`
2. **Cleanup Automatique**: S'exécute à chaque GET /notifications pour maintenir une liste propre
3. **Timestamps**: Tous les champs de temps (read_at, deleted_at, expires_at) utilisent le format ISO 8601
4. **Indexes**: Des indexes sont créés pour optimiser les requêtes de filtrage et de cleanup
5. **Populate**: Les réponses GET incluent les informations des utilisateurs et des entités référencées
6. **Réponse Minimale**: PUT /notifications/:id/read retourne uniquement (id, read, read_at, updated_at) pour une réponse légère
