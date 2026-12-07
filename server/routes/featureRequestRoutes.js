const express = require("express");
const {
  createFeatureRequest,
  getMyFeatureRequests,
} = require("../controllers/featureRequestController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect, authorize("USER"));

router.post("/", createFeatureRequest);
router.get("/mine", getMyFeatureRequests);

module.exports = router;
