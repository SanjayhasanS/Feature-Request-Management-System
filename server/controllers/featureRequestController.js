const FeatureRequest = require("../models/FeatureRequest");

const cleanTitle = (value) => value.trim().replace(/\s+/g, " ");

exports.createFeatureRequest = async (req, res) => {
  try {
    const { title, description } = req.body || {};

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }
    if (typeof title !== "string" || typeof description !== "string") {
      return res.status(400).json({ message: "Invalid input" });
    }

    const cleanedTitle = cleanTitle(title);
    const cleanedDescription = description.trim();

    if (cleanedTitle.length < 3 || cleanedTitle.length > 100) {
      return res.status(400).json({ message: "Title must be between 3 and 100 characters" });
    }
    if (cleanedDescription.length < 10 || cleanedDescription.length > 1000) {
      return res.status(400).json({ message: "Description must be between 10 and 1000 characters" });
    }

    const titleKey = cleanedTitle.toLowerCase();

    const duplicate = await FeatureRequest.findOne({ titleKey });
    if (duplicate) {
      return res.status(409).json({ message: "A feature request with this title already exists" });
    }

    const featureRequest = await FeatureRequest.create({
      title: cleanedTitle,
      titleKey,
      description: cleanedDescription,
      createdBy: req.user._id,
    });

    res.status(201).json({ featureRequest });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A feature request with this title already exists" });
    }
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyFeatureRequests = async (req, res) => {
  try {
    const featureRequests = await FeatureRequest.find({
      createdBy: req.user._id,
      isVisible: true,
    }).sort({ createdAt: -1 });
    res.json({ count: featureRequests.length, featureRequests });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
