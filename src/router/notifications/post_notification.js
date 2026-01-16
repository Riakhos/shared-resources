import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { createNotificationSchema } from "../../middlewares/notification.validation.js";
import Notification from "../../models/notifications.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";

const router = express.Router();

// POST /api/v1/notifications - Créer une nouvelle notification
router.post("/", authenticate, validate(createNotificationSchema), async (req, res) => {
	try {
		const {
			type,
			title,
			content,
			priority,
			recipient_id,
			sender_id,
			relation_id,
			expires_at,
			action_url,
			metadata,
		} = req.body;

		// Validation basique
		if (!type || !title || !content || !recipient_id) {
			return sendResponse(res, 400, "Champs obligatoires manquants.", null);
		}

		// Utiliser l'utilisateur authentifié comme expéditeur si non fourni
		const actual_sender_id = sender_id || req.userId;

		// Créer la notification
		const newNotification = new Notification({
			type,
			title,
			content,
			priority,
			recipient_id,
			sender_id: actual_sender_id,
			relation_id,
			expires_at,
			action_url,
			metadata,
		});

		const savedNotification = await newNotification.save();

		sendResponse(res, 201, "Notification créée avec succès.", savedNotification);
	} catch (error) {
		console.error("Erreur lors de la création de la notification:", error);
		sendResponse(res, 500, "Erreur lors de la création de la notification.", { error: error.message });
	}
});

export default router;