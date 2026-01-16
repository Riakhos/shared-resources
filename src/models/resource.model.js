import mongoose from "mongoose";

const { Schema, Types } = mongoose;

// Modèle Resource pour MongoDB
const ResourceSchema = new Schema(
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
    resource_type: {
      type: String,
      enum: [
        "document", 
        "image", 
        "video", 
        "presentation"
      ],
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    mime_type: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    is_public: {
      type: Boolean,
      default: false,
    },
    creator: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    parent: {
      type: Types.ObjectId,
      ref: "Resource",
      default: null,
    },
    metadata: { 
      type: Schema.Types.Mixed, 
      default: {} 
    }, // Objet flexible pour les métadonnées
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ResourceSchema.index({
  creator: 1,
  is_public: 1,
});
ResourceSchema.index({
  parent: 1,
});

export default mongoose.model("Resource", ResourceSchema);
