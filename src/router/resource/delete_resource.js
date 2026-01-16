import express from "express";
import Resource from "../../models/resource.model.js";
import ResourceVersion from "../../models/resource-version.model.js";
import ResourceAccess from "../../models/resource-access.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkResourceAccess } from "../../middlewares/checkResourceAccess.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { deleteResourceSchema } from "../../middlewares/resource.validation.js";

const router = express.Router();

/**
 * DELETE /api/v1/resources/:id
 * Supprime une ressource (soft delete par défaut, hard delete avec force=true)
 *
 * Query params:
 *   - force (boolean, optionnel): Si true, suppression définitive
 *
 * Body:
 *   - deletion_reason (string, optionnel): Raison de la suppression
 *   - notify_users (boolean, optionnel): Notifier les utilisateurs ayant accès
 */
router.delete(
	"/:id",
	authenticate,
	checkResourceAccess("admin"),
	validate(deleteResourceSchema),
	async (req, res) => {
		try {
			const resource = req.resource; // Fourni par le middleware
			const userId = req.userId; // Utilisateur authentifié
			const { deletion_reason, notify_users } = req.body || {}; // ✅ Fallback si body undefined
			const force = req.query.force === "true" || req.query.force === true;

			if (force) {
				// Suppression définitive (hard delete)
				await ResourceVersion.deleteMany({ resource: resource._id });
				await ResourceAccess.deleteMany({ resource: resource._id });
				await Resource.findByIdAndDelete(resource._id);

				sendResponse(res, 200, "Ressource supprimée définitivement.", {
					resource_id: resource._id,
					deletion_type: "hard_delete",
					deletion_reason: deletion_reason || null,
					deleted_by: userId,
					deletedAt: new Date(),
				});
			} else {
				// Soft delete : marquer comme supprimée
				const updateObject = {
					deletedAt: new Date(),
				};

				// Stocker la raison dans metadata si fournie
				if (deletion_reason) {
					// ✅ Convertir le DOCUMENT ENTIER en objet plain d'abord
					const resourceObj = resource.toObject();
					// ✅ Ensuite accéder à metadata de manière sûre
					const metadataObj = resourceObj.metadata
						? JSON.parse(JSON.stringify(resourceObj.metadata))
						: {};

					updateObject.metadata = {
						...metadataObj,
						deletion_reason,
						deleted_by: userId.toString(), // ✅ Convertir userId en string
					};
				}

				// ✅ Ajouter runValidators: true pour s'assurer que les validateurs sont exécutés
				const updatedResource = await Resource.findByIdAndUpdate(
					resource._id,
					updateObject,
					{ new: true, runValidators: true }
				);

				// ✅ Vérifier si updatedResource est null
				if (!updatedResource) {
					return sendResponse(res, 404, "Ressource non trouvée.", null);
				}

				// TODO: Implémenter la notification des utilisateurs si notify_users = true
				if (notify_users) {
					// Récupérer tous les utilisateurs ayant accès
					const accessRecords = await ResourceAccess.find({
						resource: resource._id,
					}).lean();

					console.log(
						`Notification à envoyer à ${accessRecords.length} utilisateur(s)`
					);
					// La logique de notification sera implémentée dans le module notifications
				}

				sendResponse(res, 200, "Ressource supprimée avec succès.", {
					resource_id: resource._id,
					deletion_type: "soft_delete",
					deletion_reason: deletion_reason || null,
					deleted_by: userId,
					deletedAt: updatedResource.deletedAt,
					notify_users: notify_users || false,
				});
			}
		} catch (error) {
			console.error(
				"❌ [DELETE] Erreur lors de la suppression de la ressource:",
				error
			);
			console.error("[DELETE] Stack trace:", error.stack);
			sendResponse(
				res,
				500,
				"Erreur serveur lors de la suppression de la ressource.",
				{
					error: error.message,
					details: error.toString(),
					stack:
						process.env.NODE_ENV === "development" ? error.stack : undefined,
				}
			);
		}
	}
);

export default router;
