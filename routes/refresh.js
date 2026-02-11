import { Router } from "express";
const router = Router();
import refreshController from "../controllers/refreshController.js";
router.route("/").get(refreshController);

export default router;
