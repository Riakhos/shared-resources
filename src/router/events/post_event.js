import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { createEventSchema, grantEventAccessSchema } from "../../middlewares/event.validation.js";
import Event from "../../models/event.model.js";
import EventAccess from "../../models/event-access.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";

const router = express.Router();

// POST /api/v1/events - Créer un nouvel événement
router.post("/", authenticate, validate(createEventSchema), async (req, res) => {
	try {
		const {
			title,
			description,
			start_date,
			end_date,
			location_type,
			location,
			max_participants,
			is_private,
			status,
			group_id,
			resources = [],
		} = req.body;

		// Validation basique
		if (!title || !start_date) {
			return sendResponse(res, 400, "Champs obligatoires manquants.", null);
		}

		// Utiliser l'utilisateur authentifié comme créateur
		const creator_id = req.userId;

		// Créer l'événement
		const newEvent = new Event({
			title,
			description,
			start_date,
			end_date,
			location_type,
			location,
			max_participants,
			is_private,
			status,
			creator_id,
			group_id,
			resources,
		});

		const savedEvent = await newEvent.save();

		// Créer ou mettre à jour automatiquement un accès admin pour le créateur de l'événement
		const creatorEventAccess = await EventAccess.findOneAndUpdate(
			{ event: savedEvent._id, user: creator_id },
			{
				event: savedEvent._id,
				user: creator_id,
				access_type: "admin",
				rsvp_status: "attending",
			},
			{ upsert: true, new: true }
		);

		// Convertir l'événement en objet et ajouter l'access
		const eventWithAccess = {
			...savedEvent.toObject(),
			access: creatorEventAccess,
		};

		return sendResponse(res, 201, "Événement créé avec succès.", eventWithAccess);
	} catch (error) {
		console.error("Erreur lors de la création de l'événement:", error);
		return sendResponse(
			res,
			500,
			"Erreur serveur lors de la création de l'événement.",
			{ error: error.message }
		);
	}
});

// POST /api/v1/events/:eventId/access - Accorder accès à un événement
router.post("/:eventId/access", authenticate, validate(grantEventAccessSchema), async (req, res) => {
	try {
		const { eventId } = req.params;
		const { user_id, access_type, granted_by_id, rsvp_status } = req.body;

		// Vérifier que l'événement existe
		const event = await Event.findById(eventId);
		if (!event) {
			return sendResponse(res, 404, "Événement introuvable.", null);
		}

		// Créer ou mettre à jour l'accès (upsert)
		const eventAccess = await EventAccess.findOneAndUpdate(
			{ event: eventId, user: user_id },
			{
				event: eventId,
				user: user_id,
				access_type: access_type || "view",
				granted_by: granted_by_id,
				rsvp_status: rsvp_status || "no_response",
			},
			{ upsert: true, new: true }
		);

		return sendResponse(res, 201, "Accès accordé avec succès.", eventAccess);
	} catch (error) {
		console.error("Erreur lors de l'octroi d'accès:", error);
		return sendResponse(res, 500, "Erreur serveur lors de l'octroi d'accès.", { error: error.message });
	}
});

export default router;
