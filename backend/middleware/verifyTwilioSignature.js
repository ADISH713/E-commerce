import twilio from "twilio";

export const verifyTwilioSignature = (req, res, next) => {
    console.log("Twilio webhook received");
    console.log("Signature present:", !!req.get("X-Twilio-Signature"));
    console.log("Webhook URL:", process.env.TWILIO_WEBHOOK_URL);
    const signature = req.get("X-Twilio-Signature");
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const webhookUrl = process.env.TWILIO_WEBHOOK_URL;

    if (!authToken || !webhookUrl) {
        return res.sendStatus(503);
    }

    if (!signature) {
        return res.sendStatus(401);
    }

    const isValid = twilio.validateRequest(
        authToken,
        signature,
        webhookUrl,
        req.body
    );
    console.log("Twilio signature valid:", isValid);

    if (!isValid) {
        return res.sendStatus(403);
    }

    next();
};