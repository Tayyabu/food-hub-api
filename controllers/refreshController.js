import expressAsyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const refreshController = expressAsyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.jwt;

  if (!refreshToken) return res.status(403).json({ error: "Forbidden" });

  jwt.verify(
    refreshToken,
    process.env.REFRESH_SECRET,
    async (error, decoded) => {
      if (error) {
        return res.status(403).json({ error: "Forbidden" });
      }
      const user = await User.findById(decoded.id);
      if (!user) return res.status(403).json({ error: "Forbidden" });

      const accessToken = jwt.sign(
        {
          id: user._id,
          email: user.email,
          roles: user.roles,
          ownerId:user?.owner,
          restaurantId:user?.restaurant
        },
        process.env.ACCESS_SECRET,
        {
          expiresIn: "1h",
        },
      );

      return res.json({ accessToken });
    },
  );
});

export default refreshController;
