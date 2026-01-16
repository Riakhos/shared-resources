import sendResponse from "../utils/response.js";

/**
 * Middleware générique de validation Joi
 * @param {Object} schema - Schéma Joi à utiliser pour la validation
 * @returns {Function} Middleware Express
 */
export const validate = (schema) => {
	return (req, res, next) => {
		const { error, value } = schema.validate(req.body, {
			abortEarly: false, // Retourne toutes les erreurs
			stripUnknown: true, // Retire les champs non définis dans le schéma
		});

		if (error) {
			const errorMessages = error.details.map((detail) => detail.message);
			return sendResponse(res, 400, "Erreur de validation.", {
				errors: errorMessages,
			});
		}

		// Remplacer req.body par les données validées
		req.body = value;
		next();
	};
};
