const express = require("express");
const router = express.Router();
const { getStats, getUsers, updateUserRole } = require("../controllers/adminController");
const { authenticate, authorizeRoles } = require("../middleware/auth");

// All admin routes require authentication + admin role
router.use(authenticate, authorizeRoles("admin"));

// GET /api/v1/admin/stats — dashboard statistics
router.get("/stats", getStats);

// GET /api/v1/admin/users — list all users
router.get("/users", getUsers);

// PUT /api/v1/admin/users/:id/role — update user role
router.put("/users/:id/role", updateUserRole);

module.exports = router;
