import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import MESSAGES from "../constants/messages.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const createLimiter = ({ limit, message, ...options }) =>
    rateLimit({
        windowMs: FIFTEEN_MINUTES,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json({ success: false, message, data: null });
        },
        ...options
    });

export const apiLimiter = createLimiter({
    limit: 600,
    message: MESSAGES.COMMON.TOO_MANY_REQUESTS
});

export const loginLimiter = createLimiter({
    limit: 8,
    skipSuccessfulRequests: true,
    keyGenerator: (req) =>
        `${ipKeyGenerator(req.ip)}|${String(req.body?.email || "").toLowerCase()}`,
    message: MESSAGES.COMMON.TOO_MANY_LOGIN_ATTEMPTS
});

export const otpLimiter = createLimiter({
    limit: 15,
    message: MESSAGES.COMMON.TOO_MANY_REQUESTS
});

export const paymentLimiter = createLimiter({
    limit: 40,
    message: MESSAGES.COMMON.TOO_MANY_REQUESTS
});