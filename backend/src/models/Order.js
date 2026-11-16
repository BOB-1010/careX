const { query } = require("../utils/db");
const { v4: uuidv4 } = require("uuid");

const ORDER_STATUSES = ["pending", "confirmed", "dispensing", "out_for_delivery", "delivered", "cancelled"];

class Order {
  /**
   * Create a new order.
   * @param {Object} data - { user_id, items, prescription_url, delivery_address, notes }
   * items: [{ medicine_id, quantity, unit_price }]
   */
  static async create(data) {
    const {
      user_id,
      items = [],
      prescription_url = null,
      delivery_address,
      notes = null,
    } = data;

    const id = uuidv4();
    const total_amount = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

    await query(
      `INSERT INTO orders (id, user_id, prescription_url, status, total_amount, delivery_address, notes)
       VALUES (?, ?, ?, 'pending', ?, ?, ?)`,
      [id, user_id, prescription_url, total_amount, delivery_address, notes]
    );

    // Insert order items
    for (const item of items) {
      const itemId = uuidv4();
      await query(
        "INSERT INTO order_items (id, order_id, medicine_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
        [itemId, id, item.medicine_id, item.quantity, item.unit_price]
      );
    }

    return Order.findById(id);
  }

  /**
   * Find order by ID with items.
   */
  static async findById(id) {
    const orders = await query(
      `SELECT o.*, u.name as customer_name, u.email as customer_email,
              p.name as pharmacist_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN users p ON o.pharmacist_id = p.id
       WHERE o.id = ?`,
      [id]
    );

    if (!orders.length) return null;

    const order = orders[0];
    order.items = await query(
      `SELECT oi.*, m.name as medicine_name, m.brand, m.generic_name
       FROM order_items oi
       JOIN medicines m ON oi.medicine_id = m.id
       WHERE oi.order_id = ?`,
      [id]
    );

    return order;
  }

  /**
   * Find all orders for a specific user.
   */
  static async findByUser(userId, filters = {}) {
    let sql = `SELECT o.*, u.name as customer_name
               FROM orders o
               JOIN users u ON o.user_id = u.id
               WHERE o.user_id = ?`;
    const params = [userId];

    if (filters.status) {
      sql += " AND o.status = ?";
      params.push(filters.status);
    }

    sql += " ORDER BY o.created_at DESC";
    return query(sql, params);
  }

  /**
   * Find all orders (admin/pharmacist view) with optional filters.
   */
  static async findAll(filters = {}) {
    let sql = `SELECT o.*, u.name as customer_name, u.email as customer_email
               FROM orders o
               JOIN users u ON o.user_id = u.id
               WHERE 1=1`;
    const params = [];

    if (filters.status) {
      sql += " AND o.status = ?";
      params.push(filters.status);
    }
    if (filters.userId) {
      sql += " AND o.user_id = ?";
      params.push(filters.userId);
    }

    sql += " ORDER BY o.created_at DESC";

    if (filters.limit) {
      sql += " LIMIT ?";
      params.push(Number(filters.limit));
      if (filters.offset) {
        sql += " OFFSET ?";
        params.push(Number(filters.offset));
      }
    }

    return query(sql, params);
  }

  /**
   * Update order status and optionally assign pharmacist.
   */
  static async updateStatus(id, status, pharmacistId = null) {
    if (!ORDER_STATUSES.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${ORDER_STATUSES.join(", ")}`);
    }

    const updateFields = ["status = ?", "updated_at = NOW()"];
    const params = [status];

    if (pharmacistId) {
      updateFields.push("pharmacist_id = ?");
      params.push(pharmacistId);
    }

    params.push(id);
    await query(`UPDATE orders SET ${updateFields.join(", ")} WHERE id = ?`, params);
    return Order.findById(id);
  }

  /**
   * Get aggregate stats for admin dashboard.
   */
  static async getStats() {
    const [totalOrders] = await query("SELECT COUNT(*) as total, COALESCE(SUM(total_amount), 0) as revenue FROM orders");
    const statusCounts = await query("SELECT status, COUNT(*) as count FROM orders GROUP BY status");
    const recentOrders = await query(
      `SELECT o.id, o.status, o.total_amount, o.created_at, u.name as customer_name
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );
    return { totalOrders, statusCounts, recentOrders };
  }
}

module.exports = { Order, ORDER_STATUSES };
