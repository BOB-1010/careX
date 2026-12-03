const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// Validation rules
const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ min: 2, max: 100 }),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("phone").optional({ values: "falsy" }).isMobilePhone().withMessage("Invalid phone number"),
  body("role")
    .optional()
    .isIn(["customer", "doctor"])
    .withMessage("Role must be customer or doctor"),
];

const loginValidation = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

/**
 * POST /auth/register
 */
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, role = "customer", phone } = req.body;

    // Check if email already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    const user = await User.create({ name, email, password, role, phone });
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: { token, user },
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * POST /auth/login
 */
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = generateToken(user);
    const { password_hash, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: { token, user: userWithoutPassword },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /auth/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * PUT /auth/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, currentPassword, password } = req.body;

    if (password) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: "Current password is required." });
      }
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: "New password must be at least 6 characters." });
      }
      const existing = await User.findById(req.user.id);
      const fullUser = existing ? await User.findByEmail(existing.email) : null;
      if (!fullUser || !(await bcrypt.compare(currentPassword, fullUser.password_hash))) {
        return res.status(400).json({ success: false, message: "Current password is incorrect." });
      }
      await User.updatePassword(req.user.id, password);
      return res.status(200).json({
        success: true,
        message: "Password updated successfully.",
        data: existing,
      });
    }

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: "Name must be at least 2 characters." });
    }

    const updatedUser = await User.updateProfile(req.user.id, {
      name: name.trim(),
      phone: phone || null,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: updatedUser,
    });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { register, login, getProfile, updateProfile, registerValidation, loginValidation };
