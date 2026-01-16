import mongoose from "mongoose";

const { Schema, Types } = mongoose;

// Droits d'accès sur une ressource
const ResourceAccessSchema = new Schema(
  {
    resource: {
      type: Types.ObjectId,
      ref: "Resource",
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
    expires_at: {
      type: Date,
      default: null,
    },
    granted_by: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ResourceAccessSchema.index(
  {
    resource: 1,
    user: 1,
  },
  {
    unique: true,
  }
);
ResourceAccessSchema.index({
  expires_at: 1,
});

export default mongoose.model("ResourceAccess", ResourceAccessSchema);
