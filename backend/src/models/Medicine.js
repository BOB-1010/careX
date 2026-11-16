const { query } = require("../utils/db");
const { v4: uuidv4 } = require("uuid");

class Medicine {
  /**
   * Create a new medicine.
   */
  static async create(data) {
    const {
      name,
      generic_name,
      brand,
      price,
      stock,
      category,
      requires_prescription = false,
      description = null,
      image_url = null,
    } = data;

    const id = uuidv4();
    await query(
      `INSERT INTO medicines (id, name, generic_name, brand, price, stock, category, requires_prescription, description, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, generic_name, brand, price, stock, category, requires_prescription, description, image_url]
    );
    return Medicine.findById(id);
  }

  /**
   * Find all medicines with optional filters.
   * @param {Object} filters - { category, requires_prescription, search, minPrice, maxPrice }
   */
  static async findAll(filters = {}) {
    let sql = "SELECT * FROM medicines WHERE 1=1";
    const params = [];

    if (filters.category) {
      sql += " AND category = ?";
      params.push(filters.category);
    }
    if (filters.requires_prescription !== undefined && filters.requires_prescription !== "") {
      sql += " AND requires_prescription = ?";
      params.push(filters.requires_prescription);
    }
    if (filters.search) {
      sql += " AND (name LIKE ? OR generic_name LIKE ? OR brand LIKE ?)";
      const like = `%${filters.search}%`;
      params.push(like, like, like);
    }
    if (filters.minPrice) {
      sql += " AND price >= ?";
      params.push(Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      sql += " AND price <= ?";
      params.push(Number(filters.maxPrice));
    }

    sql += " ORDER BY name ASC";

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
   * Find medicine by ID.
   */
  static async findById(id) {
    const rows = await query("SELECT * FROM medicines WHERE id = ?", [id]);
    return rows[0] || null;
  }

  /**
   * Search medicines by query string.
   */
  static async search(searchQuery) {
    const like = `%${searchQuery}%`;
    return query(
      "SELECT * FROM medicines WHERE name LIKE ? OR generic_name LIKE ? OR brand LIKE ? ORDER BY name ASC LIMIT 20",
      [like, like, like]
    );
  }

  /**
   * Update medicine details.
   */
  static async update(id, data) {
    const fields = [];
    const params = [];

    const updatable = ["name", "generic_name", "brand", "price", "stock", "category",
                       "requires_prescription", "description", "image_url"];

    updatable.forEach((field) => {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(data[field]);
      }
    });

    if (!fields.length) return Medicine.findById(id);

    params.push(id);
    await query(`UPDATE medicines SET ${fields.join(", ")} WHERE id = ?`, params);
    return Medicine.findById(id);
  }

  /**
   * Delete medicine by ID.
   */
  static async delete(id) {
    const result = await query("DELETE FROM medicines WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }

  /**
   * Get top medicines by order count.
   */
  static async getTopMedicines(limit = 5) {
    return query(
      `SELECT m.id, m.name, m.brand, m.category, COUNT(oi.id) as order_count, SUM(oi.quantity) as total_sold
       FROM medicines m
       JOIN order_items oi ON m.id = oi.medicine_id
       GROUP BY m.id
       ORDER BY total_sold DESC
       LIMIT ?`,
      [limit]
    );
  }

  /**
   * Count total medicines.
   */
  static async count() {
    const rows = await query("SELECT COUNT(*) as total FROM medicines");
    return rows[0].total;
  }
}

module.exports = Medicine;
