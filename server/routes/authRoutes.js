const express = require("express");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.headers["cf-connecting-ip"] || req.ip),
  message: { message: "Too many failed login attempts. Try again in 15 minutes." },
});
router.post("/register", register);
router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);

module.exports = router;
