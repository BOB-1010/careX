const express = require("express");
const router = express.Router();
const {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getGenericAlternatives,
} = require("../controllers/medicineController");
const { authenticate, authorizeRoles } = require("../middleware/auth");

// GET /api/v1/medicines — public
router.get("/", getMedicines);

// GET /api/v1/medicines/:id — public
router.get("/:id", getMedicineById);

// GET /api/v1/medicines/:id/alternatives — public
router.get("/:id/alternatives", getGenericAlternatives);

// POST /api/v1/medicines — admin or pharmacist
router.post("/", authenticate, authorizeRoles("admin", "pharmacist"), createMedicine);

// PUT /api/v1/medicines/:id — admin or pharmacist
router.put("/:id", authenticate, authorizeRoles("admin", "pharmacist"), updateMedicine);

// DELETE /api/v1/medicines/:id — admin only
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteMedicine);

module.exports = router;
