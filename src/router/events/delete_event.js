import express from "express";
import Event from "../../models/event.model.js";
import EventAccess from "../../models/event-access.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkEventAccess } from "../../middlewares/checkEventAccess.middleware.js";

const router = express.Router();

// DELETE /api/v1/events/:id - Suppression définitive d'un événement et ses RSVP
router.delete("/:id", authenticate, checkEventAccess("admin"), async (req, res) => {
	try {
		const event = req.event;
		const eventId = event._id;

		// Vérifier que l'événement n'est pas déjà supprimé
		if (event.deletedAt) {
			return sendResponse(res, 404, "Événement non trouvé.", null);
		}

		// Supprimer tous les RSVP associés à cet événement
		const deletedRsvps = await EventAccess.deleteMany({ event: eventId });

		// Supprimer définitivement l'événement
		await Event.findByIdAndDelete(eventId);

		sendResponse(res, 200, "Événement et RSVP associés supprimés avec succès.", {
			_id: eventId,
			deletedRsvpCount: deletedRsvps.deletedCount,
		});
	} catch (error) {
		console.error(
			"❌ [DELETE] Erreur lors de la suppression de l'événement:",
			error
		);
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la suppression de l'événement.",
			{ error: error.message }
		);
	}
});

export default router;
