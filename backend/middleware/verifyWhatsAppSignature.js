import crypto from "crypto";

export const verifyWhatsAppSignature = (req, res, next) => {
    const signature = req.get("X-Hub-Signature-256");
    const appSecret = process.env.META_APP_SECRET;

    if (!appSecret) {
        return res.sendStatus(503);
    }

    if (!signature || !req.rawBody) {
        return res.sendStatus(401);
    }

    const expectedSignature = "sha256=" + crypto
        .createHmac("sha256", appSecret)
        .update(req.rawBody)
        .digest("hex");

    const received = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);

    if (
        received.length !== expected.length ||
        !crypto.timingSafeEqual(received, expected)
    ) {
        return res.sendStatus(401);
    }

    next();
};