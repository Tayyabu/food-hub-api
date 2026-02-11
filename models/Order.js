import mongoose from "mongoose";
import ORDER_STATES from "../config/ORDER_STATES.js";

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Adding the restaurant reference is crucial for your Admin Dashboard
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    items: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OrderItem",
      },
    ],
    state: {
      type: String,
      enum: Object.values(ORDER_STATES), // Ensures state matches your config
      default: ORDER_STATES.PLACED,
    },
    // Structured address for Geolocation
    deliveryLocation: {
      address: { type: String, required: [true, "Please add your address"] },
      city: String,
      location: {
        type: { type: String, default: "Point" },
        coordinates: [Number], // [Longitude, Latitude]
      },
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Points to a User with the role "RIDER"
      default: null,
    },

    // Track when the assignment happened
    assignedAt: {
      type: Date,
    },
  },

  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Add an index for geospatial queries if you want to find orders near a rider
orderSchema.index({ "deliveryLocation.location": "2dsphere" });

// orderSchema.pre("save", function (next) {
//   if (this.isModified("items") || this.isNew) {
//     // Assuming each OrderItem has a 'price' field
//     this.populate("items")
//       .then(() => {
//         this.totalAmount = this.items.reduce(
//           (total, item) => total + item.itemTotal,
//           0,
//         );
//         next();
//       })
//       .catch((err) => next(err));
//   } else {
//     next();
//   }
// });

export default mongoose.model("Order", orderSchema);
