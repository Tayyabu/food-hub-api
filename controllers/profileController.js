import User from "../models/User.js";
import expressAsyncHandler from "express-async-handler";

export const getCurrentUser = expressAsyncHandler(async (req, res) => {
  const userId = req?.user?.id;
  const currentUser = await User.findById(userId)
    .select("username email orderAddress roles")
    .lean();
  if (!currentUser)
    return res.status(401).json({ error: "You are unauthorized" });

  return res.json(currentUser);
});
