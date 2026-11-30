import {
    handleAssistantMessage
} from "../services/assistantService.js";
import {
    sendWhatsAppMessage
} from "../services/whatsappService.js";

export const verifyWebhook = (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

    if (
        verifyToken &&
        mode === "subscribe" &&
        token === verifyToken
    ) {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
};

export const receiveMessage = async (req, res, next) => {
    try {
        for (const entry of req.body?.entry || []) {
            for (const change of entry.changes || []) {
                const messages = change.value?.messages || [];

                for (const message of messages) {
                    const sender = message.from;

                    if (
                        !process.env.ADMIN_WHATSAPP_NUMBER ||
                        sender !== process.env.ADMIN_WHATSAPP_NUMBER
                    ) {
                        continue;
                    }

                    if (message.type !== "text") {
                        continue;
                    }

                    const text = message.text?.body;

                    const reply = await handleAssistantMessage(text);

                    // Temporary testing only
                    console.log("Assistant reply:", reply);
                }
            }
        }

        return res.sendStatus(200);

    } catch (error) {
        next(error);
    }
};