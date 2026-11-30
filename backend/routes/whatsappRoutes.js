import express from "express";

import {
    verifyWebhook,
    receiveMessage
} from "../controllers/whatsappController.js";

import {
    verifyWhatsAppSignature
} from "../middleware/verifyWhatsAppSignature.js";

const router = express.Router();

router.get("/webhook", verifyWebhook);

router.post(
    "/webhook",
    verifyWhatsAppSignature,
    receiveMessage
);

export default router;