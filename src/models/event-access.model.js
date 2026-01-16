import mongoose from "mongoose";
import { attachEventAccessValidation } from "../middlewares/event-access.middleware.js";

const { Schema, Types } = mongoose;

// Modèle RSVP et Droits d'accès sur un événement
const EventAccessSchema = new Schema(
	{
		event: {
			type: Types.ObjectId,
			ref: "Event",
			required: true,
		},
		user: {
			type: Types.ObjectId,
			ref: "User",
			required: true,
		},
		access_type: {
			type: String,
			enum: [
				"view", 
				"edit", 
				"admin"
			],
			default: "view",
			required: true,
		},
		// Statut RSVP (réponse à l'invitation)
		rsvp_status: {
			type: String,
			enum: [
				"attending",
				"maybe",
				"declined",
			],
			default: "attending",
		},
		responded_at: {
			type: Date,
			default: null,
		},
		expires_at: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
	}
);


// 🔐 Un seul RSVP/accès par event + user
EventAccessSchema.index(
	{
		event: 1,
		user: 1,
	},
	{
		unique: true,
	}
);
EventAccessSchema.index({
	expires_at: 1,
});
EventAccessSchema.index({
	event: 1,
	rsvp_status: 1,
});

// Middleware pour mettre à jour responded_at lors d'un changement de rsvp_status
EventAccessSchema.pre("save", function () {
	if (this.isModified("rsvp_status") && this.rsvp_status !== "no_response") {
		this.responded_at = new Date();
	}
});

// Attacher le middleware de validation
attachEventAccessValidation(EventAccessSchema);

export default mongoose.model("EventAccess", EventAccessSchema);