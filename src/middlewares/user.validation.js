import joi from "joi";

/**
 * Schéma de validation pour la création d'un utilisateur
 */
export const createUserSchema = joi.object({
	firstname: joi
		.string()
		.trim()
		.max(50)
		.required()
		.messages({
			"string.max": "Le prénom ne doit pas dépasser 50 caractères.",
			"any.required": "Le prénom est requis.",
		}),

	lastname: joi
		.string()
		.trim()
		.max(50)
		.required()
		.messages({
			"string.max": "Le nom ne doit pas dépasser 50 caractères.",
			"any.required": "Le nom est requis.",
		}),

	email: joi
		.string()
		.email()
		.lowercase()
		.required()
		.messages({
			"string.email": "L'email doit être valide.",
			"any.required": "L'email est requis.",
		}),

	password: joi
		.string()
		.min(6)
		.required()
		.messages({
			"string.min": "Le mot de passe doit contenir au moins 6 caractères.",
			"any.required": "Le mot de passe est requis.",
		}),

	birthdate: joi
		.date()
		.required()
		.messages({
			"date.base": "La date de naissance doit être une date valide.",
			"any.required": "La date de naissance est requise.",
		}),

	avatar: joi.string().optional(),

	bio: joi.string().optional(),

	role: joi
		.string()
		.valid("view", "edit", "admin")
		.optional()
		.messages({
			"any.only": "Le rôle doit être: view, edit ou admin.",
		}),
});

/**
 * Schéma de validation pour la mise à jour d'un utilisateur
 */
export const updateUserSchema = joi.object({
	firstname: joi
		.string()
		.trim()
		.max(50)
		.optional()
		.messages({
			"string.max": "Le prénom ne doit pas dépasser 50 caractères.",
		}),

	lastname: joi
		.string()
		.trim()
		.max(50)
		.optional()
		.messages({
			"string.max": "Le nom ne doit pas dépasser 50 caractères.",
		}),

	avatar: joi.string().optional(),

	bio: joi.string().optional(),

	role: joi
		.string()
		.valid("view", "edit", "admin")
		.optional()
		.messages({
			"any.only": "Le rôle doit être: view, edit ou admin.",
		}),

	// Rejeter explicitement les champs interdits
	password: joi.forbidden().messages({
		"any.unknown": "Le mot de passe ne peut pas être modifié via cette route.",
	}),

	email: joi.forbidden().messages({
		"any.unknown": "L'email ne peut pas être modifié via cette route.",
	}),

	birthdate: joi.forbidden().messages({
		"any.unknown": "La date de naissance ne peut pas être modifiée.",
	}),
});
