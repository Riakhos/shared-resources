import mongoose from "mongoose";

const { Schema, Types } = mongoose;

// Modèle Notifications pour MongoDB
const NotificationSchema = new Schema(
	{
		type: {
			type: String,
			enum: [
				"event_update",
				"event_reminder",
				"rsvp_update",
				"resource_shared",
			],
			required: true,
		},
		title: {
			type: String,
			required: true,
			trim: true,
			maxlength: 255,
		},
		content: {
			type: String,
			required: true,
			trim: true,
			maxlength: 2000,
		},
		priority: {
			type: String,
			enum: [
				"low",
				"medium",
				"high"
			],
			default: "medium",
		},
		recipient_id: {
			type: Number,
			required: true,
		},
		sender_id: {
			type: Number,
			default: null,
		},
		relation_id: {
			type: Number,
			default: null,
		},
		expires_at: {
			type: Date, // Date d'expiration au format ISO 8601
			default: null,
		},
		action_url: {
			type: String,
			trim: true,
			maxlength: 1000,
			default: null,
		},
		metadata: {
			event_id: {
				type: Types.ObjectId,
				ref: "Event",
				default: null,
			},
			resource_id: {
				type: Types.ObjectId,
				ref: "Resource",
				default: null,
			},
			change_type: {
				type: String,
				default: null,
			},
			additional_info: {
				type: Schema.Types.Mixed, // Informations supplémentaires
				default: {},
			},
		},
	},
	{ timestamps: true }
);

NotificationSchema.index({ recipient_id: 1 });
NotificationSchema.index({ expires_at: 1 });

export default mongoose.model("Notification", NotificationSchema);