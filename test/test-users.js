/**
 * 🧪 Tests CRUD - Users
 *
 * Tests complets pour les endpoints utilisateurs :
 * - POST /api/v1/user/add
 * - GET /api/v1/user/all
 * - GET /api/v1/user/find/:idUser
 * - PUT /api/v1/user/update/:idUser
 * - DELETE /api/v1/user/delete/:idUser
 */

import "./test-bootstrap.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Configuration
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const BASE_URL = "http://localhost:8000/api/v1";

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
		headers: {
			"Content-Type": "application/json",
		},
	};

	if (token) {
		options.headers["Authorization"] = `Bearer ${token}`;
	}

	if (body) {
		options.body = JSON.stringify(body);
	}

	const response = await fetch(`${BASE_URL}${endpoint}`, options);
	const data = await response.json();
	return { status: response.status, data };
}

// Variables globales pour les tests
let createdUserId = null;

// ========================================
// Test Suite 1: POST /user/add
// ========================================
async function testCreateUser() {
	console.log("\n📋 Test Suite 1: POST /user/add\n");

	// Test 1.1: Création avec tous les champs requis
	try {
		const userData = {
			firstname: "Test",
			lastname: "User",
			email: `testuser.${Date.now()}@example.com`,
			password: "password123",
			birthdate: "1995-06-15",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 201 && result.data.data._id) {
			createdUserId = result.data.data._id;
			logTest(
				"Création utilisateur avec champs requis",
				true,
				`ID: ${createdUserId}`
			);
		} else {
			logTest(
				"Création utilisateur avec champs requis",
				false,
				result.data.response
			);
		}
	} catch (error) {
		logTest("Création utilisateur avec champs requis", false, error.message);
	}

	// Test 1.2: Création sans birthdate (doit échouer)
	try {
		const userData = {
			firstname: "Test",
			lastname: "NoBirthdate",
			email: `nobirth.${Date.now()}@example.com`,
			password: "password123",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 400) {
			logTest(
				"Validation échoue sans birthdate",
				true,
				"400 Bad Request attendu"
			);
		} else {
			logTest(
				"Validation échoue sans birthdate",
				false,
				"Devrait retourner 400"
			);
		}
	} catch (error) {
		logTest("Validation échoue sans birthdate", false, error.message);
	}

	// Test 1.3: Email duplicate (doit échouer)
	try {
		const userData = {
			firstname: "Duplicate",
			lastname: "Email",
			email: "jean.dupont@example.com", // Email existant
			password: "password123",
			birthdate: "1990-01-01",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 400) {
			logTest("Email duplicate rejeté", true, "400 Bad Request attendu");
		} else {
			logTest("Email duplicate rejeté", false, "Devrait retourner 400");
		}
	} catch (error) {
		logTest("Email duplicate rejeté", false, error.message);
	}

	// Test 1.4: Création avec champs optionnels
	try {
		const userData = {
			firstname: "Complete",
			lastname: "User",
			email: `complete.${Date.now()}@example.com`,
			password: "password123",
			birthdate: "1992-03-10",
			avatar: "https://example.com/avatar.jpg",
			bio: "Test bio",
			role: "edit",
		};

		const result = await request("POST", "/user/add", userData);

		if (result.status === 201) {
			logTest(
				"Création avec champs optionnels",
				true,
				"Avatar, bio, role inclus"
			);
		} else {
			logTest("Création avec champs optionnels", false, result.data.response);
		}
	} catch (error) {
		logTest("Création avec champs optionnels", false, error.message);
	}
}

// ========================================
// Test Suite 2: GET /user/all
// ========================================
async function testGetAllUsers() {
	console.log("\n📋 Test Suite 2: GET /user/all\n");

	// Test 2.1: Liste tous les utilisateurs actifs
	try {
		const result = await request("GET", "/user/all");

		if (result.status === 200 && Array.isArray(result.data.data)) {
			const activeUsers = result.data.data;
			logTest(
				"Récupération liste utilisateurs",
				true,
				`${activeUsers.length} utilisateurs actifs`
			);

			// Vérifier qu'aucun utilisateur deleted n'est retourné
			const hasDeletedUsers = activeUsers.some(
				(user) => user.isActive === false
			);
			logTest(
				"Filtre soft delete appliqué",
				!hasDeletedUsers,
				hasDeletedUsers
					? "Des utilisateurs deleted sont présents"
					: "Seulement actifs"
			);
		} else {
			logTest("Récupération liste utilisateurs", false, result.data.response);
		}
	} catch (error) {
		logTest("Récupération liste utilisateurs", false, error.message);
	}
}

// ========================================
// Test Suite 3: GET /user/find/:idUser
// ========================================
async function testGetUserById() {
	console.log("\n📋 Test Suite 3: GET /user/find/:idUser\n");

	// Test 3.1: Récupération utilisateur existant
	try {
		if (!createdUserId) {
			throw new Error("Aucun utilisateur créé pour le test");
		}

		const result = await request("GET", `/user/find/${createdUserId}`);

		if (result.status === 200 && result.data.data._id === createdUserId) {
			logTest(
				"Récupération utilisateur par ID",
				true,
				`Firstname: ${result.data.data.firstname}`
			);
		} else {
			logTest("Récupération utilisateur par ID", false, result.data.response);
		}
	} catch (error) {
		logTest("Récupération utilisateur par ID", false, error.message);
	}

	// Test 3.2: ID inexistant (404)
	try {
		const fakeId = "507f1f77bcf86cd799439011";
		const result = await request("GET", `/user/find/${fakeId}`);

		if (result.status === 404) {
			logTest("ID inexistant retourne 404", true, "404 Not Found attendu");
		} else {
			logTest("ID inexistant retourne 404", false, `Status: ${result.status}`);
		}
	} catch (error) {
		logTest("ID inexistant retourne 404", false, error.message);
	}

	// Test 3.3: ID invalide (400)
	try {
		const invalidId = "invalid-id-format";
		const result = await request("GET", `/user/find/${invalidId}`);

		if (result.status === 400 || result.status === 500) {
			logTest("ID invalide rejeté", true, `Status: ${result.status}`);
		} else {
			logTest("ID invalide rejeté", false, "Devrait retourner 400 ou 500");
		}
	} catch (error) {
		logTest("ID invalide rejeté", false, error.message);
	}
}

