import expressAsyncHandler from "express-async-handler";
import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import ORDER_STATES from "../config/ORDER_STATES.js";
import { z } from "zod";

// --- HELPERS ---
const validateObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// --- MAIN CART LOGIC ---

/** @desc Increment item quantity or add new item to cart */
export const incrementItemInOrder = expressAsyncHandler(async (req, res) => {
  const { productId } = req.query;

  if (!validateObjectId(productId)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  const user = await User.findById(req.user.id);
  let orderId = user.currentOrderId;

  // 1. Create Order if it doesn't exist
  if (!orderId) {
    const newOrder = await Order.create({
      user: user._id,
      state: ORDER_STATES.PENDING,
    });
    orderId = newOrder._id;
    user.currentOrderId = orderId;
    user.orders.push(orderId);
    await user.save();
  }

  // 2. Atomic Upsert: If exists, increment; if not, create
  let item = await OrderItem.findOneAndUpdate(
    { order: orderId, product: productId },
    { $inc: { quantity: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

  // 3. Ensure Order knows about the item (using $addToSet to avoid duplicates)
  await Order.findByIdAndUpdate(orderId, { $addToSet: { items: item._id } });

  return res.status(200).json({ message: "Cart updated", item });
});

/** @desc Decrement item quantity or remove if it hits zero */
export const decrementItemInOrder = expressAsyncHandler(async (req, res) => {
  const { productId } = req.query;

  if (!validateObjectId(productId)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }

  const user = await User.findById(req.user.id);
  if (!user.currentOrderId) {
    return res.status(404).json({ error: "No active cart found" });
  }

  const currentOrder = await Order.findById(user.currentOrderId);
  if (!currentOrder || currentOrder.state !== ORDER_STATES.PENDING) {
    user.currentOrderId = null;
    await user.save();
    return res.status(400).json({ error: "Cannot modify this order" });
  }

  const item = await OrderItem.findOne({
    order: user.currentOrderId,
    product: productId,
  });
  if (!item) return res.status(404).json({ error: "Item not in cart" });

  if (item.quantity > 1) {
    // Just decrease quantity
    item.quantity -= 1;
    await item.save();
    return res.status(200).json({ message: "Quantity decreased", item });
  } else {
    // Remove item entirely
    await item.deleteOne();
    const updatedOrder = await Order.findByIdAndUpdate(
      user.currentOrderId,
      { $pull: { items: item._id } },
      { new: true },
    );

    // CLEANUP: If order is now empty, delete it
    if (updatedOrder.items.length === 0) {
      await Order.findByIdAndDelete(updatedOrder._id);
      user.currentOrderId = null;
      await user.save();
      return res.status(200).json({ message: "Cart cleared and removed" });
    }

    return res.status(200).json({ message: "Item removed from cart" });
  }
});

/** @desc Remove a product entirely regardless of quantity */
export const removeItemFromOrder = expressAsyncHandler(async (req, res) => {
  const { productId } = req.query;

  if (!validateObjectId(productId)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }

  const user = await User.findById(req.user.id);

  if (!user.currentOrderId)
    return res.status(404).json({ message: "No active cart" });

  const item = await OrderItem.findOneAndDelete({
    order: user.currentOrderId,
    product: productId,
  });

  if (item) {
    await Order.findByIdAndUpdate(user.currentOrderId, {
      $pull: { items: item._id },
    });
  }

  return res.status(200).json({ message: "Item removed from order" });
});

// --- ADMIN / CRUD OPERATIONS ---

const orderItemSchema = z.object({
  orderId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Order ID"),
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Product ID"),
  quantity: z.coerce.number().positive().optional().default(1),
});

export const createOrderItem = expressAsyncHandler(async (req, res) => {
  const validated = await orderItemSchema.safeParseAsync(req.body);
  if (!validated.success)
    return res.status(400).json({ error: validated.error.issues });

  const { orderId, productId, quantity } = validated.data;

  const item = await OrderItem.findOneAndUpdate(
    { order: orderId, product: productId },
    { $inc: { quantity: quantity } },
    { new: true, upsert: true },
  );

  await Order.findByIdAndUpdate(orderId, { $addToSet: { items: item._id } });
  return res
    .status(201)
    .json({ message: "Order item handled successfully", item });
});

export const getAllOrderItems = expressAsyncHandler(async (req, res) => {
  const items = await OrderItem.find()
    .populate("product")
    .populate("order")
    .lean();
  return res.status(200).json(items);
});

export const updateOrderItem = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
    if (!validateObjectId(id)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }
  const item = await OrderItem.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!item) return res.status(404).json({ error: "Item not found" });
  return res.status(200).json({ message: "Updated", item });
});

export const deleteOrderItem = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
    if (!validateObjectId(id)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }
  const item = await OrderItem.findByIdAndDelete(id);
  if (!item) return res.status(404).json({ error: "Item not found" });

  await Order.findByIdAndUpdate(item.order, { $pull: { items: id } });
  return res.status(200).json({ message: "Deleted successfully" });
});
