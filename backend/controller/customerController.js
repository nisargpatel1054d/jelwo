import Customer from "../modal/customerModal.js";
import NewsletterSubscriber from "../modal/NewsletterSubscriber.js";
import ContactMessage from "../modal/ContactMessage.js";
import BlogComment from "../modal/BlogComment.js";
import OrderRequest from "../modal/OrderRequest.js";

// ➕ Create a new customer
export const createCustomer = async (req, res) => {
  try {
    const { name, description, rating, img } = req.body;
    const customer = new Customer({ name, description, rating, img });
    await customer.save();
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 📜 Get all customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔍 Get single customer by ID
export const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✏️ Update customer
export const updateCustomer = async (req, res) => {
  try {
    const updatedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedCustomer) return res.status(404).json({ message: "Customer not found" });
    res.json(updatedCustomer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ❌ Delete customer
export const deleteCustomer = async (req, res) => {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const subscribeNewsletter = async (req, res) => {
  try {
    const { email, source } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res.status(200).json({ message: "Email already subscribed" });
    }

    await NewsletterSubscriber.create({ email, source });
    res.status(201).json({ message: "Newsletter subscription successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitContactMessage = async (req, res) => {
  try {
    const { name, email, phone, message, acceptedTerms } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }

    await ContactMessage.create({ name, email, phone, message, acceptedTerms });
    res.status(201).json({ message: "Message sent successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBlogComments = async (req, res) => {
  try {
    const comments = await BlogComment.find().sort({ createdAt: -1 }).limit(20);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createBlogComment = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }

    const comment = await BlogComment.create({ name, email, message });
    res.status(201).json({ message: "Comment posted successfully", comment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitOrderRequest = async (req, res) => {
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
      deliveryMethod,
      items,
      total,
    } = req.body;

    if (!email || !country || !firstName || !address || !city || !state || !pinCode) {
      return res.status(400).json({ message: "Please complete the required checkout fields" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items selected for checkout" });
    }

    await OrderRequest.create({
      email,
      country,
      firstName,
      lastName,
      address,
      apartment,
      city,
      state,
      pinCode,
      deliveryMethod,
      items,
      total,
    });

    res.status(201).json({ message: "Order request submitted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderRequests = async (req, res) => {
  try {
    const orders = await OrderRequest.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
