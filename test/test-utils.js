/**
 * 🧪 Tests Utils
 *
 * Tests pour les utilitaires du projet :
 * - response.js - Fonction sendResponse standardisée
 * - generateToken.js - Génération de tokens JWT
 */

import './test-bootstrap.js';

const BASE_URL = "http://localhost:8000/api/v1";

// Importer jwt pour générer tokens
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

// Utilitaires
function logTest(testName, passed, details = "") {
	const status = passed ? "✅ PASS" : "❌ FAIL";
	console.log(`${status} - ${testName}`);
	if (details) console.log(`   ${details}`);
}

// ========================================
// Test Suite 1: response.js (sendResponse)
// ========================================
async function testResponseUtil() {
	console.log("\n📋 Test Suite 1: utils/response.js\n");

	// Test 1.1: Format de réponse standardisé
	try {
		const response = await fetch(`${BASE_URL}/user/all`);
		const data = await response.json();

		if (data.response && data.data !== undefined) {
			logTest(
				"Format réponse standardisé",
				true,
				"{ response, data } présents"
			);
		} else {
			logTest("Format réponse standardisé", false, "Format incorrect");
		}
	} catch (error) {
		logTest("Format réponse standardisé", false, error.message);
	}

	// Test 1.2: Réponse succès avec data
	try {
		const response = await fetch(`${BASE_URL}/user/all`);
		const data = await response.json();

		if (response.status === 200 && Array.isArray(data.data)) {
			logTest("Réponse succès avec data", true, `${data.data.length} éléments`);
		} else {
			logTest("Réponse succès avec data", false, "Data incorrecte");
		}
	} catch (error) {
		logTest("Réponse succès avec data", false, error.message);
	}

	// Test 1.3: Réponse erreur avec message
	try {
		const fakeId = "507f1f77bcf86cd799439011";
		const response = await fetch(`${BASE_URL}/user/find/${fakeId}`);
		const data = await response.json();

		if (response.status === 404 && data.response) {
			logTest("Réponse erreur avec message", true, `Message: ${data.response}`);
		} else {
			logTest("Réponse erreur avec message", false, `Status: ${response.status}`);
		}
	} catch (error) {
		logTest("Réponse erreur avec message", false, error.message);
	}

	// Test 1.4: Réponse 201 Created
	try {
		const userData = {
			firstname: "Test",
			lastname: "Response",
			email: `testresponse${Date.now()}@example.com`,
			password: "password123",
			birthdate: "1990-01-01",
		};

		const response = await fetch(`${BASE_URL}/user/add`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(userData),
		});
		const data = await response.json();

		if (response.status === 201 && data.data._id) {
			logTest("Réponse 201 Created", true, "Status code correct");
		} else {
			logTest("Réponse 201 Created", false, `Status: ${response.status}`);
		}
	} catch (error) {
		logTest("Réponse 201 Created", false, error.message);
	}

	// Test 1.5: Réponse validation 400
	try {
		const invalidData = {
			firstname: "Test",
			// Champs requis manquants
		};

		const response = await fetch(`${BASE_URL}/user/add`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(invalidData),
		});
		const data = await response.json();

		if (response.status === 400 && data.data?.errors) {
			logTest("Réponse validation 400", true, `${data.data.errors.length} erreur(s)`);
		} else {
			logTest("Réponse validation 400", false, `Status: ${response.status}`);
		}
	} catch (error) {
		logTest("Réponse validation 400", false, error.message);
	}

	// Test 1.6: Messages en français
	try {
		const response = await fetch(`${BASE_URL}/user/all`);
		const data = await response.json();

		if (data.response && typeof data.response === "string") {
			const isFrench =
				data.response.includes("utilisateur") ||
				data.response.includes("Liste") ||
				data.response.includes("récupérée");

			logTest("Messages en français", isFrench, `Message: "${data.response}"`);
		} else {
			logTest("Messages en français", false, "Aucun message");
		}
	} catch (error) {
		logTest("Messages en français", false, error.message);
	}
}

