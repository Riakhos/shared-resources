import joi from "joi";

/**
 * Schéma de validation pour la création d'une notification
 */
export const createNotificationSchema = joi.object({
	type: joi
		.string()
		.valid("event_update", "event_reminder", "rsvp_update", "resource_shared")
		.required()
		.messages({
			"any.only":
				"Le type de notification doit être: event_update, event_reminder, rsvp_update ou resource_shared",
			"any.required": "Le type de notification est requis",
		}),
	title: joi.string().trim().max(255).required().messages({
		"string.max": "Le titre ne doit pas dépasser 255 caractères",
		"any.required": "Le titre est requis",
	}),
	content: joi.string().trim().max(2000).required().messages({
		"string.max": "Le contenu ne doit pas dépasser 2000 caractères",
		"any.required": "Le contenu est requis",
	}),
	priority: joi
		.string()
		.valid("low", "medium", "high")
		.default("medium")
		.messages({
			"any.only": "La priorité doit être: low, medium ou high",
		}),
	recipient_id: joi.string().hex().length(24).required().messages({
		"string.hex": "L'ID du destinataire doit être un ObjectId MongoDB valide",
		"string.length": "L'ID du destinataire doit être un ObjectId de 24 caractères",
		"any.required": "L'ID du destinataire est requis",
	}),
	sender_id: joi.string().hex().length(24).optional().messages({
		"string.hex": "L'ID de l'expéditeur doit être un ObjectId MongoDB valide",
		"string.length": "L'ID de l'expéditeur doit être un ObjectId de 24 caractères",
	}),
	relation_id: joi.string().hex().length(24).optional().messages({
		"string.hex": "L'ID de la relation doit être un ObjectId MongoDB valide",
		"string.length": "L'ID de la relation doit être un ObjectId de 24 caractères",
	}),
	read: joi.boolean().optional().messages({
		"boolean.base": "Le champ 'read' doit être un booléen",
	}),
	expires_at: joi.string().isoDate().optional().messages({
		"string.isoDate": "La date d'expiration doit être au format ISO 8601",
	}),
	action_url: joi.string().trim().max(1000).optional().messages({
		"string.max": "L'URL d'action ne doit pas dépasser 1000 caractères",
	}),
	metadata: joi
		.object({
			event_id: joi.string().hex().length(24).optional().messages({
				"string.hex": "L'ID de l'événement doit être un ObjectId MongoDB valide",
				"string.length": "L'ID de l'événement doit être un ObjectId de 24 caractères",
			}),
			resource_id: joi.string().hex().length(24).optional().messages({
				"string.hex": "L'ID de la ressource doit être un ObjectId MongoDB valide",
				"string.length": "L'ID de la ressource doit être un ObjectId de 24 caractères",
			}),
			change_type: joi.string().optional().messages({
				"string.base":
					"Le type de changement doit être une chaîne de caractères",
			}),
			additional_info: joi.object().unknown(true).optional().messages({
				"object.base": "Les informations supplémentaires doivent être un objet",
			}),
		})
		.optional(),
});
