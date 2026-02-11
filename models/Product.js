import mongoose from "mongoose";
const Schema = mongoose.Schema;

const productSchema = new Schema({
  name: {
    type: String,
    required: [true, "Product name is required"],
    trim: true,
  },
  // Link to the Restaurant that owns this product
  restaurant: {
    type: Schema.Types.ObjectId,
    ref: "Restaurant",
    required: [true, "Product must belong to a restaurant"],
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Please specify a category"],
  },
  imageUrl: {
    type: String,
    required: [true, "Please provide an image URL"],
  },
  description: {
    type: String,
    maxlength: [500, "Description cannot exceed 500 characters"],
  },
  price: {
    type: Number,
    min: [100, "Price should be at least 100 rupees"],
    required: true,
  },
  // Business logic for availability
  inStock: {
    type: Boolean,
    default: true,
  },
  isVegetarian: {
    type: Boolean,
    default: false,
  },
  preparationTime: {
    type: Number, // in minutes
    default: 15
  }
}, { timestamps: true });

// Create a compound index so product names are unique WITHIN a restaurant
// (Two different restaurants might both have a "Margherita Pizza")
productSchema.index({ name: 1, restaurant: 1 }, { unique: true });

export default mongoose.model("Product", productSchema);