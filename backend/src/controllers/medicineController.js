const Medicine = require("../models/Medicine");
const { recommendGenerics } = require("../utils/aiRecommender");

/**
 * GET /medicines — list all medicines with optional filters
 */
const getMedicines = async (req, res) => {
  try {
    const { search, category, requires_prescription, minPrice, maxPrice, limit = 50, offset = 0 } = req.query;

    const medicines = await Medicine.findAll({
      search,
      category,
      requires_prescription: requires_prescription !== undefined ? requires_prescription === "true" : undefined,
      minPrice,
      maxPrice,
      limit: Number(limit),
      offset: Number(offset),
    });

    return res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines,
    });
  } catch (err) {
    console.error("Get medicines error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /medicines/:id — get single medicine
 */
const getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ success: false, message: "Medicine not found." });
    }
    return res.status(200).json({ success: true, data: medicine });
  } catch (err) {
    console.error("Get medicine by ID error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * POST /medicines — create medicine (admin/pharmacist)
 */
const createMedicine = async (req, res) => {
  try {
    const { name, generic_name, brand, price, stock, category, requires_prescription, description, image_url } = req.body;

    if (!name || !price || !stock || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, price, stock, and category are required.",
      });
    }

    const medicine = await Medicine.create({
      name,
      generic_name,
      brand,
      price: Number(price),
      stock: Number(stock),
      category,
      requires_prescription: requires_prescription === true || requires_prescription === "true",
      description,
      image_url,
    });

    return res.status(201).json({
      success: true,
      message: "Medicine created successfully.",
      data: medicine,
    });
  } catch (err) {
    console.error("Create medicine error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * PUT /medicines/:id — update medicine
 */
const updateMedicine = async (req, res) => {
  try {
    const existing = await Medicine.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Medicine not found." });
    }

    const updated = await Medicine.update(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Medicine updated successfully.",
      data: updated,
    });
  } catch (err) {
    console.error("Update medicine error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * DELETE /medicines/:id — delete medicine
 */
const deleteMedicine = async (req, res) => {
  try {
    const existing = await Medicine.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Medicine not found." });
    }

    await Medicine.delete(req.params.id);
    return res.status(200).json({ success: true, message: "Medicine deleted successfully." });
  } catch (err) {
    console.error("Delete medicine error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /medicines/:id/alternatives — get AI generic alternatives
 */
const getGenericAlternatives = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ success: false, message: "Medicine not found." });
    }

    // Try by generic_name first, then by name
    let alternatives = await recommendGenerics(medicine.generic_name || medicine.name);

    return res.status(200).json({
      success: true,
      medicine: { id: medicine.id, name: medicine.name, price: medicine.price },
      alternatives,
      message: alternatives.length
        ? `Found ${alternatives.length} generic alternatives.`
        : "No generic alternatives found for this medicine.",
    });
  } catch (err) {
    console.error("Get generic alternatives error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getGenericAlternatives,
};
