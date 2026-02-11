import { Router } from "express";
const router = Router();
import {
  authController,
  logOutController,
} from "../controllers/authController.js";

router.route("/login").post(authController);
router.route("/logout").get(logOutController);
export default router;
