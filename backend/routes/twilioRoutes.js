import express from "express";
import { receiveTwilioMessage } from "../controllers/twilioController.js";
import { verifyTwilioSignature } from "../middleware/verifyTwilioSignature.js";

const router = express.Router();

router.post(
    "/webhook",
    express.urlencoded({ extended: false, limit: "10kb" }),
    verifyTwilioSignature,
    receiveTwilioMessage
);

export default router;