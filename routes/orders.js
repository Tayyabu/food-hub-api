import { Router } from "express";
const router = Router();

import {
  createOrder,
  getAllOrders,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";

router.route("/").get(getAllOrders).post(createOrder);
router
  .route("/:id")
  .put(updateOrder)
  .delete(deleteOrder)
  .patch(updateOrderStatus);
export default router;
