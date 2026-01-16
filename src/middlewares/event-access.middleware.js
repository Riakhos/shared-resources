import mongoose from "mongoose";

/**
 * Middleware Mongoose : validation expires_at <= event.end_date
 * À utiliser dans le schéma EventAccess
 *
 * Comportement:
 * - Si expires_at n'est pas fourni, on le fixe à la date de fin de l'événement
 * - Si expires_at est fourni, on vérifie qu'il n'est pas postérieur à la fin de l'événement
 *
 * @param {Schema} schema - Le schéma EventAccess
 */
export function attachEventAccessValidation(schema) {
	schema.pre("validate", async function () {
		try {
		// Pas de date → on la force à la fin de l'événement
		if (!this.expires_at) {
			const Event = mongoose.model("Event");
			const event = await Event.findById(this.event).select("end_date");

			if (!event) {
			throw new Error("Event introuvable");
			}

			this.expires_at = event.end_date;
			return;
		}

		// Date fournie → validation
		const Event = mongoose.model("Event");
		const event = await Event.findById(this.event).select("end_date");

		if (!event) {
			throw new Error("Event introuvable");
		}

		if (this.expires_at > event.end_date) {
			throw new Error(
			"expires_at ne peut pas être postérieur à la fin de l'événement"
			);
		}
		} catch (err) {
		throw err;
		}
	});
}
