/**
 * 🧪 Tests CRUD - Events
 * 
 * Tests complets pour les endpoints événements :
 * - POST /api/v1/events
 * - GET /api/v1/events/all
 * - GET /api/v1/events/:id
 * - PUT /api/v1/events/:id
 * - DELETE /api/v1/events/:id
 * - POST /api/v1/events/:id/rsvp
 */

import './test-bootstrap.js';

const BASE_URL = "http://localhost:8000/api/v1";

// Générer token
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const TEST_USER_ID = "6968ae91a4c836f76d3fb778";
const testToken = jwt.sign({ id: TEST_USER_ID }, process.env.JWT_SECRET, { expiresIn: "10h" });

// Utilitaires
function logTest(testName, passed, details = "") {
	const status = passed ? "✅ PASS" : "❌ FAIL";
	console.log(`${status} - ${testName}`);
	if (details) console.log(`   ${details}`);
}

async function request(method, endpoint, body = null, token = testToken) {
	const options = {
		method,
		headers: { "Content-Type": "application/json" },
	};

	if (token) options.headers["Authorization"] = `Bearer ${token}`;
	if (body) options.body = JSON.stringify(body);

	const response = await fetch(`${BASE_URL}${endpoint}`, options);
	const data = await response.json();
	return { status: response.status, data };
}

let createdEventId = null;

// ========================================
// Test Suite 1: POST /events
// ========================================
async function testCreateEvent() {
	console.log("\n📋 Test Suite 1: POST /events\n");

	// Test 1.1: Création événement basique (creator_id extrait du token)
	try {
		const eventData = {
			title: "Réunion Test",
			description: "Description de test",
			start_date: new Date(Date.now() + 86400000).toISOString(), // Demain
			end_date: new Date(Date.now() + 90000000).toISOString(),
			location: "Salle de réunion",
			location_type: "physical",
			max_participants: 10,
			is_private: false,
			status: "scheduled",
			// creator_id extrait automatiquement du token JWT
			resources: [],
		};

		const result = await request("POST", "/events", eventData);

		if (result.status === 201 && result.data.data._id) {
			createdEventId = result.data.data._id;
			logTest("Création événement basique", true, `ID: ${createdEventId}`);

			// Vérifier EventAccess créé automatiquement
			if (result.data.data.access) {
				logTest(
					"EventAccess créé pour créateur",
					true,
					`Type: ${result.data.data.access.access_type}, RSVP: ${result.data.data.access.rsvp_status}`
				);
			}
		} else {
			logTest("Création événement basique", false, result.data.response);
		}
	} catch (error) {
		logTest("Création événement basique", false, error.message);
	}

	// Test 1.2: Validation location_type
	try {
		const eventData = {
			title: "Event Invalid Location",
			start_date: new Date(Date.now() + 86400000).toISOString(),
			end_date: new Date(Date.now() + 90000000).toISOString(),
			location: "Test",
			location_type: "invalid_type",
		};

		const result = await request("POST", "/events", eventData);

		if (result.status === 400) {
			logTest("Validation location_type", true, "400 attendu pour type invalide");
		} else {
			logTest("Validation location_type", false, "Devrait rejeter type invalide");
		}
	} catch (error) {
		logTest("Validation location_type", false, error.message);
	}

	// Test 1.3: Événement virtuel
	try {
		const eventData = {
			title: "Webinar Test",
			start_date: new Date(Date.now() + 86400000).toISOString(),
			end_date: new Date(Date.now() + 90000000).toISOString(),
			location: "https://zoom.us/meeting/123",
			location_type: "virtual",
			max_participants: 100,
		};

		const result = await request("POST", "/events", eventData);

		if (result.status === 201 && result.data.data.location_type === "virtual") {
			logTest("Création événement virtuel", true, "Location type: virtual");
		} else {
			logTest("Création événement virtuel", false, result.data.response);
		}
	} catch (error) {
		logTest("Création événement virtuel", false, error.message);
	}

	// Test 1.4: Événement privé
	try {
		const eventData = {
			title: "Événement Privé",
			start_date: new Date(Date.now() + 86400000).toISOString(),
			end_date: new Date(Date.now() + 90000000).toISOString(),
			location: "Lieu secret",
			location_type: "physical",
			is_private: true,
		};

		const result = await request("POST", "/events", eventData);

		if (result.status === 201 && result.data.data.is_private === true) {
			logTest("Création événement privé", true, "is_private: true");
		} else {
			logTest("Création événement privé", false, result.data.response);
		}
	} catch (error) {
		logTest("Création événement privé", false, error.message);
	}
}

