const { query } = require("../utils/db");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

class User {
  /**
   * Create a new user.
   * @param {Object} userData - { name, email, password, role, phone }
   */
  static async create(userData) {
    const { name, email, password, role = "customer", phone = null } = userData;
    const id = uuidv4();
    const password_hash = await bcrypt.hash(password, 12);

    await query(
      "INSERT INTO users (id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?, ?)",
      [id, name, email, password_hash, role, phone]
    );

    return { id, name, email, role, phone };
  }

  /**
   * Find user by email (includes password_hash for verification).
   */
  static async findByEmail(email) {
    const rows = await query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0] || null;
  }

  /**
   * Find user by id (excludes password_hash).
   */
  static async findById(id) {
    const rows = await query(
      "SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?",
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Update user role.
   */
  static async updateRole(id, role) {
    await query("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    return User.findById(id);
  }

  /**
   * Update user profile (name, phone).
   */
  static async updateProfile(id, { name, phone }) {
    await query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone, id]);
    return User.findById(id);
  }

  /**
   * Update user password.
   */
  static async updatePassword(id, password) {
    const password_hash = await bcrypt.hash(password, 12);
    await query("UPDATE users SET password_hash = ? WHERE id = ?", [password_hash, id]);
  }

  /**
   * Get all users (admin use).
   */
  static async findAll() {
    return query("SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC");
  }

  /**
   * Count users grouped by role.
   */
  static async countByRole() {
    return query(
      "SELECT role, COUNT(*) as count FROM users GROUP BY role"
    );
  }
}

module.exports = User;
