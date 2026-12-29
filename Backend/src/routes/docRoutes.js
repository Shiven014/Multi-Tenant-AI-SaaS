import multer from "multer";
import express from "express";

import { authenticate } from "../middlewares/authMiddleware.js"
import { uploadDocument , listDocuments } from "../controllers/docController.js";

const router = express.Router();

// Store uploaded file in RAM as a buffer

const upload = multer({
    storage : multer.memoryStorage(),
    limits : { fileSize : 7 * 1024 *1024 }
})

router.post("/upload" , authenticate , upload.single("file") , uploadDocument)
router.get("/" , authenticate , listDocuments)

export default router;