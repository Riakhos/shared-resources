/**
 * 🌐 Bootstrap Fetch Polyfill
 *
 * Initialise fetch pour Node.js < 18
 * Charge undici ou node-fetch selon la disponibilité
 *
 * À importer en premier dans les fichiers de test:
 * import './test-bootstrap.js';
 */

// Vérifier si fetch est déjà disponible (Node 18+)
if (typeof globalThis.fetch === "undefined") {
	try {
		// Essayer d'importer undici (plus léger et performant)
		const { fetch: undiciFetch } = await import("undici");
		globalThis.fetch = undiciFetch;
		console.log("✅ Polyfill fetch: undici");
	} catch (e1) {
		try {
			// Fallback sur node-fetch
			const { default: nodeFetch } = await import("node-fetch");
			globalThis.fetch = nodeFetch;
			console.log("✅ Polyfill fetch: node-fetch");
		} catch (e2) {
			// Silent fail - laisser fetch undefined
			console.warn(
				"⚠️  Aucun polyfill fetch disponible - tests HTTP échoueront"
			);
		}
	}
}

export { };
