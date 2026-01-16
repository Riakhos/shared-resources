/**
 * 🧪 Tests CRUD - Notifications
 *
 * Tests complets pour les endpoints notifications :
 * - POST /api/v1/notifications
 * - GET /api/v1/notifications/all
 * - GET /api/v1/notifications/:id
 * - PUT /api/v1/notifications/:id
 * - DELETE /api/v1/notifications/:id
 *
 * NOTE: Les routes notifications sont actuellement commentées dans src/app.js
 * Ces tests sont préparés pour quand le module sera activé.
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
		const result = await request("GET", "/notifications/all");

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
			user_id: TEST_USER_ID,
			title: "Test Notification",
			message: "Message de test",
			type: "info",
			is_read: false,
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
			logTest("Création notification basique", false, result.data.response);
		}
	} catch (error) {
		logTest("Création notification basique", false, error.message);
	}

	// Test 2.2: Validation type notification
	try {
		const notifData = {
			user_id: TEST_USER_ID,
			title: "Invalid Type",
			message: "Test",
			type: "invalid_type",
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

	// Test 2.3: Notification avec lien
	try {
		const notifData = {
			user_id: TEST_USER_ID,
			title: "Notification avec lien",
			message: "Cliquez pour voir",
			type: "info",
			link: "/events/123",
		};

		const result = await request("POST", "/notifications", notifData);

		if (result.status === 201 && result.data.data.link) {
			logTest("Notification avec lien", true, `Link: ${result.data.data.link}`);
		} else {
			logTest("Notification avec lien", false, result.data.response);
		}
	} catch (error) {
		logTest("Notification avec lien", false, error.message);
	}
}

// ========================================
// Test Suite 3: GET /notifications/all
// ========================================
async function testGetAllNotifications() {
	console.log("\n📋 Test Suite 3: GET /notifications/all\n");

	try {
		const result = await request("GET", "/notifications/all");

		if (result.status === 200 && Array.isArray(result.data.data)) {
			logTest(
				"Liste toutes les notifications",
				true,
				`${result.data.data.length} notification(s)`
			);

			// Compter non lues
			const unreadCount = result.data.data.filter((n) => !n.is_read).length;
			logTest(
				"Notifications non lues",
				unreadCount > 0,
				`${unreadCount} non lue(s)`
			);
		} else {
			logTest("Liste toutes les notifications", false, result.data.response);
		}
	} catch (error) {
		logTest("Liste toutes les notifications", false, error.message);
	}
}

// ========================================
// Test Suite 4: GET /notifications/:id
// ========================================
async function testGetNotificationById() {
	console.log("\n📋 Test Suite 4: GET /notifications/:id\n");

	// Test 4.1: Récupération notification existante
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const result = await request(
			"GET",
			`/notifications/${createdNotificationId}`
		);

		if (
			result.status === 200 &&
			result.data.data._id === createdNotificationId
		) {
			logTest(
				"Récupération notification par ID",
				true,
				`Title: ${result.data.data.title}`
			);
		} else {
			logTest("Récupération notification par ID", false, result.data.response);
		}
	} catch (error) {
		logTest("Récupération notification par ID", false, error.message);
	}

	// Test 4.2: Notification inexistante (404)
	try {
		const fakeId = "507f1f77bcf86cd799439011";
		const result = await request("GET", `/notifications/${fakeId}`);

		if (result.status === 404) {
			logTest(
				"Notification inexistante retourne 404",
				true,
				"404 Not Found attendu"
			);
		} else {
			logTest(
				"Notification inexistante retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Notification inexistante retourne 404", false, error.message);
	}
}

// ========================================
// Test Suite 5: PUT /notifications/:id
// ========================================
async function testUpdateNotification() {
	console.log("\n📋 Test Suite 5: PUT /notifications/:id\n");

	// Test 5.1: Marquer comme lue
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const updates = {
			is_read: true,
		};

		const result = await request(
			"PUT",
			`/notifications/${createdNotificationId}`,
			updates
		);

		if (result.status === 200 && result.data.data.is_read === true) {
			logTest("Marquer notification comme lue", true, "is_read: true");
		} else {
			logTest("Marquer notification comme lue", false, result.data.response);
		}
	} catch (error) {
		logTest("Marquer notification comme lue", false, error.message);
	}

	// Test 5.2: Mise à jour titre
	try {
		const updates = {
			title: "Titre Mis à Jour",
		};

		const result = await request(
			"PUT",
			`/notifications/${createdNotificationId}`,
			updates
		);

		if (
			result.status === 200 &&
			result.data.data.title === "Titre Mis à Jour"
		) {
			logTest("Mise à jour titre", true, "Titre modifié");
		} else {
			logTest("Mise à jour titre", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour titre", false, error.message);
	}
}

// ========================================
// Test Suite 6: DELETE /notifications/:id
// ========================================
async function testDeleteNotification() {
	console.log("\n📋 Test Suite 6: DELETE /notifications/:id\n");

	// Test 6.1: Suppression notification
	try {
		if (!createdNotificationId) {
			throw new Error("Aucune notification créée pour le test");
		}

		const result = await request(
			"DELETE",
			`/notifications/${createdNotificationId}`
		);

		if (result.status === 200 || result.status === 204) {
			logTest("Suppression notification", true, "Notification supprimée");
		} else {
			logTest("Suppression notification", false, result.data.response);
		}
	} catch (error) {
		logTest("Suppression notification", false, error.message);
	}

	// Test 6.2: GET notification deleted (404)
	try {
		const result = await request(
			"GET",
			`/notifications/${createdNotificationId}`
		);

		if (result.status === 404) {
			logTest("GET notification deleted retourne 404", true, "404 attendu");
		} else {
			logTest(
				"GET notification deleted retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("GET notification deleted retourne 404", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests CRUD - Notifications\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log(`🔑 Token: ${testToken.substring(0, 20)}...`);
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
		await testGetAllNotifications();
		await testGetNotificationById();
		await testUpdateNotification();
		await testDeleteNotification();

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
