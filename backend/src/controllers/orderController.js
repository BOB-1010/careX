const { Order } = require("../models/Order");
const Medicine = require("../models/Medicine");

// Socket.io instance - set by server.js
let io;
const setIO = (socketIO) => { io = socketIO; };

const STATUS_MESSAGES = {
  pending: "Your order has been placed and is awaiting confirmation.",
  confirmed: "Your order has been confirmed by the pharmacy.",
  dispensing: "Your medicines are being prepared.",
  out_for_delivery: "Your order is out for delivery.",
  delivered: "Your order has been delivered successfully.",
  cancelled: "Your order has been cancelled.",
};

/**
 * POST /orders - place a new order
 */
const placeOrder = async (req, res) => {
  try {
    let { items, delivery_address, notes } = req.body;

    if (typeof items === "string") {
      try {
        items = JSON.parse(items);
      } catch {
        return res.status(400).json({ success: false, message: "Invalid items format." });
      }
    }

    const hasItems = Array.isArray(items) && items.length > 0;
    const prescription_url = req.file ? `/uploads/prescriptions/${req.file.filename}` : null;

    if (!hasItems && !prescription_url) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one medicine or a prescription file.",
      });
    }

    if (!delivery_address) {
      return res.status(400).json({ success: false, message: "Delivery address is required." });
    }

    // Validate items and get current prices
    const enrichedItems = [];
    if (hasItems) {
      for (const item of items) {
        if (!item.medicine_id || !item.quantity || item.quantity < 1) {
          return res.status(400).json({ success: false, message: "Each item needs medicine_id and quantity >= 1." });
        }

        const medicine = await Medicine.findById(item.medicine_id);
        if (!medicine) {
          return res.status(404).json({ success: false, message: `Medicine ${item.medicine_id} not found.` });
        }
        if (medicine.stock < item.quantity) {
          return res.status(400).json({ success: false, message: `Insufficient stock for ${medicine.name}.` });
        }

        enrichedItems.push({
          medicine_id: item.medicine_id,
          quantity: Number(item.quantity),
          unit_price: Number(medicine.price),
        });
      }
    }

    const order = await Order.create({
      user_id: req.user.id,
      items: enrichedItems,
      prescription_url,
      delivery_address,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      data: order,
    });
  } catch (err) {
    console.error("Place order error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /orders/my-orders - get current user's orders
 */
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id, { status: req.query.status });
    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    console.error("Get my orders error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /orders/:id - get single order
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (req.user.role === "customer" && order.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    console.error("Get order by ID error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * PUT /orders/:id/status - update order status (pharmacist/admin)
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: "Status is required." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const pharmacistId = ["pharmacist"].includes(req.user.role) ? req.user.id : null;
    const updatedOrder = await Order.updateStatus(req.params.id, status, pharmacistId);

    if (io) {
      const payload = {
        orderId: req.params.id,
        status,
        message: STATUS_MESSAGES[status] || `Order status updated to ${status}.`,
        updatedAt: new Date().toISOString(),
      };

      io.to(`user:${order.user_id}`).to("room:admin").emit("order:status_update", payload);
    }

    return res.status(200).json({
      success: true,
      message: `Order status updated to "${status}".`,
      data: updatedOrder,
    });
  } catch (err) {
    if (err.message.includes("Invalid status")) {
      return res.status(400).json({ success: false, message: err.message });
    }
    console.error("Update order status error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /orders - get all orders (admin/pharmacist)
 */
const getAllOrders = async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;
    const orders = await Order.findAll({ status, limit: Number(limit), offset: Number(offset) });
    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    console.error("Get all orders error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { placeOrder, getMyOrders, getOrderById, updateOrderStatus, getAllOrders, setIO };