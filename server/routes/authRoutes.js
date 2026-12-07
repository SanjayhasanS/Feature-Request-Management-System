const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/admin-check", protect, authorize("ADMIN"), (req, res) => {
  res.json({ message: "Admin access granted" });
});

module.exports = router;
