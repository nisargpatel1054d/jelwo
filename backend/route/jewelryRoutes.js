import express from "express";
import upload from "../middleware/upload.js";
import { requireAdminAuth } from "../middleware/adminAuth.js";
import {
  createJewelry,
  getJewelries,
  getJewelryById,
  deleteJewelry,
  updateJewelry,
} from "../controller/jewelryController.js";

const router = express.Router();

router.post("/add", requireAdminAuth, upload.single("image"), createJewelry);
router.get("/", getJewelries);
router.get("/:id", getJewelryById);
router.put("/:id", requireAdminAuth, upload.single("image"), updateJewelry);
router.delete("/:id", requireAdminAuth, deleteJewelry);

export default router;
