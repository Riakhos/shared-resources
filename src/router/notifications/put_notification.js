import express from "express";
import Notification from "../../models/notifications.model.js";
import sendResponse from "../../utils/response.js";

const router = express.Router();

// Route PUT /api/v1/notifications/:id/read - Marquer une notification comme lue
router.put("/:id/read", async (req, res) => {
	try {
		const { id } = req.params;

		// Trouver et mettre à jour la notification
		const updatedNotification = await Notification.findByIdAndUpdate(
			id,
			{ read: true, read_at: new Date() },
			{ new: true }
		);
		if (!updatedNotification) {
			return sendResponse(res, 404, "Notification non trouvée.", null);
		}

		// Retourner uniquement les champs nécessaires
		const response = {
			id: updatedNotification._id,
			read: updatedNotification.read,
			read_at: updatedNotification.read_at,
			updated_at: updatedNotification.updatedAt,
		};

		sendResponse(res, 200, "Notification marquée comme lue avec succès.", response);
	} catch (error) {
		console.error("Erreur lors de la mise à jour de la notification:", error);
		sendResponse(res, 500, "Erreur serveur lors de la mise à jour de la notification.", {
			error: error.message,
		});
	}
});

export default router;