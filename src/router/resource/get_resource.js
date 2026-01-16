import express from "express";
import Resource from "../../models/resource.model.js";
import ResourceVersion from "../../models/resource-version.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkResourceAccess } from "../../middlewares/checkResourceAccess.middleware.js";

const router = express.Router();

// GET /api/v1/resources/all - Exige authentification pour protéger les ressources privées
router.get("/all", authenticate, async (req, res) => {
	try {
		//* Récupérer tous les ressources actives (soft delete filter)
		const resources = await Resource.find({ deletedAt: null });
		sendResponse(res, 200, "Liste des ressources récupérée.", resources);
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la récupération des ressources.",
			{ error: error.message }
		);
	}
});

// GET /api/v1/resources/:id/download - Vérifier l'accès en lecture
// Paramètres query : ?version=1.0 (optionnel, sinon récupère la dernière version)
router.get("/:id/download", authenticate, checkResourceAccess("view"), async (req, res) => {
	try {
		const resource = req.resource;
		const requestedVersion = req.query.version;

		// Récupérer la version demandée ou la dernière version
		let versionToDownload;

		if (requestedVersion) {
			// Rechercher une version spécifique
			versionToDownload = await ResourceVersion.findOne({
				resource: resource._id,
				version: requestedVersion,
			}).lean();

			if (!versionToDownload) {
				return sendResponse(
					res,
					404,
					`Version ${requestedVersion} introuvable pour cette ressource.`,
					null
				);
			}
		} else {
			// Récupérer la dernière version
			versionToDownload = await ResourceVersion.findOne({
				resource: resource._id,
			})
				.sort({ effective_date: -1, createdAt: -1 })
				.lean();

			if (!versionToDownload) {
				return sendResponse(
					res,
					404,
					"Aucune version disponible pour cette ressource.",
					null
				);
			}
		}

		const effectiveDate =
			versionToDownload.effective_date ||
			resource.updatedAt ||
			resource.createdAt;

		sendResponse(res, 200, "Téléchargement de la ressource initié.", {
			title: resource.title,
			mime_type: resource.mime_type,
			size: versionToDownload.size,
			metadata: resource.metadata,
			effective_date: effectiveDate,
			version: versionToDownload.version,
			path: versionToDownload.path,
		});
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors du téléchargement de la ressource.",
			{ error: error.message }
		);
	}
});

// GET /api/v1/resources/:id - Récupérer les détails d'une ressource
// Paramètres query : ?version=1.0 (optionnel, sinon récupère la dernière version)
// Note: authenticate est optionnel car ressources publiques accessibles sans auth
router.get("/:id", checkResourceAccess("view"), async (req, res) => {
	try {
		const resource = req.resource;
		const requestedVersion = req.query.version;

		// Récupérer la version demandée ou la dernière version
		let versionDetails;

		if (requestedVersion) {
			// Rechercher une version spécifique
			versionDetails = await ResourceVersion.findOne({
				resource: resource._id,
				version: requestedVersion,
			}).lean();

			if (!versionDetails) {
				return sendResponse(
					res,
					404,
					`Version ${requestedVersion} introuvable pour cette ressource.`,
					null
				);
			}
		} else {
			// Récupérer la dernière version
			versionDetails = await ResourceVersion.findOne({ resource: resource._id })
				.sort({ effective_date: -1, createdAt: -1 })
				.lean();

			if (!versionDetails) {
				return sendResponse(
					res,
					404,
					"Aucune version disponible pour cette ressource.",
					null
				);
			}
		}

		// Récupérer toutes les versions disponibles pour cette ressource
		const allVersions = await ResourceVersion.find({ resource: resource._id })
			.select("version effective_date createdAt")
			.sort({ effective_date: -1 })
			.lean();

		// Répondre avec un objet ressource enrichi incluant version et versions
		sendResponse(res, 200, "Détails de la ressource récupérés.", {
			_id: resource._id,
			title: resource.title,
			description: resource.description,
			resource_type: resource.resource_type,
			mime_type: resource.mime_type,
			is_public: resource.is_public,
			creator: resource.creator,
			parent: resource.parent,
			metadata: resource.metadata,
			createdAt: resource.createdAt,
			updatedAt: resource.updatedAt,
			deletedAt: resource.deletedAt,
			currentVersion: versionDetails.version,
			versions: allVersions,
		});
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la récupération des détails de la ressource.",
			{ error: error.message }
		);
	}
});

// GET /api/v1/resources/:id/versions - Liste toutes les versions d'une ressource
router.get("/:id/versions", authenticate, checkResourceAccess("view"), async (req, res) => {
	try {
		const resource = req.resource;

		// Récupérer toutes les versions pour cette ressource
		const versions = await ResourceVersion.find({ resource: resource._id })
			.select("version path size created_by effective_date createdAt updatedAt")
			.sort({ effective_date: -1, createdAt: -1 })
			.lean();

		if (!versions || versions.length === 0) {
			return sendResponse(
				res,
				404,
				"Aucune version disponible pour cette ressource.",
				null
			);
		}

		sendResponse(res, 200, "Liste des versions récupérée.", versions);
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la récupération des versions.",
			{ error: error.message }
		);
	}
});

export default router;
