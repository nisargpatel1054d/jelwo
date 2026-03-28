import express from "express";
import {signupUser, loginUser, getAllUsers} from "../controller/userController.js";
import { requireAdminAuth } from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.get("/", requireAdminAuth, getAllUsers);

export default router;
