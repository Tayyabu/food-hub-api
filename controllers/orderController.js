import { z } from "zod";
import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import expressAsyncHandler from "express-async-handler";
import User from "../models/User.js";
import ORDER_STATES from "../config/ORDER_STATES.js";
import { canUser } from "../utils/checkPermissins.js";
import mongoose from "mongoose";

const orderSchema = z.object({
  user: z.string(),
  state: z.string().optional(),
  items: z.array(z.string()).optional(),
  restaurant: z.string(),
  deliveryLocation: z.object({
    address: z.string(),
    city: z.string(),
    location: z.object({
      type: z.string().default("Point"),
      coordinates: z.array(z.number()),
    }),
  }),
  totalAmount: z.number().default(0),
});

export const createOrder = expressAsyncHandler(async (req, res) => {
  const { success, error, data } = await orderSchema.safeParseAsync(req.body);
  if (!success) return res.status(400).json({ error: error.issues });

  const user = await User.findById(data.user);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (
    !canUser(
      req.user,
      "create",
      "orders",
      await Restaurant.findById(data.restaurant),
    )
  )
    return res.status(403).json({ error: "Permission denied" });
  // Explicitly map data to match Mongoose schema fields
  const order = await Order.create({
    customer: data.user,
    state: data.state,
    items: data.items,
    restaurant: data.restaurant,
    totalAmount: data.totalAmount,
    deliveryLocation: data.deliveryLocation,
  });

  // Push to user
  await User.findByIdAndUpdate(data.user, {
    $push: { orders: order._id },
  });

  return res.status(201).json({
    message: "Order created successfully",
    orderId: order._id,
  });
});
export const getAllOrders = expressAsyncHandler(async (req, res) => {
  const orders = await Order.find().populate("items");

  return res.json(orders);
});

const updateOrderSchema = orderSchema.partial();

export const updateOrder = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  const { success, error, data } = await updateOrderSchema.safeParseAsync(
    req.body,
  );

  if (!canUser(req.user, "update", "orders", await Order.findById(id)))
    return res.status(403).json({ error: "Permission denied" });

  if (!success) return res.status(400).json({ error: error.issues });
  if (!mongoose.Types.ObjectId.isValid(id))
    return json({ error: "Order not found" });
  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  // Update fields (excluding userId to prevent ownership transfer)
  if (data.items) order.items = data.items;

  await order.save();

  res.json({ message: "Order updated successfully", order });
});

export const deleteOrder = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.json({ error: "Invalid ID" });
  const orderToDelete = await Order.findById(id);

  if (!orderToDelete) return res.status(404).json({ error: "Order not found" });
  if (!canUser(req.user, "delete", "orders", orderToDelete))
    return res.status(403).json({ error: "Permission denied" });

  // 1. Remove the order reference from the User's orders array
  await User.findByIdAndUpdate(orderToDelete.user, {
    $pull: { orders: id },
  });

  // 2. Delete the order document
  await orderToDelete.deleteOne();

  res.json({ message: "Order deleted and user record updated" });
});

const changeOrderStatusSchema = z.object({
  state: z.string().refine((val) => Object.values(ORDER_STATES).includes(val), {
    error: "Invalid State",
  }),
});
export const updateOrderStatus = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!canUser(req.user, "update", "orders", await Order.findById(id)))
    return res.status(403).json({ error: "Permission denied" });

  if (!mongoose.Types.ObjectId.isValid(id))
    return json({ error: "Order not found" });
  const { data, success, error } = await changeOrderStatusSchema.safeParseAsync(
    req.body,
  );

  if (!success) return res.status(400).json({ error: error.issues });

  // { new: true } returns the document AFTER the update
  const order = await Order.findByIdAndUpdate(
    id,
    { $set: { state: data.state } },
    { new: true },
  );

  if (!order) return res.status(404).json({ error: "Order not found" });

  // Now order.state will be the correct NEW state
  return res.json({ message: `Order status is now "${order.state}"` });
});

// controllers/orderController.js
export const assignRiderToOrder = expressAsyncHandler(async (req, res) => {
  const { orderId, riderId } = req.body;
  if (
    !mongoose.Types.ObjectId.isValid(orderId) ||
    !mongoose.Types.ObjectId.isValid(riderId)
  )
    return res.status(404).json({ error: "Order not found" });
  // 1. Verify the Rider exists and actually has the RIDER role
  const user = await User.findOne({ _id: riderId });
  if (!user || !user.roles.includes("RIDER")) {
    return res.status(404).json({ message: "Rider not found or invalid role" });
  }

  // 2. Update the Order
  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      rider: riderId,
      assignedAt: new Date(),
      state: ORDER_STATES.OUT_FOR_DELIVERY, // Automatically move the state forward
    },
    { new: true },
  );

  if (!order) return res.status(404).json({ message: "Order not found" });

  res.status(200).json({
    message: `Order assigned to ${rider.name}`,
    order,
  });
});
