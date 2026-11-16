const jwt = require("jsonwebtoken");
const { query } = require("../utils/db");

/**
 * Authenticate middleware — verifies JWT Bearer token.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Invalid token format.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data from DB
    const users = await query("SELECT id, name, email, role, phone FROM users WHERE id = ?", [
      decoded.id,
    ]);

    if (!users.length) {
      return res.status(401).json({
        success: false,
        message: "Token user not found.",
      });
    }

    req.user = users[0];
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired. Please login again." });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Invalid token." });
    }
    console.error("Auth middleware error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * Authorize roles middleware — checks if user has required role.
 * @param {...string} roles - Allowed roles.
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated." });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(" or ")}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

module.exports = { authenticate, authorizeRoles };