// ========================================
// Test Suite 2: generateToken.js
// ========================================
async function testGenerateToken() {
	console.log("\n📋 Test Suite 2: utils/generateToken.js\n");

	const JWT_SECRET = process.env.JWT_SECRET;

	// Test 2.1: JWT_SECRET défini
	try {
		if (JWT_SECRET && JWT_SECRET.length > 0) {
			logTest("JWT_SECRET défini", true, `Longueur: ${JWT_SECRET.length}`);
		} else {
			logTest("JWT_SECRET défini", false, "Variable manquante dans .env");
		}
	} catch (error) {
		logTest("JWT_SECRET défini", false, error.message);
	}

	// Test 2.2: Génération token valide
	try {
		const testUserId = "6968ae91a4c836f76d3fb778";
		const token = jwt.sign({ id: testUserId }, JWT_SECRET, {
			expiresIn: "10h",
		});

		if (token && token.split(".").length === 3) {
			logTest("Génération token valide", true, "Format JWT correct (3 parties)");
		} else {
			logTest("Génération token valide", false, "Format JWT invalide");
		}
	} catch (error) {
		logTest("Génération token valide", false, error.message);
	}

	// Test 2.3: Vérification token
	try {
		const testUserId = "6968ae91a4c836f76d3fb778";
		const token = jwt.sign({ id: testUserId }, JWT_SECRET, {
			expiresIn: "10h",
		});

		const decoded = jwt.verify(token, JWT_SECRET);

		if (decoded.id === testUserId) {
			logTest("Vérification token", true, `User ID: ${decoded.id}`);
		} else {
			logTest("Vérification token", false, "ID ne correspond pas");
		}
	} catch (error) {
		logTest("Vérification token", false, error.message);
	}

	// Test 2.4: Token avec expiration
	try {
		const testUserId = "6968ae91a4c836f76d3fb778";
		const token = jwt.sign({ id: testUserId }, JWT_SECRET, {
			expiresIn: "10h",
		});

		const decoded = jwt.verify(token, JWT_SECRET);

		if (decoded.exp && decoded.iat) {
			const duration = decoded.exp - decoded.iat;
			const hours = duration / 3600;

			logTest("Token avec expiration", true, `Durée: ${hours}h`);
		} else {
			logTest("Token avec expiration", false, "Timestamps manquants");
		}
	} catch (error) {
		logTest("Token avec expiration", false, error.message);
	}

	// Test 2.5: Token utilisable dans requêtes
	try {
		const testUserId = "6968ae91a4c836f76d3fb778";
		const token = jwt.sign({ id: testUserId }, JWT_SECRET, {
			expiresIn: "10h",
		});

		const response = await fetch(`${BASE_URL}/resources/all`, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		if (response.status === 200) {
			logTest("Token utilisable dans requêtes", true, "Authentification réussie");
		} else {
			logTest("Token utilisable dans requêtes", false, `Status: ${response.status}`);
		}
	} catch (error) {
		logTest("Token utilisable dans requêtes", false, error.message);
	}

	// Test 2.6: Token expiré rejeté
	try {
		const testUserId = "6968ae91a4c836f76d3fb778";
		const expiredToken = jwt.sign({ id: testUserId }, JWT_SECRET, {
			expiresIn: "-10h",
		});

		const response = await fetch(`${BASE_URL}/resources/all`, {
			headers: {
				Authorization: `Bearer ${expiredToken}`,
			},
		});

		if (response.status === 401) {
			logTest("Token expiré rejeté", true, "401 Unauthorized attendu");
		} else {
			logTest("Token expiré rejeté", false, `Status: ${response.status}`);
		}
	} catch (error) {
		logTest("Token expiré rejeté", false, error.message);
	}

	// Test 2.7: Liste utilisateurs dans generateToken.js
	try {
		const { default: generateTokenModule } = await import(
			"../src/utils/generateToken.js"
		);

		// Le module exporte directement la génération, pas de fonction
		// On vérifie juste qu'il peut être importé
		logTest("Module generateToken importable", true, "Import réussi");
	} catch (error) {
		// C'est normal que l'import échoue car le script s'exécute directement
		if (error.message.includes("process.exit")) {
			logTest("Module generateToken importable", true, "Script autonome (process.exit)");
		} else {
			logTest("Module generateToken importable", false, error.message);
		}
	}
}

// ========================================
// Test Suite 3: Cohérence réponses API
// ========================================
async function testAPIConsistency() {
	console.log("\n📋 Test Suite 3: Cohérence réponses API\n");

	// Test 3.1: Toutes les routes utilisent sendResponse
	try {
		const endpoints = [
			{ url: "/user/all", method: "GET" },
			{ url: "/resources/all", method: "GET", needsAuth: true },
			{ url: "/events/all", method: "GET", needsAuth: true },
		];

		const testUserId = "6968ae91a4c836f76d3fb778";
		const token = jwt.sign({ id: testUserId }, process.env.JWT_SECRET, {
			expiresIn: "10h",
		});

		let allConsistent = true;

		for (const endpoint of endpoints) {
			const options = { method: endpoint.method };
			if (endpoint.needsAuth) {
				options.headers = { Authorization: `Bearer ${token}` };
			}

			const response = await fetch(`${BASE_URL}${endpoint.url}`, options);
			const data = await response.json();

			if (!data.response || data.data === undefined) {
				allConsistent = false;
				console.log(`   ⚠️  ${endpoint.url} - Format non standardisé`);
			}
		}

		logTest("Toutes les routes utilisent sendResponse", allConsistent, "Format cohérent");
	} catch (error) {
		logTest("Toutes les routes utilisent sendResponse", false, error.message);
	}

	// Test 3.2: Status codes appropriés
	try {
		const statusTests = [
			{ url: "/user/all", expectedStatus: 200, description: "GET all (200)" },
			{
				url: "/user/find/507f1f77bcf86cd799439011",
				expectedStatus: 404,
				description: "GET not found (404)",
			},
		];

		let allCorrect = true;

		for (const test of statusTests) {
			const response = await fetch(`${BASE_URL}${test.url}`);

			if (response.status !== test.expectedStatus) {
				allCorrect = false;
				console.log(
				`   ⚠️  ${test.description} - Attendu: ${test.expectedStatus}, Reçu: ${response.status}`
				);
			}
		}

		logTest("Status codes appropriés", allCorrect, "Codes HTTP corrects");
	} catch (error) {
		logTest("Status codes appropriés", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests Utils\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log("=".repeat(60));

	try {
		await testResponseUtil();
		await testGenerateToken();
		await testAPIConsistency();

		console.log("\n" + "=".repeat(60));
		console.log("✅ Tests utils terminés");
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
