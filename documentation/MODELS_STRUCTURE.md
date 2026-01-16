# 📊 Diagramme et Structure des Modèles

## 🏗️ Architecture des Modèles

```bash
┌─────────────────────────────────────────────────────────────┐
│                         EVENT                               │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (PK)                                          │
│ title: String (max 255)                          [Required] │
│ description: String (max 2000)                   [Optional] │
│ start_date: Date                                 [Required] │
│ end_date: Date (> start_date)                    [Required] │
│ location: String (max 500)                       [Required*]│
│ location_type: "physical|virtual|hybrid"         [Required] │
│ max_participants: Number                         [Optional] │
│ is_private: Boolean (default: false)             [Optional] │
│ status: "draft|published|cancelled|completed"    [Optional] │
│                                                              │
│ creator_id: ObjectId → User                      [Required] │
│ resources: [ObjectId] → Resource[]               [Optional] │
│ group_id: Number                                 [Optional] │
│                                                              │
│ createdAt: Date (auto)                                      │
│ updatedAt: Date (auto)                                      │
│                                                              │
│ Virtual: rsvp_count (computed)                              │
│   - attending: Number                                       │
│   - maybe: Number                                           │
│   - declined: Number                                        │
│                                                              │
│ Indexes:                                                    │
│   • (start_date, creator_id, status)                        │
└─────────────────────────────────────────────────────────────┘
         ↓                                    ↓
         │ creator_id                   resources[]
         │                               │
    ┌────▼──────────────┐           ┌────▼──────────────┐
    │ USER (referenced) │           │ RESOURCE (linked) │
    └──────────────────┘           └──────────────────┘
                                    (title, resource_type)
         ↓
    ┌────────────────────────────────────────────────┐
    │            EVENT_ACCESS (RSVP)                 │
    ├────────────────────────────────────────────────┤
    │ _id: ObjectId (PK)                             │
    │ event: ObjectId → Event              [Req,FK]  │
    │ user: ObjectId → User                [Req,FK]  │
    │                                                 │
    │ access_type: "view|edit|admin"       [Req]     │
    │ rsvp_status: "attending|maybe|                 │
    │              declined|no_response"  [Req]     │
    │ responded_at: Date | null            [Auto]   │
    │ expires_at: Date | null              [Opt]    │
    │                                                 │
    │ createdAt: Date (auto)                         │
    │ updatedAt: Date (auto)                         │
    │                                                 │
    │ Indexes:                                       │
    │   • UNIQUE (event, user)                       │
    │   • (event, rsvp_status)                       │
    │   • (expires_at)                               │
    │                                                 │
    │ Middleware:                                    │
    │   • Pre-save: auto-set responded_at            │
    └────────────────────────────────────────────────┘
```

---

## 🔄 Relations et Associations

### Event → User (Creator)

```javascript
Event.populate('creator_id', 'firstname lastname')
// Retourne: { _id, firstname, lastname }
```

### Event → Resources

```javascript
Event.populate('resources', 'title resource_type')
// Retourne: [{ _id, title, resource_type }]
```

### EventAccess → Event

```javascript
EventAccess.populate('event')
// Retourne: { _id, title, start_date, ... }
```

### EventAccess → User

```javascript
EventAccess.populate('user', 'firstname lastname email')
// Retourne: { _id, firstname, lastname, email }
```

---

## 📈 Agrégation RSVP

### Calcul des statistiques (rsvp_count)

```javascript
// Pipeline MongoDB
[
  { $match: { event: ObjectId("...") } },
  {
    $group: {
      _id: "$rsvp_status",
      count: { $sum: 1 }
    }
  }
]

// Résultat:
[
  { _id: "attending", count: 45 },
  { _id: "maybe", count: 12 },
  { _id: "declined", count: 3 }
]

// Transformé en réponse:
{
  rsvp_count: {
    attending: 45,
    maybe: 12,
    declined: 3
  }
}
```

---

## 🎯 Flux de Données

### 1. Création d'Événement

