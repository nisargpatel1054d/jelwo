import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    image: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

const orderRequestSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    country: { type: String, required: true, trim: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    address: { type: String, required: true, trim: true },
    apartment: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true, trim: true },
    billingAddress: {
      country: { type: String, trim: true },
      firstName: { type: String, trim: true },
      lastName: { type: String, trim: true },
      address: { type: String, trim: true },
      apartment: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pinCode: { type: String, trim: true },
    },
    deliveryMethod: { type: String, enum: ["ship", "pickup"], default: "ship" },
    items: { type: [orderItemSchema], default: [] },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    paymentGateway: { type: String, default: "razorpay" },
    razorpayOrderId: { type: String, trim: true },
    razorpayPaymentId: { type: String, trim: true },
    razorpaySignature: { type: String, trim: true },
    invoiceNumber: { type: String, trim: true },
    invoicePath: { type: String, trim: true },
    invoiceUrl: { type: String, trim: true },
    invoiceAccessToken: { type: String, trim: true },
    emailSentAt: { type: Date },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

const OrderRequest = mongoose.model("OrderRequest", orderRequestSchema);

export default OrderRequest;
