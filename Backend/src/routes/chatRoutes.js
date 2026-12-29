import express from "express"
import { authenticate } from "../middlewares/authMiddleware.js";
import { chatRateLimiter } from "../middlewares/rateLimitMiddleware.js";
import { chatWithDocs } from "../controllers/chatController.js";

const router = express.Router();

router.post("/" , authenticate , chatRateLimiter , chatWithDocs);

export default router;
