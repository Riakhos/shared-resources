import express from "express";
import Notification from "../../models/notifications.model.js";
import sendResponse from "../../utils/response.js";

const router = express.Router();

// Route DELETE /api/v1/notifications/:id - Supprimer une notification
router.delete("/:id", async (req, res) => {
	try {
		const { id } = req.params;

		// Soft delete : marquer la notification comme supprimée
		const deletedNotification = await Notification.findByIdAndUpdate(
			id,
			{ deleted_at: new Date() },
			{ new: true }
		);
		if (!deletedNotification) {
			return sendResponse(res, 404, "Notification non trouvée.", null);
		}

		sendResponse(res, 200, "Notification supprimée avec succès.", {
			id: deletedNotification._id,
			deleted_at: deletedNotification.deleted_at,
		});
	} catch (error) {
		console.error("Erreur lors de la suppression de la notification:", error);
		sendResponse(res, 500, "Erreur serveur lors de la suppression de la notification.", {
			error: error.message,
		});
	}
});

export default router;