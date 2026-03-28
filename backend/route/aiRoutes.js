import express from "express";
import { chatWithAssistant } from "../controller/aiController.js";

const router = express.Router();

const chatRateLimits = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 20;

router.use((req, res, next) => {
  const key = req.ip || "anonymous";
  const now = Date.now();
  const entry = chatRateLimits.get(key) || { count: 0, startTime: now };

  if (now - entry.startTime > WINDOW_MS) {
    chatRateLimits.set(key, { count: 1, startTime: now });
    return next();
  }

  if (entry.count >= MAX_REQUESTS) {
    return res.status(429).json({ msg: "Too many chat requests. Please wait a moment." });
  }

  entry.count += 1;
  chatRateLimits.set(key, entry);
  next();
});

router.post("/chat", chatWithAssistant);

export default router;