```bash
Client
  │
  ├─→ POST /events
  │   ├─ Validation Joi
  │   ├─ Créer Event
  │   └─ Créer EventAccess (créateur → admin)
  │
  └─← 201 Created
      {
        event: { ... },
        creatorEventAccess: { ... }
      }
```

### 2. Création de RSVP

```bash
Client
  │
  ├─→ POST /events/:id/rsvp
  │   ├─ Authentification JWT
  │   ├─ Validation Joi
  │   ├─ Vérifier accès à l'événement
  │   ├─ Créer ou Mettre à jour EventAccess
  │   │  └─ Pre-save middleware: set responded_at
  │   │
  │   └─ Retourner EventAccess
  │
  └─← 201 Created | 200 OK
      { rsvp_status, responded_at, ... }
```

### 3. Lecture d'Événement

```bash
Client
  │
  ├─→ GET /events/:id
  │   ├─ Authentification JWT
  │   ├─ Fetch Event + populate
  │   │  ├─ creator_id → User (firstname, lastname)
  │   │  └─ resources → Resources (title, resource_type)
  │   │
  │   ├─ Agrégation RSVP
  │   │  └─ Compter par rsvp_status
  │   │
  │   └─ Formatter réponse
  │
  └─← 200 OK
      {
        id, title, ...,
        creator: { id, firstname, lastname },
        rsvp_count: { attending, maybe, declined },
        resources: [{ id, title, resource_type }]
      }
```

---

## 💾 Schémas MongoDB

### Event Collection

```javascript
db.createCollection("events", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "start_date", "end_date", "location_type", "creator_id"],
      properties: {
        _id: { bsonType: "objectId" },
        title: {
          bsonType: "string",
          maxLength: 255
        },
        description: {
          bsonType: "string",
          maxLength: 2000
        },
        start_date: { bsonType: "date" },
        end_date: { bsonType: "date" },
        location: {
          bsonType: "string",
          maxLength: 500
        },
        location_type: {
          enum: ["physical", "virtual", "hybrid"]
        },
        max_participants: { bsonType: "int" },
        is_private: { bsonType: "bool" },
        status: {
          enum: ["draft", "published", "cancelled", "completed"]
        },
        creator_id: { bsonType: "objectId" },
        resources: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        group_id: { bsonType: "int" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

// Index
db.events.createIndex({ start_date: 1, creator_id: 1, status: 1 });
```

### EventAccess Collection

```javascript
db.createCollection("eventaccesses", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["event", "user", "access_type", "rsvp_status"],
      properties: {
        _id: { bsonType: "objectId" },
        event: { bsonType: "objectId" },
        user: { bsonType: "objectId" },
        access_type: {
          enum: ["view", "edit", "admin"]
        },
        rsvp_status: {
          enum: ["attending", "maybe", "declined", "no_response"]
        },
        responded_at: { bsonType: ["date", "null"] },
        expires_at: { bsonType: ["date", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

// Indexes
db.eventaccesses.createIndex(
  { event: 1, user: 1 },
  { unique: true }
);
db.eventaccesses.createIndex({ event: 1, rsvp_status: 1 });
db.eventaccesses.createIndex({ expires_at: 1 });
```

---

## 🔐 Permissions et Accès

### Hiérarchie des droits

```bash
┌────────────────────────────────────┐
│         Hiérarchie Accès           │
├────────────────────────────────────┤
│ admin    → Tous les droits         │
│   ├─ View événement                │
│   ├─ Modifier événement            │
│   ├─ Supprimer événement           │
│   └─ Gérer les accès               │
│                                    │
│ edit     → Modification permise     │
│   ├─ View événement                │
│   └─ Modifier événement            │
│                                    │
│ view     → Lecture seule           │
│   └─ Voir événement                │
└────────────────────────────────────┘
```

### Règles d'Accès

```bash
Créateur → Accès admin automatique
         ├─ Pas besoin d'entrée EventAccess
         └─ Peut tout faire

Événement public (is_private: false)
         ├─ Accès view pour tous
         └─ Peuvent créer RSVP

Événement privé (is_private: true)
         ├─ Accès explicite requis
         └─ Seuls invités peuvent créer RSVP
```

