import Resource from "../models/resource.model.js";
import ResourceAccess from "../models/resource-access.model.js";
import sendResponse from "../utils/response.js";

/**
 * Middleware pour vérifier l'accès à une ressource
 * Vérifie que :
 * 1. La ressource existe et n'est pas soft-deleted
 * 2. La ressource est publique OU l'utilisateur a les permissions nécessaires
 *
 * @param {string} accessType - Type d'accès requis : 'view', 'edit', 'admin'
 * @returns {Function} Middleware Express
 */
export const checkResourceAccess = (accessType = "view") => {
	return async (req, res, next) => {
		try {
			const resourceId = req.params.id || req.params.resourceId;
			
			// Essayer d'extraire userId du token JWT si présent (authentification optionnelle)
			let userId = req.user?._id || req.userId;
			
			// Si pas encore extrait et token présent, essayer de le décoder
			if (!userId && req.headers.authorization) {
				try {
					const token = req.headers.authorization.replace("Bearer ", "");
					const jwt = await import("jsonwebtoken");
					const decoded = jwt.default.verify(token, process.env.JWT_SECRET);
					userId = decoded.id;
					req.userId = userId; // Injecter pour les routes suivantes
				} catch (err) {
					// Token invalide ou expiré - continuer sans userId (ressources publiques OK)
				}
			}

			// Sauter le middleware si l'ID n'est pas un ObjectId (ex: "/all", "/create", etc)
			if (!/^[0-9a-fA-F]{24}$/.test(resourceId)) {
				return next(); // Continuer sans validation - la route doit gérer elle-même
			}

			// Récupérer la ressource
			const resource = await Resource.findById(resourceId);

			if (!resource) {
				return sendResponse(res, 404, "Ressource introuvable.", null);
			}

			// Vérifier soft delete
			if (resource.deletedAt) {
				return sendResponse(res, 404, "Ressource introuvable.", null);
			}

			// Si publique, tout le monde peut accéder (en lecture)
			if (resource.is_public && accessType === "view") {
				req.resource = resource;
				return next();
			}

			// Sinon, vérifier les permissions d'accès
			if (!userId) {
				return sendResponse(res, 401, "Authentification requise.", null);
			}

			// ✅ VÉRIFIER EN PREMIER SI C'EST LE CRÉATEUR
			// Le créateur a accès total automatiquement, même sans entrée dans ResourceAccess
			if (resource.creator.toString() === userId.toString()) {
				req.resource = resource;
				return next();
			}

			// Ensuite vérifier les permissions d'accès explicites
			const accessRecord = await ResourceAccess.findOne({
				resource: resourceId,
				user: userId,
				access_type: { $in: getAccessHierarchy(accessType) },
			});

			// Vérifier l'expiration si accès trouvé
			if (accessRecord) {
				if (
					accessRecord.expires_at &&
					new Date(accessRecord.expires_at) < new Date()
				) {
					return sendResponse(
						res,
						403,
						"Votre accès à cette ressource a expiré.",
						null
					);
				}
				req.resource = resource;
				req.accessRecord = accessRecord;
				return next();
			}

			// Pas d'accès trouvé
			sendResponse(res, 403, "Accès refusé à cette ressource.", null);
		} catch (error) {
			sendResponse(
				res,
				500,
				"Erreur serveur lors de la vérification d'accès.",
				{ error: error.message }
			);
		}
	};
};

/**
 * Hiérarchie des permissions : admin > edit > view
 */
function getAccessHierarchy(requiredLevel) {
	const hierarchy = {
		view: ["view", "edit", "admin"],
		edit: ["edit", "admin"],
		admin: ["admin"],
	};
	return hierarchy[requiredLevel] || ["view"];
}

export default checkResourceAccess;