/**
 * 🧪 Tests CRUD - Notifications (v2)
 *
 * Tests complets pour les endpoints notifications :
 * - POST /api/v1/notifications - Créer une notification
 * - GET /api/v1/notifications - Récupérer avec pagination
 * - PUT /api/v1/notifications/:id/read - Marquer comme lue (avec read_at)
 * - DELETE /api/v1/notifications/:id - Soft delete (avec deleted_at)
 *
 * Nouvelles fonctionnalités testées :
 * - read_at timestamp quand mark as read
 * - deleted_at pour soft delete
 * - expires_at avec cleanup automatique
 * - Pagination (page, limit, totalPages, unread count)
 */

import "./test-bootstrap.js";

const BASE_URL = "http://localhost:8000/api/v1";

// Importer jwt pour générer tokens
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const TEST_USER_ID = "6968ae91a4c836f76d3fb778";
const TEST_RECIPIENT_ID = "507f1f77bcf86cd799439012";
const TEST_SENDER_ID = "507f1f77bcf86cd799439013";

const testToken = jwt.sign({ id: TEST_USER_ID }, process.env.JWT_SECRET, {
	expiresIn: "10h",
});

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

	try {
		const response = await fetch(`${BASE_URL}${endpoint}`, options);
		const data = await response.json();
		return { status: response.status, data };
	} catch (error) {
		return {
			status: 0,
			data: { response: "Connection refused", error: error.message },
		};
	}
}

let createdNotificationId = null;

// ========================================
// Test Suite 1: Vérification Module Activé
// ========================================
async function testModuleAvailable() {
	console.log("\n📋 Test Suite 1: Vérification Module Notifications\n");

	try {
		const result = await request("GET", "/notifications");

		if (result.status === 404) {
			logTest(
				"Module notifications",
				false,
				"⚠️ Module désactivé - Activez les routes dans src/app.js"
			);
			return false;
		} else if (result.status === 200 || result.status === 401) {
			logTest("Module notifications", true, "Module activé et accessible");
			return true;
		}
	} catch (error) {
		logTest("Module notifications", false, `Erreur: ${error.message}`);
		return false;
	}
}

