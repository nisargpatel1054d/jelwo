import express from "express";
import { requireAdminAuth } from "../middleware/adminAuth.js";
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  subscribeNewsletter,
  submitContactMessage,
  getBlogComments,
  createBlogComment,
  submitOrderRequest,
  getOrderRequests,
} from "../controller/customerController.js";

const router = express.Router();

// Routes
router.post("/", requireAdminAuth, createCustomer);
router.get("/", getCustomers);
router.get("/orders", requireAdminAuth, getOrderRequests);
router.post("/newsletter", subscribeNewsletter);
router.post("/contact", submitContactMessage);
router.get("/comments/list", getBlogComments);
router.post("/comments", createBlogComment);
router.post("/order-request", submitOrderRequest);
router.get("/:id", getCustomerById);
router.put("/:id", requireAdminAuth, updateCustomer);
router.delete("/:id", requireAdminAuth, deleteCustomer);

export default router;