// ========================================
// Test Suite 2: PUT /events/:id/rsvp
// ========================================
async function testRSVP() {
	console.log("\n📋 Test Suite 2: PUT /events/:id/rsvp\n");

	const SECOND_USER_ID = "6968aeeda4c836f76d3fb77d";
	const secondUserToken = jwt.sign({ id: SECOND_USER_ID }, process.env.JWT_SECRET, {
		expiresIn: "10h",
	});

	// Pré-requis: Créer EventAccess pour SECOND_USER_ID (rsvp_status "no_response" par défaut)
	try {
		if (!createdEventId) {
			throw new Error("Aucun événement créé pour le test");
		}

		const accessData = {
			user_id: SECOND_USER_ID,
			access_type: "view",
			granted_by_id: TEST_USER_ID,
			rsvp_status: "no_response",
		};

		const accessResult = await request("POST", `/events/${createdEventId}/access`, accessData);

		if (accessResult.status !== 201) {
			console.log("⚠️  Échec création EventAccess pour SECOND_USER:", accessResult.data.response);
		}
	} catch (error) {
		console.log("⚠️  Erreur lors de la création EventAccess:", error.message);
	}

	// Test 2.1: RSVP attending (mise à jour depuis no_response)
	try {
		if (!createdEventId) {
			throw new Error("Aucun événement créé pour le test");
		}

		const rsvpData = {
			rsvp_status: "attending",
		};

		const result = await request("PUT", `/events/${createdEventId}/rsvp`, rsvpData, secondUserToken);

		if (result.status === 200 && result.data.data.rsvp_status === "attending") {
			logTest("RSVP attending créé", true, `User: ${SECOND_USER_ID}`);
		} else {
			logTest("RSVP attending créé", false, result.data.response);
		}
	} catch (error) {
		logTest("RSVP attending créé", false, error.message);
	}

	// Test 2.2: Mise à jour RSVP
	try {
		const rsvpData = {
			rsvp_status: "maybe",
		};

		const result = await request("PUT", `/events/${createdEventId}/rsvp`, rsvpData, secondUserToken);

		if (result.status === 200 && result.data.data.rsvp_status === "maybe") {
			logTest("Mise à jour RSVP", true, "attending → maybe");
		} else {
			logTest("Mise à jour RSVP", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour RSVP", false, error.message);
	}

	// Test 2.3: RSVP declined
	try {
		const rsvpData = {
			rsvp_status: "declined",
		};

		const result = await request("PUT", `/events/${createdEventId}/rsvp`, rsvpData, secondUserToken);

		if (result.status === 200 && result.data.data.rsvp_status === "declined") {
			logTest("RSVP declined", true, "Status mis à jour");
		} else {
			logTest("RSVP declined", false, result.data.response);
		}
	} catch (error) {
		logTest("RSVP declined", false, error.message);
	}

	// Test 2.4: Validation rsvp_status
	try {
		const rsvpData = {
			rsvp_status: "invalid_status",
		};

		const result = await request("PUT", `/events/${createdEventId}/rsvp`, rsvpData, secondUserToken);

		if (result.status === 400) {
			logTest("Validation rsvp_status", true, "400 attendu pour status invalide");
		} else {
			logTest("Validation rsvp_status", false, "Devrait rejeter status invalide");
		}
	} catch (error) {
		logTest("Validation rsvp_status", false, error.message);
	}
}

// ========================================
// Test Suite 3: GET /events/:id
// ========================================
async function testGetEventById() {
	console.log("\n📋 Test Suite 3: GET /events/:id\n");

	// Test 3.1: Récupération événement avec RSVP count
	try {
		if (!createdEventId) {
			throw new Error("Aucun événement créé pour le test");
		}

		const result = await request("GET", `/events/${createdEventId}`);

		if (result.status === 200 && result.data.data._id === createdEventId) {
			logTest("Récupération événement par ID", true, `Title: ${result.data.data.title}`);

			// Vérifier présence rsvp_count
			if (result.data.data.rsvp_count) {
				const { attending, maybe, declined } = result.data.data.rsvp_count;
				logTest(
					"RSVP count calculé",
					true,
					`Attending: ${attending}, Maybe: ${maybe}, Declined: ${declined}`
				);
			} else {
				logTest("RSVP count calculé", false, "rsvp_count manquant");
			}

			// Vérifier creator populated
			if (result.data.data.creator && result.data.data.creator.firstname) {
				logTest("Creator populated", true, `Name: ${result.data.data.creator.firstname}`);
			} else {
				logTest("Creator populated", false, "Creator non populated");
			}
		} else {
			logTest("Récupération événement par ID", false, result.data.response);
		}
	} catch (error) {
		logTest("Récupération événement par ID", false, error.message);
	}

	// Test 3.2: Événement inexistant (404)
	try {
		const fakeId = "507f1f77bcf86cd799439011";
		const result = await request("GET", `/events/${fakeId}`);

		if (result.status === 404) {
			logTest("Événement inexistant retourne 404", true, "404 Not Found attendu");
		} else {
			logTest("Événement inexistant retourne 404", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("Événement inexistant retourne 404", false, error.message);
	}
}

// ========================================
// Test Suite 4: GET /events/all
// ========================================
async function testGetAllEvents() {
	console.log("\n📋 Test Suite 4: GET /events/all\n");

	try {
		const result = await request("GET", "/events/all");

		if (result.status === 200 && Array.isArray(result.data.data)) {
			logTest("Liste tous les événements", true, `${result.data.data.length} événement(s)`);

			// Vérifier qu'aucun event deleted n'est présent
			const hasDeleted = result.data.data.some((evt) => evt.deletedAt !== null);
			logTest(
				"Filtre soft delete appliqué",
				!hasDeleted,
				hasDeleted ? "Des événements deleted présents" : "Seulement actifs"
			);
		} else {
			logTest("Liste tous les événements", false, result.data.response);
		}
	} catch (error) {
		logTest("Liste tous les événements", false, error.message);
	}
}

// ========================================
// Test Suite 5: PUT /events/:id
// ========================================
async function testUpdateEvent() {
	console.log("\n📋 Test Suite 5: PUT /events/:id\n");

	// Test 5.1: Mise à jour titre
	try {
		if (!createdEventId) {
			throw new Error("Aucun événement créé pour le test");
		}

		const updates = {
			title: "Réunion Mise à Jour",
			description: "Nouvelle description",
		};

		const result = await request("PUT", `/events/${createdEventId}`, updates);

		if (result.status === 200 && result.data.data.title === "Réunion Mise à Jour") {
			logTest("Mise à jour titre et description", true, "Modifié avec succès");
		} else {
			logTest("Mise à jour titre et description", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour titre et description", false, error.message);
	}

	// Test 5.2: Mise à jour status
	try {
		const updates = {
			status: "cancelled",
		};

		const result = await request("PUT", `/events/${createdEventId}`, updates);

		if (result.status === 200 && result.data.data.status === "cancelled") {
			logTest("Mise à jour status", true, "Status: cancelled");
		} else {
			logTest("Mise à jour status", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour status", false, error.message);
	}
}

// ========================================
// Test Suite 6: DELETE /events/:id
// ========================================
async function testDeleteEvent() {
	console.log("\n📋 Test Suite 6: DELETE /events/:id\n");

	// Test 6.1: Hard delete (suppression définitive)
	try {
		if (!createdEventId) {
			throw new Error("Aucun événement créé pour le test");
		}

		const result = await request("DELETE", `/events/${createdEventId}`);

		if (result.status === 200 && result.data.data.deletedRsvpCount !== undefined) {
			logTest("Hard delete appliqué", true, `${result.data.data.deletedRsvpCount} RSVP supprimé(s)`);
		} else {
			logTest("Hard delete appliqué", false, result.data.response);
		}
	} catch (error) {
		logTest("Hard delete appliqué", false, error.message);
	}

	// Test 6.2: GET événement deleted (404)
	try {
		const result = await request("GET", `/events/${createdEventId}`);

		if (result.status === 404) {
			logTest("GET événement deleted retourne 404", true, "404 attendu");
		} else {
			logTest("GET événement deleted retourne 404", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("GET événement deleted retourne 404", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests CRUD - Events\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log(`🔑 Token: ${testToken.substring(0, 20)}...`);
	console.log("=".repeat(60));

	try {
		await testCreateEvent();
		await testRSVP();
		await testGetEventById();
		await testGetAllEvents();
		await testUpdateEvent();
		await testDeleteEvent();

		console.log("\n" + "=".repeat(60));
		console.log("✅ Tests terminés avec succès");
		console.log("=".repeat(60));
	} catch (error) {
		console.error("\n❌ Erreur lors de l'exécution des tests:", error.message);
		process.exit(1);
	}
}

if (import.meta.url === `file://${process.argv[1]}`) {
	runAllTests();
}

export { runAllTests };
