import express from "express";
import ResourceVersion from "../../models/resource-version.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkResourceAccess } from "../../middlewares/checkResourceAccess.middleware.js";

const router = express.Router();

// PUT /api/v1/resources/:id - Mettre à jour une ressource
router.put("/:id", authenticate, checkResourceAccess("edit"), async (req, res) => {
	try {
		const resource = req.resource; // Fourni par le middleware (déjà validé)
		const {
			title,
			description,
			resource_type,
			path,
			mime_type,
			size,
			is_public,
			metadata,
			updated_by_id, // ID de l'utilisateur qui fait la mise à jour
		} = req.body;

		// Vérifier si un changement nécessite une nouvelle version (n'importe quel champ métier)
		const hasChanges =
			(title && title !== resource.title) ||
			(description !== undefined && description !== resource.description) ||
			(resource_type && resource_type !== resource.resource_type) ||
			(path && path !== resource.path) ||
			(mime_type && mime_type !== resource.mime_type) ||
			(size && size !== resource.size) ||
			(is_public !== undefined && is_public !== resource.is_public) ||
			(metadata && JSON.stringify(metadata) !== JSON.stringify(resource.metadata));

		// Sauvegarder l'état actuel avant modification si un changement est détecté
		let previousVersion = null;
		if (hasChanges) {
			if (!updated_by_id) {
				return sendResponse(
					res,
					400,
					"L'ID de l'utilisateur mettant à jour (updated_by_id) est requis pour créer une nouvelle version.",
					null
				);
			}

			// Récupérer la dernière version existante
			const lastVersion = await ResourceVersion.findOne({ resource: resource._id })
				.sort({ createdAt: -1 })
				.lean();

			// Si aucune version n'existe, créer une version pour l'état actuel avant mise à jour
			if (!lastVersion) {
				previousVersion = new ResourceVersion({
					resource: resource._id,
					version: "1.0",
					path: resource.path,
					size: resource.size,
					created_by: resource.creator,
					effective_date: resource.createdAt,
				});
				await previousVersion.save();
			} else {
				previousVersion = lastVersion;
			}
		}

		// Mettre à jour les champs de la ressource
		if (title) resource.title = title;
		if (description !== undefined) resource.description = description;
		if (resource_type) resource.resource_type = resource_type;
		if (path) resource.path = path;
		if (mime_type) resource.mime_type = mime_type;
		if (size) resource.size = size;
		if (is_public !== undefined) resource.is_public = is_public;
		if (metadata) resource.metadata = metadata;

		await resource.save();

		// Créer une nouvelle version si le fichier a changé
		let newVersion = null;
		if (hasChanges) {
			// Récupérer toutes les versions pour calculer le numéro correct
			const allVersions = await ResourceVersion.find({ resource: resource._id })
				.sort({ createdAt: -1 })
				.lean();

			// Incrémenter la version (1.0 -> 2.0, 2.0 -> 3.0, etc.)
			const versionNumber = allVersions.length > 0 ? parseFloat(allVersions[0].version) + 1.0 : 1.0;
			const newVersionString = metadata?.version || versionNumber.toFixed(1);

			newVersion = new ResourceVersion({
				resource: resource._id,
				version: newVersionString,
				path: path || resource.path,
				size: size || resource.size,
				created_by: updated_by_id,
			});

			await newVersion.save();
		}

		sendResponse(res, 200, "Ressource mise à jour avec succès.", {
			resource,
			previousVersion: previousVersion,
			newVersion: newVersion || null,
			versionCreated: hasChanges,
		});

	} catch (error) {
		console.error("Erreur lors de la mise à jour de la ressource:", error);
		sendResponse(res, 500, "Erreur serveur lors de la mise à jour de la ressource.", {
			error: error.message,
		});
	}
});

export default router;