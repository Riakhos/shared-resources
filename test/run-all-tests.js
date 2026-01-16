/**
 * 🧪 Lanceur de Tous les Tests
 *
 * Exécute tous les fichiers de test dans l'ordre :
 * 1. test-utils.js - Tests utilitaires
 * 2. test-middlewares.js - Tests middlewares
 * 3. test-users.js - Tests CRUD Users
 * 4. test-resources.js - Tests CRUD Resources
 * 5. test-events.js - Tests CRUD Events
 * 6. test-notifications.js - Tests CRUD Notifications (si activé)
 */

import './test-bootstrap.js';

import { runAllTests as testUtils } from "./test-utils.js";
import { runAllTests as testMiddlewares } from "./test-middlewares.js";
import { runAllTests as testUsers } from "./test-users.js";
import { runAllTests as testResources } from "./test-resources.js";
import { runAllTests as testEvents } from "./test-events.js";
import { runAllTests as testNotifications } from "./test-notifications.js";

// Compteurs de résultats
let totalSuites = 0;
let passedSuites = 0;
let failedSuites = 0;
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

// Fonction pour capturer les logs et compter les tests
let capturedLogs = "";
const originalLog = console.log;
const originalError = console.error;

function captureLog(...args) {
	const message = args.join(" ");
	capturedLogs += message + "\n";
	originalLog(...args);
}

function captureError(...args) {
	const message = args.join(" ");
	capturedLogs += message + "\n";
	originalError(...args);
}

// Fonction pour compter les ✅ PASS et ❌ FAIL dans les logs
function countTestResults(logs) {
	const passMatches = logs.match(/✅ PASS/g) || [];
	const failMatches = logs.match(/❌ FAIL/g) || [];
	return {
		passed: passMatches.length,
		failed: failMatches.length,
	};
}

// Fonction pour exécuter un test et capturer le résultat
async function runTestSuite(name, testFunction) {
	totalSuites++;
	console.log("\n\n");
	console.log("═".repeat(70));
	console.log(`🔷 ${name}`);
	console.log("═".repeat(70));

	const startTime = Date.now();
	capturedLogs = ""; // Réinitialiser les logs capturés
	
	// Remplacer temporairement console.log et console.error
	console.log = captureLog;
	console.error = captureError;

	try {
		await testFunction();
		const duration = ((Date.now() - startTime) / 1000).toFixed(2);
		
		// Restaurer console
		console.log = originalLog;
		console.error = originalError;
		
		// Compter les tests passés/échoués
		const { passed, failed } = countTestResults(capturedLogs);
		passedTests += passed;
		failedTests += failed;
		totalTests += passed + failed;
		
		// Déterminer le statut de la suite
		if (failed > 0) {
			failedSuites++;
			console.log(`\n⚠️  ${name} - ${passed} PASS, ${failed} FAIL (${duration}s)`);
		} else {
			passedSuites++;
			console.log(`\n✅ ${name} - SUCCÈS (${duration}s)`);
		}
	} catch (error) {
		const duration = ((Date.now() - startTime) / 1000).toFixed(2);
		
		// Restaurer console
		console.log = originalLog;
		console.error = originalError;
		
		failedSuites++;
		console.error(`\n❌ ${name} - ÉCHEC (${duration}s)`);
		console.error(`   Erreur: ${error.message}`);
	}
}

// Fonction principale
async function runAllTests() {
	const startTime = Date.now();

	console.clear(); // Nettoyer le terminal

	console.log("\n");
	console.log("╔" + "═".repeat(68) + "╗");
	console.log("║" + " ".repeat(68) + "║");
	console.log(
		"║" + " ".repeat(15) + "🧪 SUITE COMPLÈTE DE TESTS" + " ".repeat(27) + "║"
	);
	console.log(
		"║" + " ".repeat(20) + "SharedResources API" + " ".repeat(29) + "║"
	);
	console.log("║" + " ".repeat(68) + "║");
	console.log("╚" + "═".repeat(68) + "╝");
	console.log("\n");

	console.log("📋 Tests à exécuter:");
	console.log("  1. Utils (response.js, generateToken.js)");
	console.log("  2. Middlewares (authenticate, validate, checkAccess)");
	console.log("  3. Users CRUD (POST, GET, PUT, DELETE)");
	console.log("  4. Resources CRUD (POST, GET, PUT, DELETE, Access, Versions)");
	console.log("  5. Events CRUD (POST, GET, PUT, DELETE, RSVP)");
	console.log("  6. Notifications CRUD (si module activé)");
	console.log("\n");

	// Exécuter tous les tests
	await runTestSuite("1. Tests Utilitaires", testUtils);
	await runTestSuite("2. Tests Middlewares", testMiddlewares);
	await runTestSuite("3. Tests CRUD Users", testUsers);
	await runTestSuite("4. Tests CRUD Resources", testResources);
	await runTestSuite("5. Tests CRUD Events", testEvents);
	await runTestSuite("6. Tests CRUD Notifications", testNotifications);

	// Résumé final
	const totalDuration = ((Date.now() - startTime) / 1000).toFixed(2);

	console.log("\n\n");
	console.log("╔" + "═".repeat(68) + "╗");
	console.log("║" + " ".repeat(68) + "║");
	console.log("║" + " ".repeat(22) + "📊 RÉSUMÉ FINAL" + " ".repeat(31) + "║");
	console.log("║" + " ".repeat(68) + "║");
	console.log("╚" + "═".repeat(68) + "╝");
	console.log("\n");

	console.log(`📋 Suites exécutées : ${totalSuites}`);
	console.log(`✅ Suites réussies  : ${passedSuites}`);
	console.log(`❌ Suites échouées  : ${failedSuites}`);
	console.log(`⏱️  Durée totale     : ${totalDuration}s`);
	console.log("\n");

	console.log(`📋 Tests exécutés   : ${totalTests}`);
	console.log(`✅ Tests réussis    : ${passedTests}`);
	console.log(`❌ Tests échoués    : ${failedTests}`);
	console.log("\n");

	// Taux de réussite
	const successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;
	console.log(`📈 Taux de réussite : ${successRate}%`);

	// Barre de progression visuelle
	const barLength = 50;
	const filledLength = totalTests > 0 ? Math.round((passedTests / totalTests) * barLength) : 0;
	const emptyLength = barLength - filledLength;
	const progressBar = "█".repeat(filledLength) + "░".repeat(emptyLength);

	console.log(`\n[${progressBar}]`);

	// Message final
	console.log("\n");
	if (failedTests === 0) {
		console.log("🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS ! 🎉");
		console.log("✅ L'API est prête pour le déploiement.");
	} else if (failedTests <= 3) {
		console.log(
			`⚠️  ${failedTests} test(s) échoué(s) - Correctionss mineures nécessaires`
		);
		console.log("🔍 Consultez le résumé ci-dessus pour les détails.");
	} else {
		console.log(
			`⚠️  ${failedTests} test(s) échoué(s) - Corrections importantes nécessaires`
		);
		console.log("🔍 Consultez les logs ci-dessus pour plus de détails.");
	}

	console.log("\n" + "═".repeat(70));
	console.log("\n");

	// Exit code approprié
	process.exit(failedTests > 0 ? 1 : 0);
}

// Exécution
runAllTests().catch((error) => {
	console.error("\n❌ ERREUR CRITIQUE lors de l'exécution des tests:");
	console.error(error);
	process.exit(1);
});
