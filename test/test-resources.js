/**
 * 🧪 Tests CRUD - Resources
 *
 * Tests complets pour les endpoints ressources :
 * - POST /api/v1/resources
 * - GET /api/v1/resources/all
 * - GET /api/v1/resources/:id
 * - PUT /api/v1/resources/:id
 * - DELETE /api/v1/resources/:id
 * - GET /api/v1/resources/:id/versions
 * - POST /api/v1/resources/:resourceId/access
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

// Variables globales
let createdResourceId = null;

// ========================================
// Test Suite 1: POST /resources
// ========================================
async function testCreateResource() {
	console.log("\n📋 Test Suite 1: POST /resources\n");

	// Test 1.1: Création ressource document
	try {
		const resourceData = {
			title: "Document Test",
			description: "Document de test",
			resource_type: "document",
			path: "/uploads/test.pdf",
			mime_type: "application/pdf",
			size: 2048,
			is_public: false,
			creator_id: TEST_USER_ID,
		};

		const result = await request("POST", "/resources", resourceData);

		if (result.status === 201 && result.data.data.resource._id) {
			createdResourceId = result.data.data.resource._id;
			logTest("Création ressource document", true, `ID: ${createdResourceId}`);

			// Vérifier que la version 1.0 a été créée
			if (
				result.data.data.version &&
				result.data.data.version.version === "1.0"
			) {
				logTest(
					"Version 1.0 créée automatiquement",
					true,
					"Version initiale présente"
				);
			} else {
				logTest(
					"Version 1.0 créée automatiquement",
					false,
					"Version manquante"
				);
			}
		} else {
			logTest("Création ressource document", false, result.data.response);
		}
	} catch (error) {
		logTest("Création ressource document", false, error.message);
	}

	// Test 1.2: Validation type ressource
	try {
		const resourceData = {
			title: "Invalid Type",
			resource_type: "invalid_type",
			path: "/uploads/test.txt",
			mime_type: "text/plain",
			size: 100,
			creator_id: TEST_USER_ID,
		};

		const result = await request("POST", "/resources", resourceData);

		if (result.status === 400) {
			logTest(
				"Validation resource_type",
				true,
				"400 attendu pour type invalide"
			);
		} else {
			logTest(
				"Validation resource_type",
				false,
				"Devrait rejeter type invalide"
			);
		}
	} catch (error) {
		logTest("Validation resource_type", false, error.message);
	}

	// Test 1.3: Création avec parent_id (hiérarchie)
	try {
		const resourceData = {
			title: "Document Enfant",
			description: "Sous-document",
			resource_type: "document",
			path: "/uploads/child.pdf",
			mime_type: "application/pdf",
			size: 1024,
			creator_id: TEST_USER_ID,
			parent_id: createdResourceId,
		};

		const result = await request("POST", "/resources", resourceData);

		if (
			result.status === 201 &&
			result.data.data.resource.parent === createdResourceId
		) {
			logTest(
				"Création ressource enfant (hiérarchie)",
				true,
				"Parent_id assigné"
			);
		} else {
			logTest(
				"Création ressource enfant (hiérarchie)",
				false,
				result.data.response
			);
		}
	} catch (error) {
		logTest("Création ressource enfant (hiérarchie)", false, error.message);
	}

	// Test 1.4: Ressource publique
	try {
		const resourceData = {
			title: "Document Public",
			resource_type: "document",
			path: "/uploads/public.pdf",
			mime_type: "application/pdf",
			size: 512,
			is_public: true,
			creator_id: TEST_USER_ID,
		};

		const result = await request("POST", "/resources", resourceData);

		if (result.status === 201 && result.data.data.resource.is_public === true) {
			logTest("Création ressource publique", true, "is_public: true");
		} else {
			logTest("Création ressource publique", false, result.data.response);
		}
	} catch (error) {
		logTest("Création ressource publique", false, error.message);
	}
}

// ========================================
// Test Suite 2: GET /resources/all
// ========================================
async function testGetAllResources() {
	console.log("\n📋 Test Suite 2: GET /resources/all\n");

	try {
		const result = await request("GET", "/resources/all");

		if (result.status === 200 && Array.isArray(result.data.data)) {
			logTest(
				"Liste toutes les ressources",
				true,
				`${result.data.data.length} ressources`
			);

			// Vérifier qu'aucune ressource deleted n'est présente
			const hasDeleted = result.data.data.some((res) => res.deletedAt !== null);
			logTest(
				"Filtre soft delete appliqué",
				!hasDeleted,
				hasDeleted ? "Des ressources deleted présentes" : "Seulement actives"
			);
		} else {
			logTest("Liste toutes les ressources", false, result.data.response);
		}
	} catch (error) {
		logTest("Liste toutes les ressources", false, error.message);
	}
}

// ========================================
// Test Suite 3: GET /resources/:id
// ========================================
async function testGetResourceById() {
	console.log("\n📋 Test Suite 3: GET /resources/:id\n");

	// Test 3.1: Récupération ressource existante
	try {
		if (!createdResourceId) {
			throw new Error("Aucune ressource créée pour le test");
		}

		const result = await request("GET", `/resources/${createdResourceId}`);

		if (result.status === 200 && result.data.data._id === createdResourceId) {
			logTest(
				"Récupération ressource par ID",
				true,
				`Title: ${result.data.data.title}`
			);
		} else {
			logTest("Récupération ressource par ID", false, result.data.response);
		}
	} catch (error) {
		logTest("Récupération ressource par ID", false, error.message);
	}

	// Test 3.2: Ressource inexistante (404)
	try {
		const fakeId = "507f1f77bcf86cd799439011";
		const result = await request("GET", `/resources/${fakeId}`);

		if (result.status === 404) {
			logTest(
				"Ressource inexistante retourne 404",
				true,
				"404 Not Found attendu"
			);
		} else {
			logTest(
				"Ressource inexistante retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("Ressource inexistante retourne 404", false, error.message);
	}
}

// ========================================
// Test Suite 4: POST /resources/:resourceId/access
// ========================================
async function testGrantAccess() {
	console.log("\n📋 Test Suite 4: POST /resources/:resourceId/access\n");

	const SECOND_USER_ID = "6968aeeda4c836f76d3fb77d";

	// Test 4.1: Accorder accès view
	try {
		if (!createdResourceId) {
			throw new Error("Aucune ressource créée pour le test");
		}

		const accessData = {
			user_id: SECOND_USER_ID,
			access_type: "view",
			granted_by_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			`/resources/${createdResourceId}/access`,
			accessData
		);

		if (result.status === 201 && result.data.data.access_type === "view") {
			logTest("Accorder accès view", true, `User: ${SECOND_USER_ID}`);
		} else {
			logTest("Accorder accès view", false, result.data.response);
		}
	} catch (error) {
		logTest("Accorder accès view", false, error.message);
	}

	// Test 4.2: Mise à jour accès (upsert)
	try {
		const accessData = {
			user_id: SECOND_USER_ID,
			access_type: "edit",
			granted_by_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			`/resources/${createdResourceId}/access`,
			accessData
		);

		if (result.status === 200 && result.data.data.access_type === "edit") {
			logTest("Mise à jour accès (upsert)", true, "View → Edit");
		} else {
			logTest("Mise à jour accès (upsert)", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour accès (upsert)", false, error.message);
	}

	// Test 4.3: Validation access_type
	try {
		const accessData = {
			user_id: SECOND_USER_ID,
			access_type: "invalid_access",
			granted_by_id: TEST_USER_ID,
		};

		const result = await request(
			"POST",
			`/resources/${createdResourceId}/access`,
			accessData
		);

		if (result.status === 400) {
			logTest("Validation access_type", true, "400 attendu pour type invalide");
		} else {
			logTest("Validation access_type", false, "Devrait rejeter type invalide");
		}
	} catch (error) {
		logTest("Validation access_type", false, error.message);
	}
}

// ========================================
// Test Suite 5: PUT /resources/:id
// ========================================
async function testUpdateResource() {
	console.log("\n📋 Test Suite 5: PUT /resources/:id\n");

	// Test 5.1: Mise à jour titre et description
	try {
		if (!createdResourceId) {
			throw new Error("Aucune ressource créée pour le test");
		}

		const updates = {
			title: "Titre Mis à Jour",
			description: "Nouvelle description",
			updated_by_id: TEST_USER_ID,
		};

		const result = await request(
			"PUT",
			`/resources/${createdResourceId}`,
			updates
		);

		if (
			result.status === 200 &&
			result.data.data.resource.title === "Titre Mis à Jour"
		) {
			logTest(
				"Mise à jour titre et description",
				true,
				"Nouvelle version créée"
			);

			// Vérifier nouvelle version
			if (result.data.data.version) {
				logTest(
					"Nouvelle version incrémentée",
					true,
					`Version: ${result.data.data.version.version}`
				);
			}
		} else {
			logTest("Mise à jour titre et description", false, result.data.response);
		}
	} catch (error) {
		logTest("Mise à jour titre et description", false, error.message);
	}
}

// ========================================
// Test Suite 6: GET /resources/:id/versions
// ========================================
async function testGetVersions() {
	console.log("\n📋 Test Suite 6: GET /resources/:id/versions\n");

	try {
		if (!createdResourceId) {
			throw new Error("Aucune ressource créée pour le test");
		}

		const result = await request(
			"GET",
			`/resources/${createdResourceId}/versions`
		);

		if (result.status === 200 && Array.isArray(result.data.data)) {
			logTest(
				"Liste des versions",
				result.data.data.length > 0,
				`${result.data.data.length} version(s) trouvée(s)`
			);

			// Vérifier ordre chronologique
			if (result.data.data.length > 1) {
				const sorted = result.data.data.every(
					(v, i, arr) => i === 0 || arr[i - 1].createdAt >= v.createdAt
				);
				logTest("Versions triées par date", sorted, "Ordre décroissant");
			}
		} else {
			logTest("Liste des versions", false, result.data.response);
		}
	} catch (error) {
		logTest("Liste des versions", false, error.message);
	}
}

// ========================================
// Test Suite 7: DELETE /resources/:id
// ========================================
async function testDeleteResource() {
	console.log("\n📋 Test Suite 7: DELETE /resources/:id\n");

	// Test 7.1: Soft delete
	try {
		if (!createdResourceId) {
			throw new Error("Aucune ressource créée pour le test");
		}

		const result = await request("DELETE", `/resources/${createdResourceId}`);

		if (result.status === 200 && result.data.data.deletedAt) {
			logTest("Soft delete appliqué", true, "deletedAt défini");
		} else {
			logTest("Soft delete appliqué", false, result.data.response);
		}
	} catch (error) {
		logTest("Soft delete appliqué", false, error.message);
	}

	// Test 7.2: GET ressource deleted (404)
	try {
		const result = await request("GET", `/resources/${createdResourceId}`);

		if (result.status === 404) {
			logTest("GET ressource deleted retourne 404", true, "404 attendu");
		} else {
			logTest(
				"GET ressource deleted retourne 404",
				false,
				`Status: ${result.status}`
			);
		}
	} catch (error) {
		logTest("GET ressource deleted retourne 404", false, error.message);
	}
}

// ========================================
// Exécution
// ========================================
async function runAllTests() {
	console.log("🚀 Démarrage des tests CRUD - Resources\n");
	console.log(`📡 Base URL: ${BASE_URL}`);
	console.log(`🔑 Token: ${testToken.substring(0, 20)}...`);
	console.log("=".repeat(60));

	try {
		await testCreateResource();
		await testGetAllResources();
		await testGetResourceById();
		await testGrantAccess();
		await testUpdateResource();
		await testGetVersions();
		await testDeleteResource();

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