---

## 📊 Exemples de Données

### Event Document

```javascript
{
  _id: ObjectId("65e3f7c8d9b2a1234567890a"),
  title: "Tech Conference 2024",
  description: "Annual tech conference with industry leaders",
  start_date: ISODate("2024-12-15T09:00:00Z"),
  end_date: ISODate("2024-12-15T17:00:00Z"),
  location: "Convention Center, New York",
  location_type: "physical",
  max_participants: 100,
  is_private: false,
  status: "published",
  creator_id: ObjectId("67404d6e107ce10c4153dfc3"),
  resources: [
    ObjectId("65e3f7c8d9b2a1234567890b"),
    ObjectId("65e3f7c8d9b2a1234567890c")
  ],
  group_id: null,
  createdAt: ISODate("2024-01-15T10:30:00Z"),
  updatedAt: ISODate("2024-01-15T14:20:00Z")
}
```

### EventAccess Document (RSVP)

```javascript
{
  _id: ObjectId("65e3f7c8d9b2a1234567890d"),
  event: ObjectId("65e3f7c8d9b2a1234567890a"),
  user: ObjectId("67404d6e107ce10c4153dfc4"),
  access_type: "view",
  rsvp_status: "attending",
  responded_at: ISODate("2024-01-15T11:00:00Z"),
  expires_at: null,
  createdAt: ISODate("2024-01-15T11:00:00Z"),
  updatedAt: ISODate("2024-01-15T11:00:00Z")
}
```

---

## 🔍 Queries Utiles MongoDB

### Compter les participants

```javascript
db.eventaccesses.countDocuments({
  event: ObjectId("..."),
  rsvp_status: "attending"
})
```

### Obtenir les statistiques complètes

```javascript
db.eventaccesses.aggregate([
  {
    $match: { event: ObjectId("...") }
  },
  {
    $group: {
      _id: "$rsvp_status",
      count: { $sum: 1 }
    }
  }
])
```

### Obtenir les RSVPs d'un événement

```javascript
db.eventaccesses
  .find({ event: ObjectId("...") })
  .populate("user", "firstname lastname email")
  .sort({ responded_at: -1 })
```

### Obtenir les événements d'un utilisateur

```javascript
db.events
  .find({ creator_id: ObjectId("...") })
  .sort({ start_date: 1 })
```

### Obtenir les événements auxquels participe un utilisateur

```javascript
db.eventaccesses
  .aggregate([
    {
      $match: {
        user: ObjectId("..."),
        rsvp_status: "attending"
      }
    },
    {
      $lookup: {
        from: "events",
        localField: "event",
        foreignField: "_id",
        as: "event_details"
      }
    },
    {
      $unwind: "$event_details"
    },
    {
      $sort: { "event_details.start_date": 1 }
    }
  ])
```

---

## 📋 Checklist de Validation

### Modèles

- ✅ Event avec resources et virtuals
- ✅ EventAccess avec RSVP statuts
- ✅ Index uniques et secondaires
- ✅ Middlewares pre-save et pre-find

### Routes

- ✅ POST /events (création)
- ✅ POST /events/:id/rsvp (RSVP)
- ✅ GET /events/:id (détails + stats)
- ✅ PUT /events/:id (mise à jour)
- ✅ DELETE /events/:id (suppression)
- ✅ GET /events/all (liste)

### Validation

- ✅ Schémas Joi pour création
- ✅ Schémas Joi pour RSVP
- ✅ Messages d'erreur en français

### Authentification

- ✅ JWT middleware
- ✅ Vérification des droits
- ✅ Créateur = admin automatique

### Documentation

- ✅ EVENTS_RSVP_DOCUMENTATION.md
- ✅ UPDATES_SUMMARY.md
- ✅ TEST_GUIDE.md
- ✅ MODELS_STRUCTURE.md (ce fichier)

---

**Dernière mise à jour:** 15 janvier 2026
**Status:** ✅ Production-ready
