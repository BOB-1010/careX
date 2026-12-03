const mysql = require("mysql2/promise");
require("dotenv").config();

const poolConfig = process.env.MYSQL_URL || process.env.DATABASE_URL
  ? {
      uri: process.env.MYSQL_URL || process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: "+00:00",
    }
  : {
      host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
      port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
      user: process.env.DB_USER || process.env.MYSQLUSER || "root",
      password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || "",
      database: process.env.DB_NAME || process.env.MYSQLDATABASE || "carex_db",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: "+00:00",
    };

const pool = poolConfig.uri
  ? mysql.createPool(poolConfig.uri)
  : mysql.createPool(poolConfig);

const query = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return rows;
};

const SEED_MEDICINES = [
  ["med-001", "Crocin Advance 500mg", "Paracetamol", "GSK", 42.00, 500, "Pain Relief", 0, "Fast-acting paracetamol tablet for fever and mild to moderate pain."],
  ["med-002", "Mox 500mg Capsule", "Amoxicillin", "Ranbaxy", 125.00, 200, "Antibiotics", 1, "Broad-spectrum antibiotic for bacterial infections."],
  ["med-003", "Omez 20mg Capsule", "Omeprazole", "Dr. Reddys", 85.00, 300, "Gastrointestinal", 0, "Proton pump inhibitor for acid reflux and peptic ulcers."],
  ["med-004", "Glycomet 500mg Tablet", "Metformin HCl", "USV", 55.00, 400, "Diabetes", 1, "First-line medication for type 2 diabetes management."],
  ["med-005", "Atorva 10mg Tablet", "Atorvastatin", "Cadila", 98.00, 250, "Cardiovascular", 1, "Statin for lowering LDL cholesterol and reducing cardiovascular risk."],
  ["med-006", "Zithrocin 500mg Tablet", "Azithromycin", "Cipla", 185.00, 150, "Antibiotics", 1, "Macrolide antibiotic for respiratory and ENT infections."],
  ["med-007", "Alerid 10mg Tablet", "Cetirizine HCl", "Cipla", 28.00, 600, "Allergy", 0, "Non-drowsy antihistamine for allergic rhinitis and urticaria."],
  ["med-008", "Brufen 400mg Tablet", "Ibuprofen", "Abbott", 32.00, 450, "Pain Relief", 0, "NSAID for pain, inflammation, and fever reduction."],
  ["med-009", "Pantocid 40mg Tablet", "Pantoprazole", "Sun Pharma", 78.00, 350, "Gastrointestinal", 0, "Proton pump inhibitor for gastroesophageal reflux disease."],
  ["med-010", "Stamlo 5mg Tablet", "Amlodipine Besylate", "Dr. Reddys", 72.00, 300, "Cardiovascular", 1, "Calcium channel blocker for hypertension and angina."],
  ["med-011", "Repace 50mg Tablet", "Losartan Potassium", "Sun Pharma", 95.00, 275, "Cardiovascular", 1, "Angiotensin receptor blocker for hypertension and heart failure."],
  ["med-012", "Betaloc 50mg Tablet", "Metoprolol Tartrate", "AstraZeneca", 88.00, 220, "Cardiovascular", 1, "Beta-blocker for hypertension, angina, and heart failure."],
  ["med-013", "Amaryl 2mg Tablet", "Glimepiride", "Sanofi", 118.00, 180, "Diabetes", 1, "Sulfonylurea for type 2 diabetes; stimulates insulin secretion."],
  ["med-014", "Clopilet 75mg Tablet", "Clopidogrel Bisulphate", "Sun Pharma", 145.00, 160, "Cardiovascular", 1, "Antiplatelet agent to prevent blood clots in heart disease."],
  ["med-015", "Rosuvas 10mg Tablet", "Rosuvastatin", "Sun Pharma", 135.00, 200, "Cardiovascular", 1, "High-potency statin for dyslipidemia and cardiovascular protection."],
  ["med-016", "Telma 40mg Tablet", "Telmisartan", "Glenmark", 110.00, 230, "Cardiovascular", 1, "ARB for hypertension with 24-hour blood pressure control."],
  ["med-017", "Doxy 100mg Capsule", "Doxycycline Hyclate", "Cipla", 155.00, 175, "Antibiotics", 1, "Tetracycline antibiotic for acne, respiratory, and tick-borne infections."],
  ["med-018", "Zocon 150mg Tablet", "Fluconazole", "FDC", 92.00, 220, "Antifungal", 1, "Azole antifungal for candidiasis and cryptococcal infections."],
  ["med-019", "Daxid 50mg Tablet", "Sertraline HCl", "Sun Pharma", 168.00, 140, "Mental Health", 1, "SSRI antidepressant for depression, anxiety, and OCD."],
  ["med-020", "Volini Gel 30g", "Diclofenac Diethylamine", "Ranbaxy", 165.00, 400, "Topical", 0, "Topical NSAID gel for localized pain and inflammation relief."],
];

const initDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) NOT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin','doctor','pharmacist','customer') NOT NULL DEFAULT 'customer',
      phone VARCHAR(20) DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_users_email (email),
      INDEX idx_users_role (role)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS medicines (
      id VARCHAR(36) NOT NULL,
      name VARCHAR(200) NOT NULL,
      generic_name VARCHAR(200) DEFAULT NULL,
      brand VARCHAR(150) DEFAULT NULL,
      price DECIMAL(10, 2) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      category VARCHAR(100) NOT NULL,
      requires_prescription TINYINT(1) NOT NULL DEFAULT 0,
      description TEXT DEFAULT NULL,
      image_url VARCHAR(500) DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_medicines_name (name),
      INDEX idx_medicines_category (category),
      INDEX idx_medicines_generic (generic_name),
      FULLTEXT idx_medicines_ft (name, generic_name, brand)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(36) NOT NULL,
      user_id VARCHAR(36) NOT NULL,
      pharmacist_id VARCHAR(36) DEFAULT NULL,
      prescription_url VARCHAR(500) DEFAULT NULL,
      status ENUM('pending','confirmed','dispensing','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'pending',
      total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      delivery_address TEXT NOT NULL,
      notes TEXT DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_orders_pharmacist FOREIGN KEY (pharmacist_id) REFERENCES users(id) ON DELETE SET NULL,
      INDEX idx_orders_user_id (user_id),
      INDEX idx_orders_status (status),
      INDEX idx_orders_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id VARCHAR(36) NOT NULL,
      order_id VARCHAR(36) NOT NULL,
      medicine_id VARCHAR(36) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(10, 2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      CONSTRAINT fk_order_items_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE RESTRICT,
      INDEX idx_order_items_order (order_id),
      INDEX idx_order_items_medicine (medicine_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const [medCount] = await query("SELECT COUNT(*) as count FROM medicines");
  if (Number(medCount.count) === 0) {
    for (const med of SEED_MEDICINES) {
      await pool.execute(
        `INSERT IGNORE INTO medicines (id, name, generic_name, brand, price, stock, category, requires_prescription, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        med
      );
    }
    console.log("Seeded 20 sample medicines");
  }

  await pool.execute(
    `INSERT IGNORE INTO users (id, name, email, password_hash, role, phone)
     VALUES ('usr-admin-001', 'CareX Admin', 'admin@carex.com', '$2a$12$JQF61VkbQqLzz5aFNnfbGegy815e9.8hlvZSyrA64fL2aZ80JqKuO', 'admin', '+919999999999')`
  );
};

pool
  .getConnection()
  .then(async (conn) => {
    console.log("MySQL connected successfully");
    conn.release();
    await initDatabase();
    console.log("Database schema & seed verified");
  })
  .catch((err) => {
    console.error("MySQL connection/init failed:", err.message);
  });

module.exports = { pool, query, initDatabase };