import mongoose from "mongoose";
const Schema = mongoose.Schema;

const userSchema = new Schema({
  username: String,
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  roles: {
    type: [String],
    default: ["USER"],
  },
  refreshToken: {
    type: String,
    default: "",
  },
  address: String,
  orders: [
    {
      type: Schema.Types.ObjectId,
      ref: "Order",
    },
  ],
  phoneNumber: {
    type: String,
    required: [true, "Please add your phone number"],
  },
  currentOrderId: { type: String, default: "" },
  isAvailable: { type: Boolean, default: true },
  currentLocation: {
    type: { type: String, default: "Point" },
    coordinates: [Number], // [Longitude, Latitude]
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Restaurant",
  },
});

export default mongoose.model("User", userSchema);
