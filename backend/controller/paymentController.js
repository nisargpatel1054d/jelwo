import crypto from "crypto";
import fs from "fs";
import path from "path";
import Razorpay from "razorpay";
import PDFDocument from "pdfkit";
import nodemailer from "nodemailer";
import OrderRequest from "../modal/OrderRequest.js";
import Product from "../modal/Product.js";
import fallbackCatalog from "../../frontend/src/fallbackCatalog.js";

const ensureDirectory = (targetPath) => {
  if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(targetPath, { recursive: true });
  }
};

const getBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;

const createRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay is not configured");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const calculateTotalFromItems = (items = []) =>
  items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);

const fallbackCatalogMap = new Map(
  fallbackCatalog.map((item) => [String(item._id), item])
);

const buildTrustedOrderItems = async (items = []) => {
  const requestedIds = items.map((item) => String(item.productId || item._id || "")).filter(Boolean);
  const dbProducts = requestedIds.length
    ? await Product.find({ _id: { $in: requestedIds } }).lean()
    : [];
  const dbProductMap = new Map(dbProducts.map((item) => [String(item._id), item]));

  return items.map((item) => {
    const productId = String(item.productId || item._id || "");
    const trustedProduct = dbProductMap.get(productId) || fallbackCatalogMap.get(productId);

    if (!trustedProduct) {
      throw new Error(`Product is not available for payment: ${item.title || productId}`);
    }

    const quantity = Math.max(1, Number.parseInt(item.quantity || item.qty || 1, 10) || 1);

    return {
      productId,
      title: trustedProduct.title,
      image:
        trustedProduct.frontImg ||
        trustedProduct.localFrontImg ||
        item.image ||
        "",
      price: Number(trustedProduct.price || 0),
      quantity,
    };
  });
};

const getInvoiceRecipientDetails = (order) => {
  const billing = order.billingAddress || {};
  const hasBillingAddress = billing.address && billing.city && billing.state && billing.pinCode;

  if (hasBillingAddress) {
    return {
      fullName: `${billing.firstName || ""} ${billing.lastName || ""}`.trim() || `${order.firstName} ${order.lastName || ""}`.trim(),
      email: order.email,
      addressLine: `${billing.address}${billing.apartment ? `, ${billing.apartment}` : ""}`,
      cityLine: `${billing.city}, ${billing.state} ${billing.pinCode}`,
      country: billing.country || order.country,
      heading: "Billing Details",
    };
  }

  return {
    fullName: `${order.firstName} ${order.lastName || ""}`.trim(),
    email: order.email,
    addressLine: `${order.address}${order.apartment ? `, ${order.apartment}` : ""}`,
    cityLine: `${order.city}, ${order.state} ${order.pinCode}`,
    country: order.country,
    heading: "Billing Details",
  };
};

const buildInvoiceNumber = (order) => `JELWO-${String(order._id).slice(-6).toUpperCase()}`;

