import mongoose, { Schema, type Model } from "mongoose";

export interface ISettings {
  ownerId: string;
  businessName: string;
  supportEmail: string;
  knowledge: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    ownerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    businessName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    supportEmail: {
      type: String,
      default: "",
      trim: true,
      maxlength: 254,
    },
    knowledge: {
      type: String,
      default: "",
      trim: true,
      maxlength: 10000,
    },
  },
  { timestamps: true }
);

const Settings: Model<ISettings> =
  (mongoose.models.Settings as Model<ISettings> | undefined) ||
  mongoose.model<ISettings>("Settings", settingsSchema);

export default Settings;
