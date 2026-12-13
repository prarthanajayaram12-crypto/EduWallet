
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const {
  authMiddleware,
  requireRole
} = require("../middleware/authMiddleware");

const MenuItem = require("../models/MenuItem");

// GET: Fetch all menu items
router.get("/", authMiddleware, async (req, res) => {
  try {
    const menuItems = await MenuItem.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      menuItems
    });
  } catch (error) {
    console.error("Fetch menu error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch menu items."
    });
  }
});

// POST: Add a new menu item
router.post(
  "/",
  authMiddleware,
  requireRole("Admin", "Canteen"),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        category,
        available
      } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        price === undefined ||
        !category
      ) {
        return res.status(400).json({
          success: false,
          message: "Food name, price and category are required."
        });
      }

      if (!Number.isFinite(Number(price)) || Number(price) < 0.01) {
        return res.status(400).json({
          success: false,
          message: "Price must be greater than zero."
        });
      }

      const menuItem = await MenuItem.create({
        name: name.trim(),
        description: description || "",
        price: Number(price),
        category,
        available: typeof available === "boolean" ? available : true
      });

      res.status(201).json({
        success: true,
        message: "Menu item added successfully.",
        menuItem
      });
    } catch (error) {
      console.error("Add menu item error:", error);

      res.status(400).json({
        success: false,
        message: error.message || "Unable to add menu item."
      });
    }
  }
);

// PUT and PATCH: Update a menu item
async function updateMenuItem(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID."
      });
    }

    const {
      name,
      description,
      price,
      category,
      available
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Food name cannot be empty."
        });
      }

      updates.name = name.trim();
    }

    if (description !== undefined) {
      updates.description = description;
    }

    if (category !== undefined) {
      updates.category = category;
    }

    if (available !== undefined) {
      if (typeof available !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Availability must be true or false."
        });
      }

      updates.available = available;
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0.01) {
        return res.status(400).json({
          success: false,
          message: "Price must be greater than zero."
        });
      }

      updates.price = Number(price);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid changes provided."
      });
    }

    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Menu item updated successfully.",
      menuItem
    });
  } catch (error) {
    console.error("Update menu error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Unable to update menu item."
    });
  }
}

router.put(
  "/:id",
  authMiddleware,
  requireRole("Admin", "Canteen"),
  updateMenuItem
);

router.patch(
  "/:id",
  authMiddleware,
  requireRole("Admin", "Canteen"),
  updateMenuItem
);

// DELETE: Remove a menu item
router.delete(
  "/:id",
  authMiddleware,
  requireRole("Admin", "Canteen"),
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid menu item ID."
        });
      }

      const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: "Menu item not found."
        });
      }

      res.status(200).json({
        success: true,
        message: "Menu item deleted successfully."
      });
    } catch (error) {
      console.error("Delete menu error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to delete menu item."
      });
    }
  }
);

module.exports = router;
