import expressAsyncHandler from "express-async-handler";
import ROLES from "../config/ROLES.js";
export const permit = (resource, action, Model, parentModel) => {
  return expressAsyncHandler(async (req, res, next) => {
    if (!req.user) return res.status(403).json({ error: "Forbidden" });

    let data = null;

    if (action !== "create" && Model && req.params.id) {
      data = await Model.findById(req.params.id).populate("restaurant");
    } else if (action == "create" && parentModel) {
      const parentId = req.body.restaurantId || req.body.restaurant;
      data = await parentModel.findById(parentId);
    }

    

    if (!allowed) return res.status(403).json({ message: "Access Denied" });

    req.resourceData = data;
    next();
  });
};
