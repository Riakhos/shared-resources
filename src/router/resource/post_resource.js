import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import {createResourceSchema, grantAccessSchema } from "../../middlewares/resource.validation.js";
import Resource from "../../models/resource.model.js";
import ResourceAccess from "../../models/resource-access.model.js";
import ResourceVersion from "../../models/resource-version.model.js";
import sendResponse from "../../utils/response.js";

const router = express.Router();

// POST /api/v1/resources - Créer une nouvelle ressource
router.post("/", validate(createResourceSchema),  async (req, res) => {
	try {
		const {
			title,
			description,
			resource_type,
			path,
			mime_type,
			size,
			is_public,
			creator_id,
			read,
			parent_id,
			metadata,
		} = req.body;

		// Validation basique
		if (
			!title ||
			!resource_type ||
			!path ||
			!mime_type ||
			!size ||
			!creator_id
		) {
			return sendResponse(res, 400, "Champs obligatoires manquants.", null);
		}

		// Vérifier que le type de ressource est valide
		const validTypes = ["document", "image", "video", "presentation"];
		if (!validTypes.includes(resource_type)) {
			return sendResponse(res, 400, "Type de ressource invalide.", null);
		}

		// Vérifier si le parent existe (si parent_id fourni)
		if (parent_id) {
			const parentResource = await Resource.findById(parent_id);
			if (!parentResource) {
				return sendResponse(res, 404, "Ressource parente introuvable.", null);
			}
		}

		// Créer la ressource
		const newResource = new Resource({
			title,
			description,
			resource_type,
			path,
			mime_type,
			size,
			is_public: is_public || false,
			creator: creator_id,
			read: read || false,
			parent: parent_id || null,
			metadata: metadata || {},
		});

		const savedResource = await newResource.save();

		// Créer la première version automatiquement
		const firstVersion = new ResourceVersion({
			resource: savedResource._id,
			version: metadata?.version || "1.0",
			path,
			size,
			created_by: creator_id,
		});

		await firstVersion.save();

		// Créer automatiquement un accès admin pour le créateur
		const creatorAccess = new ResourceAccess({
			resource: savedResource._id,
			user: creator_id,
			access_type: "admin",
			granted_by: creator_id,
		});

		await creatorAccess.save();

		sendResponse(res, 201, "Ressource créée avec succès.", {
			resource: savedResource,
			version: firstVersion,
			creatorAccess: creatorAccess,
		});
	} catch (error) {
		console.error("Erreur lors de la création de la ressource:", error);
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la création de la ressource.",
			{
				error: error.message,
			}
		);
	}
});

// POST /api/v1/resources/:resourceId/access - Accorder un accès à une ressource
router.post("/:resourceId/access", validate(grantAccessSchema), async (req, res) => {
	try {
		const { resourceId } = req.params;
		const { user_id, access_type, expires_at, granted_by_id } = req.body;

		// Validation basique
		if (!user_id || !access_type || !granted_by_id) {
			return sendResponse(res, 400, "Champs obligatoires manquants.", null);
		}

		// Vérifier que le type d'accès est valide
		const validAccessTypes = ["view", "edit", "admin"];
		if (!validAccessTypes.includes(access_type)) {
			return sendResponse(res, 400, "Type d'accès invalide.", null);
		}

		// Vérifier que la ressource existe
		const resource = await Resource.findById(resourceId);
		if (!resource) {
			return sendResponse(res, 404, "Ressource introuvable.", null);
		}

		// Vérifier si un accès existe déjà pour cet utilisateur
		const existingAccess = await ResourceAccess.findOne({
			resource: resourceId,
			user: user_id,
		});

		if (existingAccess) {
			// Mettre à jour l'accès existant
			existingAccess.access_type = access_type;
			existingAccess.expires_at = expires_at || null;
			existingAccess.granted_by = granted_by_id;

			const updatedAccess = await existingAccess.save();
			return sendResponse(
				res,
				200,
				"Accès mis à jour avec succès.",
				updatedAccess
			);
		}

		// Créer un nouvel accès
		const newAccess = new ResourceAccess({
			resource: resourceId,
			user: user_id,
			access_type,
			expires_at: expires_at || null,
			granted_by: granted_by_id,
		});

		const savedAccess = await newAccess.save();

		sendResponse(res, 201, "Accès accordé avec succès.", savedAccess);
	} catch (error) {
		console.error("Erreur lors de l'attribution de l'accès:", error);
		sendResponse(res, 500, "Erreur serveur lors de l'attribution de l'accès.", {
			error: error.message,
		});
	}
});

export default router;
