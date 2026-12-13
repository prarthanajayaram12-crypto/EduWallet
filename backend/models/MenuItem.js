
const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },

    category: {
      type: String,
      required: true,
      enum: ["Snacks", "Meals", "Drinks", "Fruits", "Bakery", "Other"]
    },

    price: {
      type: Number,
      required: true,
      min: 0.01
    },

    description: {
      type: String,
      trim: true,
      maxlength: 140,
      default: ""
    },

    available: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

menuItemSchema.index({ category: 1, available: 1 });

module.exports =
  mongoose.models.MenuItem ||
  mongoose.model("MenuItem", menuItemSchema);
