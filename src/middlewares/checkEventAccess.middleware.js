import Event from "../models/event.model.js";
import EventAccess from "../models/event-access.model.js";
import sendResponse from "../utils/response.js";

/**
 * Middleware pour vérifier les droits d'accès à un événement
 * Vérifie que :
 * 1. L'événement existe
 * 2. L'événement est public OU l'utilisateur a les permissions nécessaires
 *
 * @param {string} accessType - Type d'accès requis : 'view', 'edit', 'admin'
 * @returns {Function} Middleware Express
 */
export const checkEventAccess = (accessType = "view") => {
	return async (req, res, next) => {
		try {
			const eventId = req.params.id || req.params.eventId;
			const userId = req.user?._id || req.userId;

			// Sauter le middleware si l'ID n'est pas un ObjectId (ex: "/all", "/create", etc)
			if (!/^[0-9a-fA-F]{24}$/.test(eventId)) {
				return next(); // Continuer sans validation - la route doit gérer elle-même
			}

			// Récupérer l'événement
			const event = await Event.findById(eventId);

			if (!event) {
				return sendResponse(res, 404, "Événement introuvable.", null);
			}

			// Vérifier soft delete
			if (event.deletedAt) {
				return sendResponse(res, 404, "Événement introuvable.", null);
			}

			if (!userId) {
				return sendResponse(res, 401, "Authentification requise.", null);
			}

			// ✅ VÉRIFIER EN PREMIER SI C'EST LE CRÉATEUR
			// Le créateur a accès total automatiquement, même sans entrée dans EventAccess
			// Note: le champ du modèle est `creator_id` et peut être peuplé (objet Document)
			const creatorId = event.creator_id?._id || event.creator_id;
			if (
				creatorId &&
				creatorId.toString() === userId.toString()
			) {
				req.event = event;
				return next();
			}

			// Ensuite vérifier les permissions d'accès explicites
			const accessRecord = await EventAccess.findOne({
				event: eventId,
				user: userId,
				access_type: { $in: getAccessHierarchy(accessType) },
			});

			if (!accessRecord) {
				return sendResponse(res, 403, "Accès à l'événement refusé.", null);
			}

			req.event = event;
			return next();
		} catch (err) {
			console.error("Erreur dans checkEventAccess :", err);
			return sendResponse(
				res,
				500,
				"Erreur serveur lors de la vérification de l'accès à l'événement.",
				null
			);
		}
	};
};

/**
 * Retourne la hiérarchie des niveaux d'accès pour un type d'accès donné
 * @param {string} accessType - Type d'accès : 'view', 'edit', 'admin'
 * @returns {Array<string>} Hiérarchie des niveaux d'accès
 */
const getAccessHierarchy = (accessType) => {
	const hierarchy = {
		view: ["view", "edit", "admin"],
		edit: ["edit", "admin"],
		admin: ["admin"],
	};
	return hierarchy[accessType] || [];
};
