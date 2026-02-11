import { z } from "zod";
import Category from "../models/Category.js";
import expressAsyncHandler from "express-async-handler";
import { canUser } from "../utils/checkPermissins.js";
import mongoose from "mongoose";

const getAllCategories = expressAsyncHandler(async (req, res) => {
  const categories = await Category.find().lean();

  return res.json(categories);
});

const categorySchema = z.object({
  name: z.string(),
});

const createCategory = expressAsyncHandler(async (req, res) => {
  if (!canUser(req.user, "create", "categories"))
    return res.status(403).json({ error: "Acess Denied" });

  const { success, error, data } = await categorySchema.safeParseAsync(
    req.body,
  );
  if (success === false) return res.status(400).json({ error: error.issues });

  const duplicateCategory = await Category.findOne({
    name: data.name,
  });
  if (duplicateCategory)
    return res.status(409).json({
      error: `Category with name '${duplicateCategory.name}' already exists`,
    });
  await Category.create(data);

  return res.status(201).json({ message: "category added" });
});

const updateCategory = expressAsyncHandler(async (req, res) => {
  const id = req.params?.id;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ error: "Not Found" });
  const { success, error, data } = await categorySchema.safeParseAsync(
    req.body,
  );

  if (success === false) return res.status(400).json({ error: error.issues });
  const duplicate = await Category.findOne({
    name: data.name,
  });
  if (duplicate && duplicate._id.toString() !== id)
    return res.status(409).json({
      error: `Category with name '${duplicate.name}' already exists`,
    });
  const category = await Category.findById(id);

  if (!category) return res.status(404).json({ error: "Not Found" });

  if (!canUser(req.user, "update", "categories", category))
    return res.status(403).json({ error: "Acess Denied" });

  category.name = data.name;
  await category.save();
  return res.status(201).json({ message: "Category updated" });
});

const deleteCategory = expressAsyncHandler(async (req, res) => {
  const id = req.params?.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(404).json({ error: "Not Found" });
  const category = await Category.findById(id);

  if (!category) return res.status(404).json({ error: "Not Found" });
  if (!canUser(req.user, "delete", "categories", category))
    return res.status(403).json({ error: "Acess Denied" });

  await category.deleteOne();
  return res.sendStatus(204);
});

export { getAllCategories, createCategory, updateCategory, deleteCategory };
