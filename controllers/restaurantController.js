import { z } from "zod";
import Restaurant from "../models/Restaurant.js";
import expressAsyncHandler from "express-async-handler";
import mongoose from "mongoose";
import User from "../models/User.js";
import {canUser} from "../utils/checkPermissins.js";


const restaurantSchema = z.object({
  name: z.string().max(20, "Name must be under 20 characters"), // .max() instead of .maxLength()
  slug: z.string().min(1, "Slug is required"),
  description: z.string().min(10, "Description should be a bit more detailed"),
  coverImage: z.string(), // Validates URL format
  logo: z.string(),
  location: z.object({
    type: z.literal("Point"), // literal is better for fixed strings
    coordinates: z
      .array(z.number())
      .length(2, "Coordinates must be [longitude, latitude]"),
    formattedAddress: z.string(),
    city: z.string(),
  }),
  cuisine: z
    .array(
      z.enum([
        "Italian",
        "Mexican",
        "Chinese",
        "Indian",
        "Fast Food",
        "Healthy",
        "Japanese",
      ])
    )
    .min(1, "Select at least one cuisine"),
  rating: z
    .number()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot be more than 5")
    .default(4.5),
  averageDeliveryTime: z.number().int().positive().default(30),
  priceRange: z.enum(["$", "$$", "$$$", "$$$$"]).default("$$"),
  openingHours: z.array(
    z.object({
      day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
      open: z
        .string()
        .regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format"),
      close: z
        .string()
        .regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format"),
      isClosed: z.boolean().default(false),
    })
  ),
  isActive: z.boolean().default(true),
  isPromoted: z.boolean().default(false),
  owner: z.string(),
});

// @desc    Create new restaurant
// @route   POST /api/restaurants
// @access  Private (Admin)
export const createRestaurant = expressAsyncHandler(async (req, res) => {
  // 1. Validate data using your Zod Schema
  const {
    data: validatedData,
    error,
    success,
  } = await restaurantSchema.safeParseAsync(req.body);

  if (!success) return res.status(400).json({ error: error.errors });

  // 2. Check if slug is unique
  const existingRestaurant = await Restaurant.findOne({
    slug: validatedData.slug,
  });
  if (existingRestaurant) {
    return res.status(400).json({ error: "Slug already exists" });
  }

  // 3. Create record
  const restaurant = await Restaurant.create(validatedData);
  

const user = await User.findById(req.user.id);
  user.restaurant = restaurant._id;
  await user.save();

  res.status(201).json(restaurant);
});

// @desc    Get all restaurants (with filters)
// @route   GET /api/restaurants
// @access  Public
export const getRestaurants = expressAsyncHandler(async (req, res) => {
  // Creative Tip: Filter by city or cuisine if provided in query
  const { city, cuisine } = req.query;
  let query = { isActive: true };

  if (city) query["location.city"] = city;
  if (cuisine) query.cuisine = { $in: [cuisine] };

  const restaurants = await Restaurant.find(query).populate(
    "owner",
    "name email"
  );

  res.status(200).json({
    success: true,
    count: restaurants.length,
    data: restaurants,
  });
});

// @desc    Update restaurant details
// @route   PUT /api/restaurants/:id
// @access  Private (Owner/Admin)
export const updateRestaurant = expressAsyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Valid User ID is required" });
    }
  let restaurant = await Restaurant.findById(req.params.id);
  
  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant not found" });
  }



  restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(restaurant);
});

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private (Admin)
export const deleteRestaurant = expressAsyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Valid User ID is required" });
    }
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    return res.status(404).json({ success: false, message: "Not found" });
  }

  await restaurant.deleteOne();
  res.status(200).json({ success: true, message: "Restaurant removed" });
});

// @desc    Get restaurant
// @route   GET /api/restaurants/:slug
// @access  Public
export const getRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findOne({ slug: req.params.slug });

  if (!restaurant) {
    return res.status(404).json({ error: "Not found" });
  }

  res.status(200).json(restaurant);
};
