import mongoose from "mongoose";

const { Schema, Types } = mongoose;

// Modèle Events pour MongoDB
const EventSchema = new Schema(
	{
		title: {
			type: String,
			required: true,
			trim: true,
			maxlength: 255,
		},
		description: {
			type: String,
			trim: true,
			maxlength: 2000,
		},
		start_date: {
			type: Date,
			required: true,
		},
		end_date: {
			type: Date,
			required: true,
			validate: {
				validator: function (value) {
					return value > this.start_date;
				},
				message: "end_date doit être après start_date",
			},
		},
		location: {
			type: String,
			trim: true,
			maxlength: 500,
			required: function () {
				return this.location_type !== "virtual";
			},
		},
		location_type: {
			type: String,
			enum: ["physical", "virtual", "hybrid"],
			required: true,
		},
		max_participants: {
			type: Number,
			min: 1,
		},
		is_private: {
			type: Boolean,
			default: false,
		},
		status: {
			type: String,
			enum: [
				"draft", 
				"published", 
				"scheduled", 
				"cancelled", 
				"completed"
			],
			default: "draft",
		},
		creator_id: {
			type: Types.ObjectId,
			ref: "User",
			required: true,
		},
		group_id: {
			type: Number,
		},
		resources: [
			{
				type: Types.ObjectId,
				ref: "Resource",
			},
		],
		deletedAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
	}
);

EventSchema.index({
	start_date: 1,
	creator_id: 1,
	status: 1,
});

// Virtual pour compter les RSVP par statut
EventSchema.virtual("rsvp_count", {
	ref: "EventAccess",
	localField: "_id",
	foreignField: "event",
	justOne: false,
});

// Middleware pour populer creator et resources
EventSchema.pre(/^find/, function () {
	this.populate({
		path: "creator_id",
		select: "firstname lastname",
	}).populate({
		path: "resources",
		select: "title resource_type",
	});
});

export default mongoose.model("Event", EventSchema);
