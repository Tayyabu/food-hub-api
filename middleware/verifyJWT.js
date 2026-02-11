import expressAsyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const verifyJWT = expressAsyncHandler(async (req, res, next) => {
  
  console.log(req.path)
  
  const authorizationHeader =
    req.headers?.authorization || req.headers?.Authorization;

  if (!authorizationHeader) return res.status(403).json({ error: "Forbidden" });
  if (!authorizationHeader?.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const accessToken = authorizationHeader.split(" ")[1];

  if (!accessToken) return res.status(403).json({ error: "Forbidden" });

  jwt.verify(accessToken, process.env.ACCESS_SECRET, async (error, decoded) => {
    if (error) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const user = await User.findById(decoded.id);

    if (!user) return res.status(403).json({ error: "Forbidden" });

    req.user = decoded;

    next();
  });
});

export default verifyJWT;
