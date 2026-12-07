const mongoose = require("mongoose");

const featureRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    titleKey: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

featureRequestSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.titleKey;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("FeatureRequest", featureRequestSchema);
