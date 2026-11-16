const { query } = require("../utils/db");
const User = require("../models/User");
const Medicine = require("../models/Medicine");
const { Order } = require("../models/Order");

/**
 * GET /admin/stats — aggregate dashboard statistics
 */
const getStats = async (req, res) => {
  try {
    // Total orders and revenue
    const orderStats = await query(
      "SELECT COUNT(*) as totalOrders, COALESCE(SUM(total_amount), 0) as totalRevenue FROM orders"
    );

    // Orders by status
    const ordersByStatus = await query(
      "SELECT status, COUNT(*) as count FROM orders GROUP BY status"
    );

    // Users by role
    const usersByRole = await User.countByRole();

    // Total medicines
    const medicineCount = await Medicine.count();

    // Top 5 medicines by order count
    let topMedicines = [];
    try {
      topMedicines = await Medicine.getTopMedicines(5);
    } catch (e) {
      // order_items may be empty
    }

    // Orders last 7 days
    const ordersLast7Days = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    // Recent orders
    const recentOrders = await query(
      `SELECT o.id, o.status, o.total_amount, o.created_at, u.name as customer_name, u.email as customer_email
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 10`
    );

    return res.status(200).json({
      success: true,
      data: {
        totalOrders: Number(orderStats[0].totalOrders),
        totalRevenue: Number(orderStats[0].totalRevenue),
        totalMedicines: Number(medicineCount),
        ordersByStatus,
        usersByRole,
        topMedicines,
        ordersLast7Days,
        recentOrders,
      },
    });
  } catch (err) {
    console.error("Get stats error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /admin/users — list all users
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    console.error("Get users error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * PUT /admin/users/:id/role — update user role
 */
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ["admin", "doctor", "pharmacist", "customer"];

    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Role must be one of: ${allowedRoles.join(", ")}`,
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Prevent self-demotion
    if (req.params.id === req.user.id && role !== "admin") {
      return res.status(400).json({ success: false, message: "Cannot change your own role." });
    }

    const updatedUser = await User.updateRole(req.params.id, role);
    return res.status(200).json({
      success: true,
      message: `User role updated to "${role}".`,
      data: updatedUser,
    });
  } catch (err) {
    console.error("Update user role error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { getStats, getUsers, updateUserRole };
