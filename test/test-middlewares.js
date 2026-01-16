/**
 * 🧪 Tests Middlewares
 *
 * Tests pour les middlewares critiques du projet :
 * - authenticate.js - Authentification JWT
 * - validate.middleware.js - Validation Joi
 * - checkResourceAccess.middleware.js - Permissions ressources
 * - checkEventAccess.middleware.js - Permissions événements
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
const validToken = jwt.sign({ id: TEST_USER_ID }, process.env.JWT_SECRET, {
	expiresIn: "10h",
});
const invalidToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature";
const expiredToken = jwt.sign({ id: TEST_USER_ID }, process.env.JWT_SECRET, {
	expiresIn: "-10h",
});

// Utilitaires
function logTest(testName, passed, details = "") {
	const status = passed ? "✅ PASS" : "❌ FAIL";
	console.log(`${status} - ${testName}`);
	if (details) console.log(`   ${details}`);
}

async function request(method, endpoint, body = null, token = null) {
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

// ========================================
// Test Suite 1: Authenticate Middleware
// ========================================
async function testAuthenticate() {
	console.log("\n📋 Test Suite 1: Middleware authenticate.js\n");

	// Test 1.1: Token valide accepté
	try {
		const result = await request("GET", "/resources/all", null, validToken);

		if (result.status === 200) {
			logTest("Token JWT valide accepté", true, "200 OK");
		} else {
			logTest("Token JWT valide accepté", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("Token JWT valide accepté", false, error.message);
	}

	// Test 1.2: Token manquant rejeté (401)
	try {
		const result = await request("GET", "/resources/all", null, null);

		if (result.status === 401) {
			logTest("Token manquant rejeté", true, "401 Unauthorized attendu");
		} else {
			logTest("Token manquant rejeté", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("Token manquant rejeté", false, error.message);
	}

	// Test 1.3: Token invalide rejeté (401)
	try {
		const result = await request("GET", "/resources/all", null, invalidToken);

		if (result.status === 401) {
			logTest("Token invalide rejeté", true, "401 Unauthorized attendu");
		} else {
			logTest("Token invalide rejeté", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("Token invalide rejeté", false, error.message);
	}

	// Test 1.4: Token expiré rejeté (401)
	try {
		const result = await request("GET", "/resources/all", null, expiredToken);

		if (result.status === 401) {
			logTest("Token expiré rejeté", true, "401 Unauthorized attendu");
		} else {
			logTest("Token expiré rejeté", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("Token expiré rejeté", false, error.message);
	}

	// Test 1.5: Format Authorization invalide
	try {
		const options = {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: validToken, // Sans "Bearer "
			},
		};

		const response = await fetch(`${BASE_URL}/resources/all`, options);

		if (response.status === 401) {
			logTest("Format Authorization invalide rejeté", true, "Bearer manquant");
		} else {
			logTest(
				"Format Authorization invalide rejeté",
				false,
				`Status: ${response.status}`
			);
		}
	} catch (error) {
		logTest("Format Authorization invalide rejeté", false, error.message);
	}

	// Test 1.6: userId injecté dans req
	try {
		// Créer une ressource pour vérifier que creator_id est bien défini
		const resourceData = {
			title: "Test Auth Injection",
			resource_type: "document",
			path: "/test.pdf",
			mime_type: "application/pdf",
			size: 1024,
			creator_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			"/resources",
			resourceData,
			validToken
		);

		if (
			result.status === 201 &&
			result.data.data.resource.creator === TEST_USER_ID
		) {
			logTest("userId injecté dans req", true, "req.userId accessible");
		} else {
			logTest("userId injecté dans req", false, "userId non injecté");
		}
	} catch (error) {
		logTest("userId injecté dans req", false, error.message);
	}
}

// ========================================
// Test Suite 2: Validate Middleware (Joi)
// ========================================
async function testValidateMiddleware() {
	console.log("\n📋 Test Suite 2: Middleware validate.middleware.js (Joi)\n");

	// Test 2.1: Validation réussie avec données valides
	try {
		const userData = {
			firstname: "Test",
			lastname: "Validate",
			email: `validate${Date.now()}@example.com`,
			password: "password123",
			birthdate: "1990-01-01",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 201) {
			logTest("Validation Joi - données valides", true, "201 Created");
		} else {
			logTest("Validation Joi - données valides", false, result.data.response);
		}
	} catch (error) {
		logTest("Validation Joi - données valides", false, error.message);
	}

	// Test 2.2: Validation échoue - champ requis manquant
	try {
		const userData = {
			firstname: "Test",
			email: "test@example.com",
			// lastname manquant
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 400 && result.data.data?.errors) {
			logTest(
				"Validation Joi - champ requis manquant",
				true,
				"400 avec erreurs"
			);
		} else {
			logTest(
				"Validation Joi - champ requis manquant",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Validation Joi - champ requis manquant", false, error.message);
	}

	// Test 2.3: Validation échoue - format email invalide
	try {
		const userData = {
			firstname: "Test",
			lastname: "User",
			email: "invalid-email",
			password: "password123",
			birthdate: "1990-01-01",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 400) {
			logTest("Validation Joi - email invalide", true, "400 Bad Request");
		} else {
			logTest(
				"Validation Joi - email invalide",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Validation Joi - email invalide", false, error.message);
	}

	// Test 2.4: Validation échoue - enum invalide
	try {
		const resourceData = {
			title: "Test",
			resource_type: "invalid_type",
			path: "/test.pdf",
			mime_type: "application/pdf",
			size: 1024,
			creator_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			"/resources",
			resourceData,
			validToken
		);

		if (result.status === 400) {
			logTest("Validation Joi - enum invalide", true, "resource_type rejeté");
		} else {
			logTest(
				"Validation Joi - enum invalide",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Validation Joi - enum invalide", false, error.message);
	}

	// Test 2.5: Messages d'erreur en français
	try {
		const userData = {
			firstname: "T",
			lastname: "U",
			email: "test@example.com",
			password: "123", // Trop court (min 6)
			birthdate: "1990-01-01",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 400 && result.data.data?.errors) {
			const errors = result.data.data.errors;
			const hasFrenchMessage = errors.some(
				(err) =>
					err.includes("caractères") ||
					err.includes("minimum") ||
					err.includes("requis")
			);

			logTest(
				"Messages d'erreur en français",
				hasFrenchMessage,
				"Messages FR détectés"
			);
		} else {
			logTest(
				"Messages d'erreur en français",
				false,
				"Pas d'erreurs détectées"
			);
		}
	} catch (error) {
		logTest("Messages d'erreur en français", false, error.message);
	}
}

// ========================================
// Test Suite 3: checkResourceAccess Middleware
// ========================================
async function testCheckResourceAccess() {
	console.log(
		"\n📋 Test Suite 3: Middleware checkResourceAccess.middleware.js\n"
	);

	let testResourceId = null;

	// Créer une ressource pour les tests
	try {
		const resourceData = {
			title: "Test Access Control",
			resource_type: "document",
			path: "/test.pdf",
			mime_type: "application/pdf",
			size: 1024,
			is_public: false,
			creator_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			"/resources",
			resourceData,
			validToken
		);
		testResourceId = result.data.data.resource._id;
	} catch (error) {
		console.log("⚠️  Impossible de créer ressource de test");
	}

	// Test 3.1: Créateur a accès automatique
	try {
		if (!testResourceId) throw new Error("Aucune ressource de test");

		const result = await request(
			"GET",
			`/resources/${testResourceId}`,
			null,
			validToken
		);

		if (result.status === 200) {
			logTest("Créateur a accès automatique", true, "Accès admin implicite");
		} else {
			logTest(
				"Créateur a accès automatique",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Créateur a accès automatique", false, error.message);
	}

	// Test 3.2: Ressource publique accessible sans token
	try {
		// Créer ressource publique
		const publicResourceData = {
			title: "Public Resource",
			resource_type: "document",
			path: "/public.pdf",
			mime_type: "application/pdf",
			size: 1024,
			is_public: true,
			creator_id: TEST_USER_ID,
		};

		const createResult = await request(
			"POST",
			"/resources",
			publicResourceData,
			validToken
		);
		const publicResourceId = createResult.data.data.resource._id;

		// Essayer d'accéder sans token
		const result = await request(
			"GET",
			`/resources/${publicResourceId}`,
			null,
			null
		);

		if (result.status === 200 || result.status === 401) {
			logTest(
				"Ressource publique accessible",
				result.status === 200,
				result.status === 401 ? "Auth requise même pour publiques" : "Accès OK"
			);
		}
	} catch (error) {
		logTest("Ressource publique accessible", false, error.message);
	}

	// Test 3.3: Ressource deleted retourne 404
	try {
		if (!testResourceId) throw new Error("Aucune ressource de test");

		// Supprimer la ressource (soft delete)
		const deleteResult = await request(
			"DELETE",
			`/resources/${testResourceId}`,
			null,
			validToken
		);

		if (deleteResult.status !== 200) {
			const errorMsg =
				deleteResult.data?.error ||
				deleteResult.data?.response ||
				"Erreur inconnue";
			const errorDetails = deleteResult.data?.details || "";
			const fullError = errorDetails
				? `${errorMsg} (${errorDetails})`
				: errorMsg;
			throw new Error(`DELETE échoué: ${deleteResult.status} - ${fullError}`);
		}

		// Essayer d'accéder
		const result = await request(
			"GET",
			`/resources/${testResourceId}`,
			null,
			validToken
		);

		if (result.status === 404) {
			logTest("Ressource deleted retourne 404", true, "Soft delete vérifié");
		} else {
			logTest(
				"Ressource deleted retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Ressource deleted retourne 404", false, error.message);
	}

	// Test 3.4: Skip si :id n'est pas ObjectId
	try {
		const result = await request("GET", "/resources/all", null, validToken);

		if (result.status === 200) {
			logTest(
				"Skip checkResourceAccess pour routes non-ID",
				true,
				"/all accessible"
			);
		} else {
			logTest(
				"Skip checkResourceAccess pour routes non-ID",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest(
			"Skip checkResourceAccess pour routes non-ID",
			false,
			error.message
		);
	}
}

// ========================================
// Test Suite 4: checkEventAccess Middleware
// ========================================
async function testCheckEventAccess() {
	console.log("\n📋 Test Suite 4: Middleware checkEventAccess.middleware.js\n");

	let testEventId = null;

	// Créer un événement pour les tests
	try {
		const eventData = {
			title: "Test Event Access",
			start_date: new Date(Date.now() + 86400000).toISOString(),
			end_date: new Date(Date.now() + 90000000).toISOString(),
			location: "Test Location",
			location_type: "physical",
			is_private: false,
			creator_id: TEST_USER_ID,
		};

		const result = await request("POST", "/events", eventData, validToken);
		testEventId = result.data.data._id;
	} catch (error) {
		console.log("⚠️  Impossible de créer événement de test");
	}

	// Test 4.1: Créateur a accès automatique
	try {
		if (!testEventId) throw new Error("Aucun événement de test");

		const result = await request(
			"GET",
			`/events/${testEventId}`,
			null,
			validToken
		);

		if (result.status === 200) {
			logTest("Créateur événement a accès auto", true, "Accès admin implicite");
		} else {
			logTest(
				"Créateur événement a accès auto",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Créateur événement a accès auto", false, error.message);
	}

	// Test 4.2: Événement deleted retourne 404
	try {
		if (!testEventId) throw new Error("Aucun événement de test");

		// Supprimer l'événement
		await request("DELETE", `/events/${testEventId}`, null, validToken);

		// Essayer d'accéder
		const result = await request(
			"GET",
			`/events/${testEventId}`,
			null,
			validToken
		);

		if (result.status === 404) {
			logTest("Événement deleted retourne 404", true, "Soft delete vérifié");
		} else {
			logTest(
				"Événement deleted retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Événement deleted retourne 404", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests Middlewares\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log(`🔑 Valid Token: ${validToken.substring(0, 20)}...`);
	console.log("=".repeat(60));

	try {
		await testAuthenticate();
		await testValidateMiddleware();
		await testCheckResourceAccess();
		await testCheckEventAccess();

		console.log("\n" + "=".repeat(60));
		console.log("✅ Tests middlewares terminés");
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
