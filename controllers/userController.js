import expressAsyncHandler from "express-async-handler";
import User from "../models/User.js";
import { z } from "zod";
import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import { hash } from "bcrypt";
import mongoose from "mongoose";
// 1. Define the Address Schema first so it can be reused

// 2. Define the Main User Schema
const userSchema = z.object({
  username: z.string().min(3).max(60).optional(),
  email: z.email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),

  // Roles as an array of strings with a default
  roles: z.array(z.string()).default(["User"]),
   phoneNumber:z.string(),
  // Nested Address Objects
  address: z.string().optional(),
});
export const createUser = expressAsyncHandler(async (req, res) => {
  const { data, success, error } = await userSchema.safeParseAsync(req.body);

  if (success == false) {
    return res.status(400).json({
      error: error.issues,
    });
  }
  const duplicate = await User.findOne({ email: data.email });

  if (duplicate)
    return res
      .status(409)
      .json({ error: `User with email ${duplicate.email} already exists` });

  const user = await User.create({
    ...data,
    password: await hash(data.password, 10),
  });
  if (user) return res.json({ message: "User created successfully" });
});

export const getAllUsers = expressAsyncHandler(async (req, res) => {
  const users = await User.find().lean();
  return res.json(users);
});

export const updateUser = expressAsyncHandler(async (req, res) => {
  const { id } = req.params; // Assuming ID comes from the URL
  
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Valid User ID is required" });
    }
  
  const { data, success, error } = await userSchema
    .partial()
    .safeParseAsync(req.body);

  if (!success) {
    return res.status(400).json({ error: error.issues });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Check for email duplicates if email is being updated
  if (data.email && data.email !== user.email) {
    const duplicate = await User.findOne({ email: data.email });
    if (duplicate) {
      return res.status(409).json({ message: "Email already in use" });
    }
  }

  if (data.password) data.password = await hash(data.password, 10);

  // Update fields
  user.set(data);
  const updatedUser = await user.save();

  res.json({ message: `User ${updatedUser.username} updated successfully` });
});

export const deleteUser = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Valid User ID is required" });
    }
  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await user.deleteOne();
  const userOrders = await Promise.all(
    user.orders.map((orderId) => Order.findByIdAndDelete(orderId)),
  );
  const itemIds = userOrders.map((order) => order.items).flat();
  await Promise.all(itemIds.map((id) => OrderItem.findByIdAndDelete(id)));
  res.json({ message: `User with ID ${id} deleted successfully` });
});



