import mongoose from "mongoose";

const { Schema, Types } = mongoose;

// Versionnage des ressources
const ResourceVersionSchema = new Schema(
	{
		resource: {
			type: Types.ObjectId,
			ref: "Resource",
			required: true,
		},
		version: {
			type: String,
			required: true,
			trim: true,
			maxlength: 50,
		},
		path: {
			type: String,
			required: true,
		},
		size: {
			type: Number,
			required: true,
			min: 0,
		},
		created_by: {
			type: Types.ObjectId,
			ref: "User",
			required: true,
		},
		effective_date: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	}
);

ResourceVersionSchema.index(
	{
		resource: 1,
		version: 1,
	},
	{
		unique: true,
	}
);

export default mongoose.model("ResourceVersion", ResourceVersionSchema);
