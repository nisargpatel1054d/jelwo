import express from "express";
import upload1 from "../middleware/upload1.js";
import { requireAdminAuth } from "../middleware/adminAuth.js";
import { createProduct,  getProducts ,getProductById,updateProduct,
  deleteProduct} from "../controller/productController.js";


// Routes
const router = express.Router();
router.post("/add", requireAdminAuth, upload1.fields([
  { name: "frontImg", maxCount: 1 },
  { name: "backImg", maxCount: 1 }
]), createProduct);
router.get("/", getProducts);             // Get all
router.get("/:id", getProductById);
router.put(
  "/:id",
  requireAdminAuth,
  upload1.fields([
    { name: "frontImg", maxCount: 1 },
    { name: "backImg", maxCount: 1 }
  ]),
  updateProduct
);

router.delete("/:id", requireAdminAuth, deleteProduct);// Delete by ID

export default router;
