import { z } from "zod";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import expressAsyncHandler from "express-async-handler";
import path from "path";
import { existsSync, unlinkSync } from "fs";
import { __dirname } from "../config/__dirname.js";
import mongoose from "mongoose";
const getAllProducts = expressAsyncHandler(async (req, res) => {
  const products = await Product.find().populate("category").lean();

  return res.json(products);
});

const productSchema = z.object({
  name: z.string().max(60),
  categoryName: z.string(),
  subCategory: z.string().max(60),
  description: z.string(),
  price: z.coerce.number().positive(),
  restaurant: z.string(),
});

const createProduct = expressAsyncHandler(async (req, res) => {
  // handle file
  if (!req.file) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const imageUrl = `/products/${req.file.filename}`;
  const { success, error, data } = await productSchema.safeParseAsync(req.body);
  if (success === false) return res.status(400).json({ error: error.issues });

  const duplicateProduct = await Product.findOne({
    name: data.name,
    restaurant: data.restaurant,
  });
  if (duplicateProduct)
    return res.status(409).json({
      error: `Product with name '${duplicateProduct.name}' already exists`,
    });
  const categoryDoc = await Category.findOneAndUpdate(
    { name: data.categoryName.trim() }, // Search criteria
    { $setOnInsert: { name: data.categoryName.trim() } }, // Data to set ONLY if creating new
    { upsert: true, new: true, runValidators: true }, // Options
  );

  const product = await Product.create({
    ...data,
    imageUrl,
    category: categoryDoc._id,
  });

  return res.status(201).json({ message: "product added", product });
});

const productUpdateSchema = z.object({
  name: z.string().max(60).optional(),
  category: z.string().optional(),
  subCategory: z.string().max(60).optional(),
  description: z.string().optional(),
  price: z.coerce.number().positive().optional(),
});
const updateProduct = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }
  // 1. Validate Body
  const { success, error, data } = await productUpdateSchema.safeParseAsync(
    req.body,
  );
  if (!success) {
    // If validation fails and a new file was uploaded, delete the "orphaned" file
    if (req.file) unlinkSync(req.file.path);
    return res.status(400).json({ error: error.issues });
  }

  const product = await Product.findById(id);
  if (!product) {
    if (req.file) unlinkSync(req.file.path);
    return res.status(404).json({ error: "Product Not Found" });
  }

  // 2. Handle File Update
  if (req.file) {
    // Construct the absolute path to the old image
    const oldFileName = product.imageUrl.split("/").pop();
    const oldFilePath = path.join(
      __dirname,
      "..",
      "public",
      "products",
      oldFileName,
    );

    // Delete old file if it exists
    if (existsSync(oldFilePath)) unlinkSync(oldFilePath);

    // Update product image path
    product.imageUrl = `/products/${req.file.filename}`;
  }

  // 3. Apply changes and Save
  product.set(data);
  await product.save();

  return res.json({ message: "Product Updated", product });
});


const deleteProduct = expressAsyncHandler(async (req, res) => {
  const id = req.params?.id;
  if (!id) return res.status(404).json({ error: "id is required" });

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Valid Product ID is required" });
  }

  const product = await Product.findByIdAndDelete(id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (product.imageUrl) {
    const oldfileName = product.imageUrl.split("/").at(-1);

    const oldFilePath = path.join(
      __dirname,
      "..",
      "public",
      "products",
      oldfileName,
    );

    if (existsSync(oldFilePath)) unlinkSync(oldFilePath);
  }
  return res.status(200).json({ message: "Product deleted successfully" });
});

export { getAllProducts, createProduct, updateProduct, deleteProduct };
