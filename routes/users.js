import { Router } from "express";
const router = Router();

import {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

router.route("/").get(getAllUsers).post(createUser);

router.route("/:id").put(updateUser).post(deleteUser);

export default router;
