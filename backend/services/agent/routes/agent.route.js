import express from "express";
import { chat } from "../controllers/agent.controller.js";
import { exportConversationPdf } from "../controllers/export.controller.js";
import multer from "../config/multer.js";


const router = express.Router();

router.post("/chat",multer.single("file"),chat);
router.post("/export-pdf",exportConversationPdf);

export default router;