import mongoose from "mongoose";
const Schema = mongoose.Schema;

const orderItemSchema = new Schema({
  quantity: {
    type: Number,
    default: 1,
    min: [1, "At least 1 is required"],
  },
  order: {
    type: Schema.Types.ObjectId,
    ref: "Order",
    required: true,
  },
  product: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  // CREATIVE ADDITIONS:
  priceAtPurchase: {
    type: Number, 
    required: true, // Captured from the Product at the time of order
  },
  itemTotal: {
    type: Number, // (quantity * priceAtPurchase)
    required: true
  }
});

// Logic to auto-calculate item total before saving
orderItemSchema.pre('save', function(next) {
  this.itemTotal = this.quantity * this.priceAtPurchase;
  next();
});

export default mongoose.model("OrderItem", orderItemSchema);