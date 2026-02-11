import expressAsyncHandler from "express-async-handler";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { compare } from "bcrypt";
const authUserSchema = z.object({
  email: z.email(),
  password: z.string(),
});

const authController = expressAsyncHandler(async (req, res) => {
  const { data, success, error } = await authUserSchema.safeParseAsync(
    req.body,
  );

  if (success === false) {
    return res.status(400).json({
      error: error.issues,
    });
  }
  const foundUser = await User.findOne({ email: data.email });
  // console.log(foundUser);
  if (!foundUser)
    return res.status(401).json({ error: "You are unauthorized" });
  if (!(await compare(data.password, foundUser.password)))
    return res.status(401).json({ error: "Incorrect password " });
  const refreshToken = jwt.sign(
    { id: foundUser._id, email: foundUser.email },
    process.env.REFRESH_SECRET,
    {
      expiresIn: "7d",
    },
  );
  const accessToken = jwt.sign(
    {
      id: foundUser._id,
      email: foundUser.email,
      roles: foundUser.roles,
      ownerId:foundUser?.owner,
      restaurantId:foundUser?.restaurant
    },
    process.env.ACCESS_SECRET,
    {
      expiresIn: "1h",
    },
  );

  res.cookie("jwt", refreshToken, {
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: true,
    httpOnly: true,
    sameSite: "none",
  });
  foundUser.refreshToken = refreshToken;
  await foundUser.save();
  return res.json({ accessToken });
});

const logOutController = expressAsyncHandler(async (req, res) => {


  if (!req.cookies?.jwt)
    return res.status(200).json({ message: "You are logged out" });
  res.clearCookie("jwt");

  return res.status(200).json({ message: "You are logged out" });
});

export { authController, logOutController };
