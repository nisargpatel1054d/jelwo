import express from "express";
import { createPaymentOrder, downloadInvoice, getPaymentSummary, verifyPayment } from "../controller/paymentController.js";

const router = express.Router();

router.post("/create-order", createPaymentOrder);
router.post("/verify", verifyPayment);
router.get("/order/:orderId", getPaymentSummary);
router.get("/invoice/:orderId", downloadInvoice);

export default router;
