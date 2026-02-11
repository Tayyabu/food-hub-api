import { Router } from "express";
const router = Router();
import ROLES from "../config/ROLES.js";
import {
  incrementItemInOrder,
  decrementItemInOrder,
  removeItemFromOrder,
  createOrderItem,
  deleteOrderItem,
  updateOrderItem,
  getAllOrderItems,
} from "../controllers/orderItemController.js";


router
  .route("/")
  .get( getAllOrderItems)
  .post( createOrderItem);

router
  .route("/:id")
  .put( updateOrderItem)
  .post(deleteOrderItem);

router.route("/increment").post(incrementItemInOrder);
router.route("/decrement").post(decrementItemInOrder);
router.route("/remove").delete(removeItemFromOrder);
export default router;
