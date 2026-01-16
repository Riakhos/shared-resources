import express from "express";
import Notification from "../../models/notifications.model.js";
import sendResponse from "../../utils/response.js";
import { cleanupExpiredNotifications } from "../../utils/cleanupExpiredNotifications.js";

const router = express.Router();

// GET /api/v1/notifications - Récupérer toutes les notifications (tous les utilisateurs)
router.get("/", async (req, res) => {
	try {
		// Nettoyer les notifications expirées avant de récupérer la liste
		await cleanupExpiredNotifications();

		// Paramètres de pagination
		const page = Math.max(1, parseInt(req.query.page) || 1);
		const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10)); // Min 1, Max 50
		const skip = (page - 1) * limit;

		// Compter le total de toutes les notifications (non supprimées)
		// Exclut les notifications où deleted_at est une vraie date (ni null ni absent)
		const total = await Notification.countDocuments({
			$or: [{ deleted_at: null }, { deleted_at: { $exists: false } }]
		});

		// Compter les notifications non lues (non supprimées)
		const unread = await Notification.countDocuments({
			read: false,
			$or: [{ deleted_at: null }, { deleted_at: { $exists: false } }]
		});

		// Récupérer les notifications avec pagination (non supprimées)
		// Exclut explicitement les notifications avec deleted_at défini
		const notifications = await Notification.find({
			$or: [{ deleted_at: null }, { deleted_at: { $exists: false } }]
		})
			.populate("sender_id", "firstname lastname")
			.populate("recipient_id", "firstname lastname")
			.populate("relation_id", "firstname lastname")
			.populate("metadata.event_id", "title")
			.populate("metadata.resource_id", "title")
			.sort({ createdAt: -1 })
			.limit(limit)
			.skip(skip)
			.lean();

		// Construire la réponse avec pagination
		const response = {
			total,
			unread,
			page,
			limit,
			totalPages: Math.ceil(total / limit),
			data: notifications,
		};

		sendResponse(res, 200, "Notifications récupérées avec succès.", response);
	} catch (error) {
		console.error("Erreur lors de la récupération des notifications:", error);
		sendResponse(res, 500, "Erreur serveur lors de la récupération des notifications.", {
			error: error.message,
		});
	}
});

export default router;