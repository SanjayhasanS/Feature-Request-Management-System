const mongoose = require("mongoose");
const FeatureRequest = require("../models/FeatureRequest");

const STATUSES = ["PENDING", "APPROVED", "REJECTED"];

exports.getAllFeatureRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (typeof status !== "string" || !STATUSES.includes(status.toUpperCase())) {
        return res.status(400).json({ message: "Status must be PENDING, APPROVED or REJECTED" });
      }
      filter.status = status.toUpperCase();
    }

    const featureRequests = await FeatureRequest.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({ count: featureRequests.length, featureRequests });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }
    if (typeof status !== "string" || !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Status must be PENDING, APPROVED or REJECTED" });
    }

    const featureRequest = await FeatureRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!featureRequest) {
      return res.status(404).json({ message: "Feature request not found" });
    }

    res.json({ featureRequest });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVisible } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }
    if (typeof isVisible !== "boolean") {
      return res.status(400).json({ message: "isVisible must be true or false" });
    }

    const featureRequest = await FeatureRequest.findByIdAndUpdate(
      id,
      { isVisible },
      { new: true, runValidators: true }
    );

    if (!featureRequest) {
      return res.status(404).json({ message: "Feature request not found" });
    }

    res.json({ featureRequest });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