const createInvoicePdf = (order) =>
  new Promise((resolve, reject) => {
    const invoicesDir = path.join(process.cwd(), "invoices");
    ensureDirectory(invoicesDir);

    const invoiceNumber = order.invoiceNumber || buildInvoiceNumber(order);
    const fileName = `${invoiceNumber}.pdf`;
    const filePath = path.join(invoicesDir, fileName);
    const doc = new PDFDocument({ margin: 40 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    doc.fontSize(24).text("Jelwo Invoice", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Invoice Number: ${invoiceNumber}`);
    doc.text(`Order ID: ${order._id}`);
    doc.text(`Payment ID: ${order.razorpayPaymentId || "-"}`);
    doc.text(`Date: ${new Date(order.paidAt || Date.now()).toLocaleString("en-IN")}`);
    doc.moveDown();

    const invoiceRecipient = getInvoiceRecipientDetails(order);

    doc.fontSize(14).text(invoiceRecipient.heading, { underline: true });
    doc.fontSize(12).text(invoiceRecipient.fullName);
    doc.text(invoiceRecipient.email);
    doc.text(invoiceRecipient.addressLine);
    doc.text(invoiceRecipient.cityLine);
    doc.text(invoiceRecipient.country);
    doc.moveDown();

    doc.fontSize(14).text("Items", { underline: true });
    doc.moveDown(0.5);

    order.items.forEach((item) => {
      const quantity = Number(item.quantity || 1);
      const unitPrice = Number(item.price || 0);
      const lineTotal = quantity * unitPrice;
      doc
        .fontSize(12)
        .text(`${item.title} x ${quantity}`, { continued: true })
        .text(`Rs ${lineTotal}`, { align: "right" });
    });

    doc.moveDown();
    doc.fontSize(14).text(`Total: Rs ${order.total}`, { align: "right" });
    doc.moveDown();
    doc.fontSize(11).fillColor("#666").text("Thank you for shopping with Jelwo.", { align: "center" });

    doc.end();

    stream.on("finish", () => resolve({ filePath, fileName, invoiceNumber }));
    stream.on("error", reject);
  });

const sendInvoiceEmail = async ({ order, invoiceFilePath, invoiceNumber }) => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_PORT ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    return { sent: false, reason: "smtp_not_configured" };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: order.email,
    subject: `Jelwo Invoice ${invoiceNumber}`,
    html: `
      <h2>Payment Successful</h2>
      <p>Hi ${order.firstName},</p>
      <p>Thank you for your order. Your payment has been received successfully.</p>
      <p>Invoice Number: <strong>${invoiceNumber}</strong></p>
      <p>Total Paid: <strong>Rs ${order.total}</strong></p>
      <p>The invoice PDF is attached to this email.</p>
    `,
    attachments: [
      {
        filename: path.basename(invoiceFilePath),
        path: invoiceFilePath,
      },
    ],
  });

  return { sent: true };
};

export const createPaymentOrder = async (req, res) => {
  try {
    const {
      email,
      country,
      firstName,
      lastName,
      address,
      apartment,
      city,
      state,
      pinCode,
      billingAddress,
      deliveryMethod,
      items,
    } = req.body;

    if (!email || !country || !firstName || !lastName) {
      return res.status(400).json({ message: "Please complete the required checkout fields" });
    }

    if (deliveryMethod !== "pickup" && (!address || !city || !state || !pinCode)) {
      return res.status(400).json({ message: "Please complete the required shipping fields" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items selected for checkout" });
    }

    const trustedItems = await buildTrustedOrderItems(items);
    const computedTotal = calculateTotalFromItems(trustedItems);
    if (!computedTotal || computedTotal <= 0) {
      return res.status(400).json({ message: "Invalid order total" });
    }

    const razorpay = createRazorpayClient();
    const receipt = `jelwo_${Date.now()}`;
    const order = await razorpay.orders.create({
      amount: Math.round(computedTotal * 100),
      currency: "INR",
      receipt,
      notes: {
        customer_email: email,
        customer_name: `${firstName} ${lastName || ""}`.trim(),
      },
    });

    const savedOrder = await OrderRequest.create({
      email,
      country,
      firstName,
      lastName,
      address: deliveryMethod === "pickup" ? "Store pickup" : address,
      apartment: deliveryMethod === "pickup" ? "" : apartment,
      city: deliveryMethod === "pickup" ? "Store pickup" : city,
      state: deliveryMethod === "pickup" ? "Store pickup" : state,
      pinCode: deliveryMethod === "pickup" ? "000000" : pinCode,
      billingAddress: billingAddress || undefined,
      deliveryMethod,
      items: trustedItems,
      total: computedTotal,
      status: "pending",
      razorpayOrderId: order.id,
    });

    return res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      checkoutOrderId: savedOrder._id,
      customer: {
        name: `${firstName} ${lastName || ""}`.trim(),
        email,
        contact: "",
      },
    });
  } catch (error) {
    console.error("createPaymentOrder error:", error);

    const message =
      error?.error?.description ||
      error?.response?.data?.error?.description ||
      error?.message ||
      "Unable to create payment order";

    return res.status(500).json({ message });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const {
      checkoutOrderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!checkoutOrderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment verification fields" });
    }

    const savedOrder = await OrderRequest.findById(checkoutOrderId);
    if (!savedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (savedOrder.status === "paid" && savedOrder.razorpayPaymentId) {
      return res.status(200).json({
        message: "Payment already verified",
        orderId: savedOrder._id,
        paymentId: savedOrder.razorpayPaymentId,
        invoiceUrl: savedOrder.invoiceUrl,
        emailSent: Boolean(savedOrder.emailSentAt),
        emailReason: savedOrder.emailSentAt ? null : "smtp_not_configured",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      savedOrder.status = "failed";
      savedOrder.razorpayPaymentId = razorpay_payment_id;
      savedOrder.razorpaySignature = razorpay_signature;
      await savedOrder.save();
      return res.status(400).json({ message: "Payment verification failed" });
    }

    savedOrder.status = "paid";
    savedOrder.razorpayOrderId = razorpay_order_id;
    savedOrder.razorpayPaymentId = razorpay_payment_id;
    savedOrder.razorpaySignature = razorpay_signature;
    savedOrder.paidAt = new Date();
    savedOrder.invoiceAccessToken = savedOrder.invoiceAccessToken || crypto.randomBytes(24).toString("hex");

    const { filePath, fileName, invoiceNumber } = await createInvoicePdf(savedOrder);
    savedOrder.invoiceNumber = invoiceNumber;
    savedOrder.invoicePath = filePath;
    savedOrder.invoiceUrl = `${getBaseUrl(req)}/api/payments/invoice/${savedOrder._id}?token=${savedOrder.invoiceAccessToken}`;

    const emailResult = await sendInvoiceEmail({
      order: savedOrder,
      invoiceFilePath: filePath,
      invoiceNumber,
    });

    if (emailResult.sent) {
      savedOrder.emailSentAt = new Date();
    }

    await savedOrder.save();

    return res.status(200).json({
      message: "Payment verified successfully",
      orderId: savedOrder._id,
      paymentId: razorpay_payment_id,
      invoiceUrl: savedOrder.invoiceUrl,
      emailSent: emailResult.sent,
      emailReason: emailResult.reason || null,
    });
  } catch (error) {
    console.error("verifyPayment error:", error);

    const message =
      error?.error?.description ||
      error?.response?.data?.error?.description ||
      error?.message ||
      "Unable to verify payment";

    return res.status(500).json({ message });
  }
};

export const getPaymentSummary = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentId } = req.query;

    const order = await OrderRequest.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!paymentId || paymentId !== order.razorpayPaymentId) {
      return res.status(403).json({ message: "You are not allowed to view this payment" });
    }

    return res.status(200).json({
      orderId: order._id,
      paymentId: order.razorpayPaymentId,
      invoiceUrl: order.invoiceUrl,
      emailSent: Boolean(order.emailSentAt),
      status: order.status,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load payment summary" });
  }
};

export const downloadInvoice = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { token } = req.query;

    const order = await OrderRequest.findById(orderId);
    if (!order || !order.invoicePath || !order.invoiceAccessToken) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (!token || token !== order.invoiceAccessToken) {
      return res.status(403).json({ message: "You are not allowed to access this invoice" });
    }

    if (!fs.existsSync(order.invoicePath)) {
      return res.status(404).json({ message: "Invoice file is missing" });
    }

    return res.download(order.invoicePath, `${order.invoiceNumber || "invoice"}.pdf`);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to download invoice" });
  }
};
