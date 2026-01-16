import express from "express";
import Event from "../../models/event.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkEventAccess } from "../../middlewares/checkEventAccess.middleware.js";

const router = express.Router();

// GET /api/v1/events/all
router.get("/all", async (req, res) => {
	try {
		//* Récupérer tous les événements actifs (soft delete filter)
		const events = await Event.find({ deletedAt: null });
		sendResponse(res, 200, "Liste des événements récupérée.", events);
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la récupération des événements.",
			{ error: error.message }
		);
	}
});

// GET /api/v1/events/:id
router.get("/:id", authenticate, checkEventAccess("view"), async (req, res) => {
	try {
		const event = req.event;

		// Vérifier que l'événement n'est pas deleted (soft delete check)
		if (event.deletedAt) {
			return sendResponse(res, 404, "Événement non trouvé.", null);
		}

		// Récupérer les statistiques RSVP
		const EventAccess = (await import("../../models/event-access.model.js")).default;
		const rsvpStats = await EventAccess.aggregate([
			{
				$match: { event: event._id },
			},
			{
				$group: {
					_id: "$rsvp_status",
					count: { $sum: 1 },
				},
			},
		]);

		// Construire l'objet rsvp_count
		const rsvp_count = {
			attending: 0,
			maybe: 0,
			declined: 0,
		};

		rsvpStats.forEach((stat) => {
			if (stat._id === "attending" || stat._id === "maybe" || stat._id === "declined") {
				rsvp_count[stat._id] = stat.count;
			}
		});

		// Formater la réponse selon le format demandé
		const eventResponse = {
			_id: event._id,
			title: event.title,
			description: event.description,
			start_date: event.start_date,
			end_date: event.end_date,
			location: event.location,
			location_type: event.location_type,
			max_participants: event.max_participants,
			is_private: event.is_private,
			status: event.status,
			creator: {
				_id: event.creator_id._id,
				firstname: event.creator_id.firstname,
				lastname: event.creator_id.lastname,
			},
			rsvp_count,
			resources: event.resources.map((resource) => ({
				_id: resource._id,
				title: resource.title,
				resource_type: resource.resource_type,
			})),
		};

		sendResponse(res, 200, "Événement récupéré avec succès.", eventResponse);
	} catch (error) {
		sendResponse(
			res,
			500,
			"Erreur serveur lors de la récupération de l'événement.",
			{ error: error.message }
		);
	}
});

export default router;