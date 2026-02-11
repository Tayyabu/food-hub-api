import { Router } from "express";
const router = Router();

import { getCurrentUser } from "../controllers/profileController.js";

router.route("/currentUser").get(getCurrentUser);

export default router;
