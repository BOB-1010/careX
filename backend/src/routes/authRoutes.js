const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  registerValidation,
  loginValidation,
} = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");

// POST /api/v1/auth/register
router.post("/register", registerValidation, register);

// POST /api/v1/auth/login
router.post("/login", loginValidation, login);

// GET /api/v1/auth/profile
router.get("/profile", authenticate, getProfile);

// PUT /api/v1/auth/profile
router.put("/profile", authenticate, updateProfile);

module.exports = router;
