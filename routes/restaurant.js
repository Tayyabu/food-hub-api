import { Router } from "express";
import verifJWT from "../middleware/verifyJWT.js";


const router = Router();
import {
  createRestaurant,
  getRestaurants,
  updateRestaurant,
  deleteRestaurant,
  getRestaurant,
} from "../controllers/restaurantController.js";

router
  .route("/")
  .get(getRestaurants)
  .post(verifJWT, createRestaurant);
router.use(verifJWT);

router.route("/:id").delete(deleteRestaurant).put(updateRestaurant);
router.get("/:slug", getRestaurant);

export default router;
