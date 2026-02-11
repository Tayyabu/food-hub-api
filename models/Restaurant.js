import mongoose from "mongoose";
const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      index: true,
    },
    slug: String, // For SEO-friendly URLs like /restaurant/the-pizza-place
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    // High-quality branding
    coverImage: {
      type: String,
      default: "no-photo.jpg",
    },
    logo: String,

    // Geolocation for "Restaurants near me"
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        index: "2dsphere", // Critical for geospatial queries
      },
      formattedAddress: String,
      city: String,
    },

    cuisine: {
      type: [String],
      required: true,
      enum: [
        "Italian",
        "Mexican",
        "Chinese",
        "Indian",
        "Fast Food",
        "Healthy",
        "Japanese",
      ],
    },

    // Operational Logic
    rating: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
      default: 4.5,
    },
    averageDeliveryTime: {
      type: Number, // in minutes
      default: 30,
    },
    priceRange: {
      type: String,
      enum: ["$", "$$", "$$$", "$$$$"],
      default: "$$",
    },

    // Schedule Management
    openingHours: [
      {
        day: {
          type: String,
          enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        },
        open: String, // e.g., "09:00"
        close: String, // e.g., "22:00"
        isClosed: { type: Boolean, default: false },
      },
    ],

    // Status & Visibility
    isActive: {
      type: Boolean,
      default: true,
    },
    isPromoted: {
      type: Boolean,
      default: false,
    },

    // Link to Admin User
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual populate: Connect Menu Items without storing a massive array in the restaurant doc
restaurantSchema.virtual("menuItems", {
  ref: "Product",
  localField: "_id",
  foreignField: "restaurant",
  justOne: false,
});

restaurantSchema.virtual("orders", {
  ref: "Order",
  localField: "_id",
  foreignField: "restaurant",
  justOne: false,
});




export default mongoose.model("Restaurant", restaurantSchema);
