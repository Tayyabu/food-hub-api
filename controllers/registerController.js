import expressAsyncHandler from "express-async-handler";
import User from "../models/User.js";
import { z } from "zod";

import { roles } from "../config/ROLES.js";
import { compare, hash } from "bcrypt";
const registerationSchema = z.object({
  username: z.string().max(60).min(3).nullable(),
  email: z.email().max(100),
  phoneNumber: z.string({ error: "Please enter a string" }).min(8),
  password: z.string().min(8).max(28),
});

const registerController = expressAsyncHandler(async (req, res) => {
  const { data, success, error } = await registerationSchema.safeParseAsync(
    req.body,
  );

  console.log(data);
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
    roles: ["USER"],
  });

  if (user) return res.status(201).json({ message: "User created successfully" });
});

export default registerController;
