import Notification from "../models/notifications.model.js";

/**
 * Marque automatiquement les notifications expirées comme supprimées (soft delete)
 * Utilisé pour nettoyer les notifications dont la date d'expiration est dépassée
 */
export async function cleanupExpiredNotifications() {
	try {
		const now = new Date();
		
		// Mettre à jour toutes les notifications expirées qui ne sont pas déjà supprimées
		const result = await Notification.updateMany(
			{
				expires_at: { $lte: now, $ne: null },
				deleted_at: null,
			},
			{
				deleted_at: now,
			}
		);

		if (result.modifiedCount > 0) {
			console.log(`${result.modifiedCount} notification(s) expirée(s) marquée(s) comme supprimée(s).`);
		}

		return result.modifiedCount;
	} catch (error) {
		console.error("Erreur lors du nettoyage des notifications expirées:", error);
		throw error;
	}
}