// ========================================
// Test Suite 2: POST /notifications
// ========================================
async function testCreateNotification() {
	console.log("\n📋 Test Suite 2: POST /notifications\n");

	// Test 2.1: Création notification basique
	try {
		const notifData = {
			type: "resource_shared",
			title: "Nouvelle ressource partagée",
			content: "Une ressource vous a été partagée",
			priority: "medium",
			recipient_id: TEST_RECIPIENT_ID,
			sender_id: TEST_SENDER_ID,
		};

		const result = await request("POST", "/notifications", notifData);

		if (result.status === 201 && result.data.data._id) {
			createdNotificationId = result.data.data._id;
			logTest(
				"Création notification basique",
				true,
				`ID: ${createdNotificationId}`
			);
		} else {
			logTest(
				"Création notification basique",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Création notification basique", false, error.message);
	}

	// Test 2.2: Validation type notification
	try {
		const notifData = {
			type: "invalid_type",
			title: "Invalid Type",
			content: "Test",
			priority: "medium",
			recipient_id: TEST_RECIPIENT_ID,
		};

		const result = await request("POST", "/notifications", notifData);

		if (result.status === 400) {
			logTest(
				"Validation type notification",
				true,
				"400 attendu pour type invalide"
			);
		} else {
			logTest(
				"Validation type notification",
				false,
				"Devrait rejeter type invalide"
			);
		}
	} catch (error) {
		logTest("Validation type notification", false, error.message);
	}

	// Test 2.3: Notification avec action_url et metadata
	try {
		const notifData = {
			type: "event_update",
			title: "Mise à jour d'événement",
			content: "Un événement a été mis à jour",
			priority: "high",
			recipient_id: TEST_RECIPIENT_ID,
			action_url: "/events/123",
			metadata: {
				event_id: "507f1f77bcf86cd799439014",
				change_type: "date_change",
			},
		};

		const result = await request("POST", "/notifications", notifData);

		if (result.status === 201 && result.data.data.action_url) {
			logTest(
				"Notification avec metadata",
				true,
				`Action URL: ${result.data.data.action_url}`
			);
		} else {
			logTest(
				"Notification avec metadata",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Notification avec metadata", false, error.message);
	}

	// Test 2.4: Notification avec expires_at
	try {
		const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 jours

		const notifData = {
			type: "event_reminder",
			title: "Rappel d'événement",
			content: "N'oubliez pas cet événement",
			priority: "medium",
			recipient_id: TEST_RECIPIENT_ID,
			expires_at: expiresAt.toISOString(),
		};

		const result = await request("POST", "/notifications", notifData);

		if (result.status === 201 && result.data.data.expires_at) {
			logTest(
				"Notification avec expiration",
				true,
				`Expires at: ${result.data.data.expires_at}`
			);
		} else {
			logTest(
				"Notification avec expiration",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Notification avec expiration", false, error.message);
	}
}

// ========================================
// Test Suite 3: GET /notifications (Pagination)
// ========================================
async function testGetNotifications() {
	console.log("\n📋 Test Suite 3: GET /notifications (Pagination)\n");

	// Test 3.1: Récupération avec pagination
	try {
		const result = await request("GET", "/notifications?page=1&limit=10");

		if (
			result.status === 200 &&
			result.data.data &&
			result.data.data.total !== undefined
		) {
			logTest(
				"Récupération avec pagination",
				true,
				`Total: ${result.data.data.total}, Unread: ${result.data.data.unread}, Page: ${result.data.data.page}`
			);
		} else {
			logTest(
				"Récupération avec pagination",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Récupération avec pagination", false, error.message);
	}

	// Test 3.2: Vérifier exclusion soft-deleted
	try {
		const result = await request("GET", "/notifications?page=1&limit=50");

		if (result.status === 200) {
			// Vérifier qu'aucune notification n'a deleted_at rempli
			const deletedOnes = result.data.data.data.filter(
				(n) => n.deleted_at !== null && n.deleted_at !== undefined
			);
			
			const hasDeleted = deletedOnes.length > 0;

			logTest(
				"Exclusion notifications supprimées",
				!hasDeleted,
				hasDeleted 
					? `${deletedOnes.length} notification(s) avec deleted_at trouvées (ERREUR)`
					: `${result.data.data.data.length} notification(s) actives`
			);
		} else {
			logTest(
				"Exclusion notifications supprimées",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest(
			"Exclusion notifications supprimées",
			false,
			error.message
		);
	}

	// Test 3.3: Pagination limit max 50
	try {
		const result = await request("GET", "/notifications?page=1&limit=200");

		if (result.status === 200 && result.data.data.limit <= 50) {
			logTest(
				"Limit max 50",
				true,
				`Limit appliqué: ${result.data.data.limit}`
			);
		} else {
			logTest("Limit max 50", false, "Limit doit être <= 50");
		}
	} catch (error) {
		logTest("Limit max 50", false, error.message);
	}
}

// ========================================
// Test Suite 4: PUT /notifications/:id/read
// ========================================
async function testMarkAsRead() {
	console.log("\n📋 Test Suite 4: PUT /notifications/:id/read\n");

	// Test 4.1: Marquer comme lue (avec read_at)
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const result = await request(
			"PUT",
			`/notifications/${createdNotificationId}/read`
		);

		if (
			result.status === 200 &&
			result.data.data.read === true &&
			result.data.data.read_at
		) {
			logTest(
				"Marquer comme lue avec timestamp",
				true,
				`read: true, read_at: ${result.data.data.read_at}`
			);
		} else {
			logTest(
				"Marquer comme lue avec timestamp",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Marquer comme lue avec timestamp", false, error.message);
	}

	// Test 4.2: Réponse contient uniquement les champs nécessaires
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const result = await request(
			"PUT",
			`/notifications/${createdNotificationId}/read`
		);

		if (result.status === 200) {
			const data = result.data.data;
			const hasOnlyRequired = (
				Object.keys(data).sort().join(",") ===
				["id", "read", "read_at", "updated_at"].sort().join(",")
			);

			logTest(
				"Réponse format minimal",
				hasOnlyRequired,
				`Champs: ${Object.keys(data).join(", ")}`
			);
		} else {
			logTest("Réponse format minimal", false, result.data.message);
		}
	} catch (error) {
		logTest("Réponse format minimal", false, error.message);
	}

	// Test 4.3: Notification inexistante
	try {
		const fakeId = "507f1f77bcf86cd799439099";
		const result = await request("PUT", `/notifications/${fakeId}/read`);

		if (result.status === 404) {
			logTest(
				"404 pour notification inexistante",
				true,
				"Erreur attendue"
			);
		} else {
			logTest(
				"404 pour notification inexistante",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("404 pour notification inexistante", false, error.message);
	}
}

// ========================================
// Test Suite 5: DELETE /notifications/:id (Soft Delete)
// ========================================
async function testDeleteNotification() {
	console.log("\n📋 Test Suite 5: DELETE /notifications/:id (Soft Delete)\n");

	// Test 5.1: Soft delete - marquer avec deleted_at
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const result = await request(
			"DELETE",
			`/notifications/${createdNotificationId}`
		);

		if (
			result.status === 200 &&
			result.data.data.id === createdNotificationId &&
			result.data.data.deleted_at
		) {
			logTest(
				"Soft delete avec deleted_at",
				true,
				`deleted_at: ${result.data.data.deleted_at}`
			);
		} else {
			logTest(
				"Soft delete avec deleted_at",
				false,
				result.data.message || result.data.response
			);
		}
	} catch (error) {
		logTest("Soft delete avec deleted_at", false, error.message);
	}

	// Test 5.2: Vérifier que GET n'inclut plus la notification
	try {
		const result = await request("GET", "/notifications?page=1&limit=50");

		if (result.status === 200) {
			const notifExists = result.data.data.data.some(
				(n) => n._id === createdNotificationId
			);

			logTest(
				"Notification supprimée n'apparaît pas dans GET",
				!notifExists,
				"Soft delete fonctionne correctement"
			);
		} else {
			logTest(
				"Notification supprimée n'apparaît pas dans GET",
				false,
				result.data.message
			);
		}
	} catch (error) {
		logTest(
			"Notification supprimée n'apparaît pas dans GET",
			false,
			error.message
		);
	}

	// Test 5.3: Notification inexistante
	try {
		const fakeId = "507f1f77bcf86cd799439099";
		const result = await request("DELETE", `/notifications/${fakeId}`);

		if (result.status === 404) {
			logTest(
				"404 DELETE notification inexistante",
				true,
				"Erreur attendue"
			);
		} else {
			logTest(
				"404 DELETE notification inexistante",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("404 DELETE notification inexistante", false, error.message);
	}
}

// ========================================
// Test Suite 6: Cleanup Notifications Expirées
// ========================================
async function testCleanupExpired() {
	console.log("\n📋 Test Suite 6: Cleanup Notifications Expirées\n");

	// Test 6.1: Créer notification expirée (expires_at dans le passé)
	try {
		const pastDate = new Date(Date.now() - 1000); // 1 seconde dans le passé

		const notifData = {
			type: "event_reminder",
			title: "Notification déjà expirée",
			content: "Cette notification est expirée",
			priority: "low",
			recipient_id: TEST_RECIPIENT_ID,
			expires_at: pastDate.toISOString(),
		};

		const createResult = await request("POST", "/notifications", notifData);

		if (createResult.status === 201) {
			const expiredNotifId = createResult.data.data._id;

			// Appeler GET pour déclencher le cleanup
			const getResult = await request("GET", "/notifications?page=1");

			if (getResult.status === 200) {
				// Vérifier que la notification expirée n'apparaît plus
				const notifExists = getResult.data.data.data.some(
					(n) => n._id === expiredNotifId
				);

				logTest(
					"Cleanup automatique des expirées",
					!notifExists,
					"Notifications expirées marquées comme supprimées"
				);
			} else {
				logTest(
					"Cleanup automatique des expirées",
					false,
					"Erreur GET"
				);
			}
		} else {
			logTest(
				"Cleanup automatique des expirées",
				false,
				"Erreur création notification"
			);
		}
	} catch (error) {
		logTest("Cleanup automatique des expirées", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests CRUD - Notifications v2\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log(`🔑 Test User ID: ${TEST_USER_ID}`);
	console.log("=".repeat(60));

	// Vérifier si le module est activé
	const moduleActive = await testModuleAvailable();

	if (!moduleActive) {
		console.log("\n⚠️  MODULE NOTIFICATIONS DÉSACTIVÉ");
		console.log("Pour activer, décommentez les routes dans src/app.js:");
		console.log('app.use("/api/v1", notificationRoutes);');
		console.log("\n" + "=".repeat(60));
		return;
	}

	try {
		await testCreateNotification();
		await testGetNotifications();
		await testMarkAsRead();
		await testDeleteNotification();
		await testCleanupExpired();

		console.log("\n" + "=".repeat(60));
		console.log("✅ Tests notifications v2 terminés avec succès");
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
