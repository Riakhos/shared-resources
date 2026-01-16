import Joi from "joi";

/**
 * Schéma de validation pour la création d'une ressource
 */
export const createResourceSchema = Joi.object({
	title: Joi.string().trim().max(255).required().messages({
		"string.empty": "Le titre est requis.",
		"string.max": "Le titre ne peut pas dépasser 255 caractères.",
		"any.required": "Le titre est requis.",
	}),
	description: Joi.string().trim().max(2000).optional().allow(""),
	resource_type: Joi.string()
		.valid("document", "image", "video", "presentation")
		.required()
		.messages({
		"any.only":
			"Le type de ressource doit être: document, image, video ou presentation.",
		"any.required": "Le type de ressource est requis.",
		}),
	path: Joi.string().required().messages({
		"string.empty": "Le chemin du fichier est requis.",
		"any.required": "Le chemin du fichier est requis.",
	}),
	mime_type: Joi.string().required().messages({
		"string.empty": "Le type MIME est requis.",
		"any.required": "Le type MIME est requis.",
	}),
	size: Joi.number().integer().min(0).required().messages({
		"number.base": "La taille doit être un nombre.",
		"number.min": "La taille ne peut pas être négative.",
		"any.required": "La taille du fichier est requise.",
	}),
	is_public: Joi.boolean().default(false),
	creator_id: Joi.string()
		.pattern(/^[0-9a-fA-F]{24}$/)
		.required()
		.messages({
		"string.pattern.base":
			"L'ID du créateur doit être un ObjectId MongoDB valide.",
		"any.required": "L'ID du créateur est requis.",
		}),
	parent_id: Joi.string()
		.pattern(/^[0-9a-fA-F]{24}$/)
		.optional()
		.allow(null)
		.messages({
		"string.pattern.base":
			"L'ID du parent doit être un ObjectId MongoDB valide.",
		}),
	metadata: Joi.object().optional().default({}),
});

/**
 * Schéma de validation pour l'attribution d'un accès
 */
export const grantAccessSchema = Joi.object({
	user_id: Joi.string()
		.pattern(/^[0-9a-fA-F]{24}$/)
		.required()
		.messages({
		"string.pattern.base":
			"L'ID de l'utilisateur doit être un ObjectId MongoDB valide.",
		"any.required": "L'ID de l'utilisateur est requis.",
		}),
	access_type: Joi.string().valid("view", "edit", "admin").required().messages({
		"any.only": "Le type d'accès doit être: view, edit ou admin.",
		"any.required": "Le type d'accès est requis.",
	}),
	expires_at: Joi.date().optional().allow(null).messages({
		"date.base": "La date d'expiration doit être une date valide.",
	}),
	granted_by_id: Joi.string()
		.pattern(/^[0-9a-fA-F]{24}$/)
		.required()
		.messages({
		"string.pattern.base":
			"L'ID de l'utilisateur accordant l'accès doit être un ObjectId MongoDB valide.",
		"any.required": "L'ID de l'utilisateur accordant l'accès est requis.",
		}),
});
/**
 * Schéma de validation pour la suppression d'une ressource
 */
export const deleteResourceSchema = Joi.object({
	deletion_reason: Joi.string().trim().max(500).optional().allow("").messages({
		"string.max":
		"La raison de suppression ne peut pas dépasser 500 caractères.",
	}),
	notify_users: Joi.boolean().optional().default(false),
});
