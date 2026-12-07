const express = require("express");
const {
  getAllFeatureRequests,
  updateStatus,
  updateVisibility,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect, authorize("ADMIN"));

router.get("/feature-requests", getAllFeatureRequests);
router.patch("/feature-requests/:id/status", updateStatus);
router.patch("/feature-requests/:id/visibility", updateVisibility);

module.exports = router;