// ========================================
// Test Suite 4: PUT /user/update/:idUser
// ========================================
async function testUpdateUser() {
	console.log("\n📋 Test Suite 4: PUT /user/update/:idUser\n");

	// Test 4.1: Mise à jour champs autorisés
	try {
		if (!createdUserId) {
			throw new Error("Aucun utilisateur créé pour le test");
		}

		const updates = {
			firstname: "UpdatedFirstname",
			lastname: "UpdatedLastname",
			bio: "Nouvelle bio",
		};

		const result = await request(
			"PUT",
			`/user/update/${createdUserId}`,
			updates
		);

		if (
			result.status === 200 &&
			result.data.data.firstname === "UpdatedFirstname"
		) {
			logTest(
				"Mise à jour champs autorisés",
				true,
				"Firstname, lastname, bio modifiés"
			);
		} else {
			logTest("Mise à jour champs autorisés", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour champs autorisés", false, error.message);
	}

	// Test 4.2: Tentative modification password (doit échouer)
	try {
		const updates = {
			password: "newpassword123",
		};

		const result = await request(
			"PUT",
			`/user/update/${createdUserId}`,
			updates
		);

		if (result.status === 400) {
			logTest(
				"Password exclu de la mise à jour",
				true,
				"400 attendu pour password"
			);
		} else {
			logTest(
				"Password exclu de la mise à jour",
				false,
				"Password ne devrait pas être modifiable"
			);
		}
	} catch (error) {
		logTest("Password exclu de la mise à jour", false, error.message);
	}

	// Test 4.3: Tentative modification email (doit échouer)
	try {
		const updates = {
			email: "newemail@example.com",
		};

		const result = await request(
			"PUT",
			`/user/update/${createdUserId}`,
			updates
		);

		if (result.status === 400) {
			logTest("Email exclu de la mise à jour", true, "400 attendu pour email");
		} else {
			logTest(
				"Email exclu de la mise à jour",
				false,
				"Email ne devrait pas être modifiable"
			);
		}
	} catch (error) {
		logTest("Email exclu de la mise à jour", false, error.message);
	}

	// Test 4.4: Mise à jour role
	try {
		const updates = {
			role: "admin",
		};

		const result = await request(
			"PUT",
			`/user/update/${createdUserId}`,
			updates
		);

		if (result.status === 200 && result.data.data.role === "admin") {
			logTest("Mise à jour role", true, "Role modifié en admin");
		} else {
			logTest("Mise à jour role", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour role", false, error.message);
	}
}

// ========================================
// Test Suite 5: DELETE /user/delete/:idUser
// ========================================
async function testDeleteUser() {
	console.log("\n📋 Test Suite 5: DELETE /user/delete/:idUser\n");

	// Test 5.1: Soft delete d'un utilisateur
	try {
		if (!createdUserId) {
			throw new Error("Aucun utilisateur créé pour le test");
		}

		const result = await request("DELETE", `/user/delete/${createdUserId}`);

		if (result.status === 200 && result.data.data.isActive === false) {
			logTest("Soft delete appliqué", true, "isActive: false");
		} else {
			logTest("Soft delete appliqué", false, result.data.response);
		}
	} catch (error) {
		logTest("Soft delete appliqué", false, error.message);
	}

	// Test 5.2: Utilisateur deleted ne doit plus apparaître dans GET /all
	try {
		const result = await request("GET", "/user/all");

		if (result.status === 200) {
			const deletedUserPresent = result.data.data.some(
				(user) => user._id === createdUserId
			);

			logTest(
				"Utilisateur deleted exclu de GET /all",
				!deletedUserPresent,
				deletedUserPresent
					? "Utilisateur deleted visible"
					: "Correctement filtré"
			);
		} else {
			logTest(
				"Utilisateur deleted exclu de GET /all",
				false,
				result.data.response
			);
		}
	} catch (error) {
		logTest("Utilisateur deleted exclu de GET /all", false, error.message);
	}

	// Test 5.3: GET /find/:id d'un utilisateur deleted (404)
	try {
		const result = await request("GET", `/user/find/${createdUserId}`);

		if (result.status === 404) {
			logTest("GET deleted user retourne 404", true, "404 Not Found attendu");
		} else {
			logTest(
				"GET deleted user retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("GET deleted user retourne 404", false, error.message);
	}
}

// ========================================
// Exécution des tests
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests CRUD - Users\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log("=".repeat(60));

	try {
		await testCreateUser();
		await testGetAllUsers();
		await testGetUserById();
		await testUpdateUser();
		await testDeleteUser();

		console.log("\n" + "=".repeat(60));
		console.log("✅ Tests terminés avec succès");
		console.log("=".repeat(60));
	} catch (error) {
		console.error("\n❌ Erreur lors de l'exécution des tests:", error.message);
		process.exit(1);
	}
}

// Lancement si exécuté directement
if (import.meta.url === `file://${process.argv[1]}`) {
	runAllTests();
}

export { runAllTests };
