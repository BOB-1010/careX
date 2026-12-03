const express = require("express");
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
} = require("../controllers/orderController");
const { authenticate, authorizeRoles } = require("../middleware/auth");
const { upload, handleMulterError } = require("../middleware/upload");

// POST /api/v1/orders - place order (authenticated, with optional prescription upload)
router.post(
  "/",
  authenticate,
  authorizeRoles("customer", "doctor", "admin"),
  upload.single("prescription"),
  handleMulterError,
  placeOrder
);

// GET /api/v1/orders/my-orders - get own orders
router.get("/my-orders", authenticate, getMyOrders);

// GET /api/v1/orders - get all orders (admin/pharmacist)
router.get("/", authenticate, authorizeRoles("admin", "pharmacist"), getAllOrders);

// GET /api/v1/orders/:id - get single order
router.get("/:id", authenticate, getOrderById);

// PUT /api/v1/orders/:id/status - update order status (pharmacist/admin)
router.put("/:id/status", authenticate, authorizeRoles("pharmacist", "admin"), updateOrderStatus);

module.exports = router;