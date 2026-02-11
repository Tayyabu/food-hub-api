import { Router } from "express";
const router = Router();
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import verifyJWT from "../middleware/verifyJWT.js";
import ROLES from "../config/ROLES.js";
router
  .route("/")
  .get(getAllCategories)
  .post(
    verifyJWT,
    createCategory
  );

router.use(verifyJWT);
router
  .route("/:id")
  .put( updateCategory)
  .delete(deleteCategory);
export default router;
