import { Router } from "express";
import ROLES from "../config/ROLES.js";
const router = Router();
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { getUploader } from "../middleware/uploader.js";

import verifyJWT from "../middleware/verifyJWT.js";
const uploader = getUploader("products");
router
  .route("/")
  .get(getAllProducts)
  .post(
    verifyJWT,

    uploader.single("product_image"),
    createProduct
  );

router.use(verifyJWT);
router
  .route("/:id")
  .put(
 
    uploader.single("product_image"),
    updateProduct
  )
  .delete(deleteProduct);

export default router;
