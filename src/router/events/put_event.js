import express from "express";
import mongoose from "mongoose";
import Event from "../../models/event.model.js";
import EventAccess from "../../models/event-access.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";
import { checkEventAccess } from "../../middlewares/checkEventAccess.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { updateRsvpSchema } from "../../middlewares/event.validation.js";

const router = express.Router();

// Route PUT /api/v1/events/:id - Mettre à jour un événement existant
router.put("/:id", authenticate, checkEventAccess("admin"), async (req, res) => {
	try {
		const event = req.event;
		const {
			title,
			description,
			start_date,
			end_date,
			location,
			location_type,
			max_participants,
			is_private,
			status,
			groupe_id,
			resources,
		} = req.body;

		// Construire l'objet des mises à jour (seulement les champs autorisés)
		const updates = {};

		if (title !== undefined) updates.title = title;
		if (description !== undefined) updates.description = description;
		if (start_date !== undefined) updates.start_date = start_date;
		if (end_date !== undefined) updates.end_date = end_date;
		if (location !== undefined) updates.location = location;
		if (location_type !== undefined) updates.location_type = location_type;
		if (max_participants !== undefined)
			updates.max_participants = max_participants;
		if (is_private !== undefined) updates.is_private = is_private;
		if (status !== undefined) updates.status = status;
		if (groupe_id !== undefined) updates.groupe_id = groupe_id;
		if (resources !== undefined) updates.resources = resources;

		// Appliquer les mises à jour à l'objet event
		Object.assign(event, updates);
		const updatedEvent = await event.save();

		// Récupérer les statistiques RSVP
		const EventAccess = (await import("../../models/event-access.model.js"))
			.default;
		const rsvpStats = await EventAccess.aggregate([
			{
				$match: { event: updatedEvent._id },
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
			if (
				stat._id === "attending" ||
				stat._id === "maybe" ||
				stat._id === "declined"
			) {
				rsvp_count[stat._id] = stat.count;
			}
		});

		// Formater la réponse selon le format demandé (identique à GET)
		const eventResponse = {
			_id: updatedEvent._id,
			title: updatedEvent.title,
			description: updatedEvent.description,
			start_date: updatedEvent.start_date,
			end_date: updatedEvent.end_date,
			location: updatedEvent.location,
			location_type: updatedEvent.location_type,
			max_participants: updatedEvent.max_participants,
			is_private: updatedEvent.is_private,
			status: updatedEvent.status,
			creator: {
				_id: updatedEvent.creator_id._id,
				firstname: updatedEvent.creator_id.firstname,
				lastname: updatedEvent.creator_id.lastname,
			},
			rsvp_count,
			resources: updatedEvent.resources.map((resource) => ({
				_id: resource._id,
				title: resource.title,
				resource_type: resource.resource_type,
			})),
		};

		sendResponse(
			res,
			200,
			"Événement mis à jour avec succès.",
			eventResponse
		);
	} catch (error) {
		console.error("Erreur lors de la mise à jour de l'événement:", error);
		sendResponse(res, 500, "Erreur lors de la mise à jour de l'événement.", {
			error: error.message,
		});
	}
});

// PUT /api/v1/events/:id/rsvp - Mettre à jour un RSVP existant
router.put(
	"/:id/rsvp",
	authenticate,
	validate(updateRsvpSchema),
	async (req, res) => {
		try {
			const eventId = req.params.id;
			const userId = req.userId;
			const { rsvp_status = "attending" } = req.body;

			// Vérifier que l'événement existe
			const event = await Event.findById(eventId);
			if (!event) {
				return sendResponse(res, 404, "Événement non trouvé.", null);
			}

			// Vérifier soft delete
			if (event.deletedAt) {
				return sendResponse(res, 404, "Événement non trouvé.", null);
			}

			// Récupérer le RSVP existant de l'utilisateur
		const rsvp = await EventAccess.findOne({
			event: new mongoose.Types.ObjectId(eventId),
			user: new mongoose.Types.ObjectId(userId),
		});

			if (!rsvp) {
				// Vérifier s'il existe d'autres RSVP pour cet événement
				const allRsvps = await EventAccess.find({
					event: new mongoose.Types.ObjectId(eventId),
				});

				return sendResponse(
					res,
					404,
					"Vous n'avez pas de RSVP pour cet événement.",
					null
				);
			}

			// Mettre à jour le RSVP
			rsvp.rsvp_status = rsvp_status;
			rsvp.responded_at = new Date();

			const updatedRsvp = await rsvp.save();

			return sendResponse(
				res,
				200,
				"RSVP mis à jour avec succès.",
				updatedRsvp
			);
		} catch (error) {
			console.error("Erreur lors de la mise à jour du RSVP:", error);
			return sendResponse(
				res,
				500,
				"Erreur serveur lors de la mise à jour du RSVP.",
				{ error: error.message }
			);
		}
	}
);

export default router;
