import joi from "joi";

/**
 * Schéma de validation pour la création d'un événement
 */
export const createEventSchema = joi.object({
	title: joi.string().trim().max(255).required(),

	description: joi.string().trim().max(2000).optional(),

	start_date: joi.date().required(),

	end_date: joi.date().greater(joi.ref("start_date")).required().messages({
		"date.greater": "end_date doit être après start_date",
	}),

	location_type: joi.string().valid("physical", "virtual", "hybrid").required(),
	location: joi.when("location_type", {
		is: joi.valid("physical", "hybrid"),
		then: joi.string().trim().max(500).required(),
		otherwise: joi.string().trim().max(500).optional(),
	}),

	max_participants: joi.number().integer().min(1).optional(),

	is_private: joi.boolean().default(false),

	status: joi
		.string()
		.valid("draft", "published", "scheduled", "cancelled", "completed")
		.default("draft"),

	resources: joi.array().items(joi.string().hex().length(24)).optional(),

	group_id: joi.number().optional(),
});

/**
 * Schéma de validation pour la création d'un RSVP
 */
export const createRsvpSchema = joi.object({
	creator_id: joi.string().hex().length(24).required(),

	rsvp_status: joi
		.string()
		.valid("attending", "maybe", "declined")
		.default("attending")
		.optional(),
});

/**
 * Schéma de validation pour la mise à jour d'un RSVP
 */
export const updateRsvpSchema = joi.object({
	rsvp_status: joi
		.string()
		.valid("attending", "maybe", "declined", "no_response")
		.required(),
});

/**
 * Schéma de validation pour l'octroi d'accès à un événement
 */
export const grantEventAccessSchema = joi.object({
	user_id: joi.string().hex().length(24).required().messages({
		"string.hex": "L'ID de l'utilisateur doit être un ObjectId MongoDB valide",
		"string.length": "L'ID de l'utilisateur doit être un ObjectId de 24 caractères",
		"any.required": "L'ID de l'utilisateur est requis",
	}),

	access_type: joi.string().valid("view", "edit", "admin").required().messages({
		"any.only": "Le type d'accès doit être: view, edit ou admin",
		"any.required": "Le type d'accès est requis",
	}),

	granted_by_id: joi.string().hex().length(24).required().messages({
		"string.hex": "L'ID du donneur d'accès doit être un ObjectId MongoDB valide",
		"string.length": "L'ID du donneur d'accès doit être un ObjectId de 24 caractères",
		"any.required": "L'ID du donneur d'accès est requis",
	}),

	rsvp_status: joi
		.string()
		.valid("attending", "maybe", "declined", "no_response")
		.default("no_response")
		.optional()
		.messages({
			"any.only": "Le statut RSVP doit être: attending, maybe, declined ou no_response",
		}),
});
